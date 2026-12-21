<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Exception;

class SteadfastApiClient
{
    public function __construct(private SettingsService $settings) {}

    /**
     * Get configured HTTP client headers.
     * Loads credentials from environment variables (.env) with fallback to settings store.
     */
    private function getHeaders(): array
    {
        $apiKey = config('services.steadfast.api_key') ?: $this->settings->get('couriers', 'steadfast_api_key');
        $secretKey = config('services.steadfast.secret_key') ?: $this->settings->get('couriers', 'steadfast_secret_key');

        if (!$apiKey || !$secretKey) {
            throw new Exception("Steadfast API credentials are not configured. Please set STEADFAST_API_KEY and STEADFAST_SECRET_KEY in backend environment configuration (.env).");
        }

        return [
            'Api-Key' => $apiKey,
            'Secret-Key' => $secretKey,
            'Content-Type' => 'application/json',
            'Accept' => 'application/json',
        ];
    }

    /**
     * Get prioritized list of base URLs for Steadfast API.
     * portal.packzy.com is Steadfast's primary API gateway domain (prevents cURL 6 host resolution errors on cPanel).
     */
    private function getBaseUrls(): array
    {
        $custom = config('services.steadfast.base_url');
        $primary = $custom ?: 'https://portal.packzy.com/api/v1';
        $fallback = (str_contains($primary, 'packzy.com')) 
            ? 'https://portal.steadfast.com.bd/api/v1' 
            : 'https://portal.packzy.com/api/v1';

        return array_unique([$primary, $fallback]);
    }

    /**
     * Send HTTP request with automatic multi-host DNS failover.
     */
    private function sendRequest(string $method, string $endpoint, array $data = []): \Illuminate\Http\Client\Response
    {
        $lastException = null;

        $attempt = 1;
        foreach ($this->getBaseUrls() as $baseUrl) {
            try {
                $url = rtrim($baseUrl, '/') . '/' . ltrim($endpoint, '/');
                $timeout = $attempt === 1 ? 5 : 15; // Fail fast on primary, wait longer on fallback
                $client = Http::withHeaders($this->getHeaders())->timeout($timeout);
                
                $response = ($method === 'POST') 
                    ? $client->post($url, $data)
                    : $client->get($url, $data);

                return $response;
            } catch (Exception $e) {
                $lastException = $e;
            }
            $attempt++;
        }

        throw $lastException ?? new Exception("Steadfast API request failed across all endpoint hosts.");
    }

    /**
     * Sanitize Bangladeshi phone numbers into strict 11-digit 01XXXXXXXXX format for Steadfast.
     */
    public static function sanitizeBdPhone(?string $raw): string
    {
        $digits = preg_replace('/\D+/', '', (string) $raw);
        if (str_starts_with($digits, '880') && strlen($digits) === 13) {
            return '0' . substr($digits, 3);
        }
        if (str_starts_with($digits, '88') && strlen($digits) === 13) {
            return substr($digits, 2);
        }
        if (strlen($digits) === 10 && str_starts_with($digits, '1')) {
            return '0' . $digits;
        }
        return $digits;
    }

    /**
     * Create a single order with Steadfast.
     * Params: invoice, recipient_name, recipient_phone, recipient_address, cod_amount, note
     */
    public function createOrder(array $params): array
    {
        $phone = self::sanitizeBdPhone($params['recipient_phone'] ?? '');

        $response = $this->sendRequest('POST', '/create_order', [
            'invoice'           => (string) ($params['invoice'] ?? ''),
            'recipient_name'    => (string) ($params['recipient_name'] ?? 'Guest'),
            'recipient_phone'   => $phone,
            'recipient_address' => (string) ($params['recipient_address'] ?? ''),
            'cod_amount'        => (float) ($params['cod_amount'] ?? 0),
            'note'              => (string) ($params['note'] ?? ''),
        ]);

        if ($response->failed()) {
            throw new Exception('Steadfast API HTTP Error (' . $response->status() . '): ' . $response->body());
        }

        $data = $response->json();

        if (($data['status'] ?? 0) !== 200 && !isset($data['consignment'])) {
            throw new Exception('Steadfast API Error: ' . ($data['message'] ?? json_encode($data)));
        }

        return $data;
    }

    /**
     * Bulk create orders with Steadfast.
     * $orders array of order param arrays.
     */
    public function bulkCreateOrders(array $orders): array
    {
        $formatted = array_map(function ($ord) {
            return [
                'invoice'           => (string) ($ord['invoice'] ?? ''),
                'recipient_name'    => (string) ($ord['recipient_name'] ?? 'Guest'),
                'recipient_phone'   => self::sanitizeBdPhone($ord['recipient_phone'] ?? ''),
                'recipient_address' => (string) ($ord['recipient_address'] ?? ''),
                'cod_amount'        => (float) ($ord['cod_amount'] ?? 0),
                'note'              => (string) ($ord['note'] ?? ''),
            ];
        }, $orders);

        $response = $this->sendRequest('POST', '/create_order/bulk-order', [
            'data' => json_encode($formatted),
        ]);

        if ($response->failed()) {
            throw new Exception('Steadfast Bulk Create HTTP Error (' . $response->status() . '): ' . $response->body());
        }

        return $response->json() ?? [];
    }

    /**
     * Get order status by Consignment ID (CID).
     */
    public function getStatusByConsignment(string $consignmentId): array
    {
        $response = $this->sendRequest('GET', "/status_by_cid/{$consignmentId}");

        if ($response->failed()) {
            throw new Exception("Steadfast Status Check Failed for CID {$consignmentId}: " . $response->body());
        }

        return $response->json() ?? [];
    }

    /**
     * Get order status by Invoice number.
     */
    public function getStatusByInvoice(string $invoice): array
    {
        $response = $this->sendRequest('GET', "/status_by_invoice/{$invoice}");

        if ($response->failed()) {
            throw new Exception("Steadfast Status Check Failed for Invoice {$invoice}: " . $response->body());
        }

        return $response->json() ?? [];
    }

    /**
     * Get order status by Tracking Code.
     */
    public function getStatusByTrackingCode(string $trackingCode): array
    {
        $response = $this->sendRequest('GET', "/status_by_trackingcode/{$trackingCode}");

        if ($response->failed()) {
            throw new Exception("Steadfast Status Check Failed for Tracking Code {$trackingCode}: " . $response->body());
        }

        return $response->json() ?? [];
    }

    /**
     * Get user balance / account statement from Steadfast.
     */
    public function getBalance(): array
    {
        $response = $this->sendRequest('GET', '/user_balance');

        if ($response->failed()) {
            throw new Exception('Steadfast Get Balance Error: ' . $response->body());
        }

        return $response->json() ?? [];
    }

    /**
     * Get payments list / history from Steadfast.
     */
    public function getPaymentsList(): array
    {
        $response = $this->sendRequest('GET', '/payments');

        if ($response->failed()) {
            throw new Exception('Steadfast Payments List Error: ' . $response->body());
        }

        return $response->json() ?? [];
    }
}
