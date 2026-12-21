<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MetaCapiService
{
    public function __construct(private SettingsService $settings) {}

    /**
     * Normalize Bangladeshi phone numbers to E.164 digits (8801XXXXXXXXX) for higher Meta CAPI EMQ.
     */
    public function normalizePhoneForMeta(?string $phone): string
    {
        $digits = preg_replace('/[^0-9]/', '', (string) $phone);
        if ($digits === '') {
            return '';
        }
        if (strlen($digits) === 11 && str_starts_with($digits, '01')) {
            return '88' . $digits;
        }
        if (strlen($digits) === 10 && str_starts_with($digits, '1')) {
            return '880' . $digits;
        }
        return $digits;
    }

    /**
     * Send a Purchase or Conversion event to Meta Conversions API (CAPI).
     *
     * @param array{
     *   fbp?: string|null,
     *   fbc?: string|null,
     *   event_source_url?: string|null,
     *   event_id?: string|null,
     *   incremental_value?: float|null,
     *   incremental_items?: array<int, array{product_id?: int|string, variant_id?: int|string, quantity: int, unit_price: float}>|null
     * } $context
     */
    public function sendOrderEvent(
        Order $order,
        string $eventName = 'Purchase',
        ?string $userIp = null,
        ?string $userAgent = null,
        array $context = []
    ): bool {
        $pixelId = $this->settings->get('marketing', 'facebook_pixel_id')
            ?? $this->settings->get('integrations', 'facebook_pixel_id')
            ?? config('services.facebook.pixel_id');

        $accessToken = $this->settings->get('marketing', 'facebook_capi_token')
            ?? $this->settings->get('integrations', 'facebook_capi_token')
            ?? config('services.facebook.capi_token');

        $testEventCode = $this->settings->get('marketing', 'facebook_test_event_code')
            ?? $this->settings->get('integrations', 'facebook_test_event_code')
            ?? config('services.facebook.test_event_code');

        if (empty($pixelId) || empty($accessToken)) {
            Log::info("Meta CAPI skipped: Missing Pixel ID or Access Token.");
            return false;
        }

        try {
            $order->loadMissing(['customer', 'items.variant']);
            $customer = $order->customer;
            $shipping = is_array($order->shipping_address) ? $order->shipping_address : [];
            $phone = $order->guest_phone ?? $customer?->phone ?? ($shipping['phone'] ?? '');
            $email = $order->guest_email ?? $customer?->email ?? '';
            $name  = trim((string) ($order->guest_name ?? $customer?->name ?? ''));
            $city  = trim((string) ($shipping['city'] ?? $shipping['division'] ?? ''));

            $nameParts = $name !== '' ? preg_split('/\s+/', $name) : [];
            $firstName = $nameParts[0] ?? '';
            $lastName  = count($nameParts) > 1 ? end($nameParts) : '';
            $normPhone = $this->normalizePhoneForMeta($phone);

            $userParamData = [
                'ph'                => $normPhone !== '' ? [hash('sha256', $normPhone)] : [],
                'em'                => $email !== '' ? [hash('sha256', strtolower(trim($email)))] : [],
                'fn'                => $firstName !== '' ? [hash('sha256', strtolower(trim($firstName)))] : [],
                'ln'                => $lastName !== '' ? [hash('sha256', strtolower(trim($lastName)))] : [],
                'ct'                => $city !== '' ? [hash('sha256', strtolower(preg_replace('/[^a-z0-9]/i', '', $city)))] : [],
                'country'           => [hash('sha256', 'bd')],
                'fbp'               => !empty($context['fbp']) ? trim((string) $context['fbp']) : null,
                'fbc'               => !empty($context['fbc']) ? trim((string) $context['fbc']) : null,
                'client_ip_address' => $userIp ?: request()->ip(),
                'client_user_agent' => $userAgent ?: request()->userAgent(),
            ];

            if (!empty($context['incremental_items']) && is_array($context['incremental_items'])) {
                $contents = collect($context['incremental_items'])->map(fn($it) => [
                    'id'         => (string) ($it['product_id'] ?? $it['variant_id'] ?? ''),
                    'quantity'   => (int) ($it['quantity'] ?? 1),
                    'item_price' => (float) ($it['unit_price'] ?? 0),
                ])->values()->toArray();
                $contentIds = collect($contents)->pluck('id')->filter()->unique()->values()->toArray();
                $numItems = (int) collect($contents)->sum('quantity');
            } else {
                $contents = $order->items->map(fn($item) => [
                    'id'         => (string) ($item->variant?->product_id ?? $item->product_variant_id),
                    'quantity'   => (int) $item->quantity,
                    'item_price' => (float) $item->unit_price,
                ])->values()->toArray();
                $contentIds = collect($contents)->pluck('id')->filter()->unique()->values()->toArray();
                $numItems = (int) $order->items->sum('quantity');
            }

            $eventValue = isset($context['incremental_value']) && $context['incremental_value'] !== null
                ? (float) $context['incremental_value']
                : (float) $order->grand_total;

            $eventId = !empty($context['event_id'])
                ? (string) $context['event_id']
                : 'order_' . $order->id . '_' . strtolower($eventName);

            $frontendBase = rtrim((string) config('app.frontend_url', config('app.url', 'https://stylishcasebd.com')), '/');
            $eventSourceUrl = !empty($context['event_source_url'])
                ? (string) $context['event_source_url']
                : ($frontendBase . '/checkout/');

            $customData = [
                'currency'     => 'BDT',
                'value'        => round($eventValue, 2),
                'order_id'     => (string) $order->order_number,
                'content_type' => 'product',
                'content_ids'  => $contentIds,
                'num_items'    => max(1, $numItems),
                'contents'     => $contents,
            ];

            $eventData = [
                'event_name'       => $eventName,
                'event_time'       => time(),
                'event_id'         => $eventId,
                'event_source_url' => $eventSourceUrl,
                'action_source'    => 'website',
                'user_data'        => array_filter($userParamData, fn($v) => $v !== null && $v !== '' && $v !== []),
                'custom_data'      => $customData,
            ];

            $payload = [
                'data'         => [$eventData],
                'access_token' => $accessToken,
            ];

            if (!empty($testEventCode)) {
                $payload['test_event_code'] = $testEventCode;
            }

            $endpoint = "https://graph.facebook.com/v22.0/{$pixelId}/events";

            $response = Http::timeout(4)->connectTimeout(2)->post($endpoint, $payload);

            if ($response->successful()) {
                Log::info("Meta CAPI Event '{$eventName}' sent for Order #{$order->order_number} (event_id: {$eventId})");
                return true;
            } else {
                Log::warning("Meta CAPI Event Failed for Order #{$order->order_number}: " . $response->body());
                return false;
            }
        } catch (\Throwable $e) {
            Log::error("Meta CAPI Exception for Order #{$order->order_number}: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Send a test event to Meta Conversions API to verify Access Token & Pixel ID.
     */
    public function testCapiConnection(?string $pixelId = null, ?string $accessToken = null, ?string $testCode = null): array
    {
        $pixelId = $pixelId
            ?? $this->settings->get('marketing', 'facebook_pixel_id')
            ?? $this->settings->get('integrations', 'facebook_pixel_id')
            ?? config('services.facebook.pixel_id');

        $accessToken = $accessToken
            ?? $this->settings->get('marketing', 'facebook_capi_token')
            ?? $this->settings->get('integrations', 'facebook_capi_token')
            ?? config('services.facebook.capi_token');

        $testCode = $testCode
            ?? $this->settings->get('marketing', 'facebook_test_event_code')
            ?? $this->settings->get('integrations', 'facebook_test_event_code')
            ?? config('services.facebook.test_event_code');

        if (empty($pixelId) || empty($accessToken)) {
            return [
                'success' => false,
                'message' => 'Pixel ID or Access Token is missing. Please enter both fields.',
            ];
        }

        try {
            $payload = [
                'data' => [
                    [
                        'event_name'       => 'TestEvent',
                        'event_time'       => time(),
                        'event_id'         => 'test_' . time(),
                        'event_source_url' => config('app.url') ?: request()->getSchemeAndHttpHost(),
                        'action_source'    => 'website',
                        'user_data'        => [
                            'em' => [hash('sha256', 'test@stylishcasebd.com')],
                            'ph' => [hash('sha256', '8801700000000')],
                            'country' => [hash('sha256', 'bd')],
                            'client_ip_address' => request()->ip(),
                            'client_user_agent' => request()->userAgent(),
                        ],
                        'custom_data'      => [
                            'currency' => 'BDT',
                            'value'    => 100.00,
                        ],
                    ]
                ]
            ];

            if (!empty($testCode)) {
                $payload['test_event_code'] = $testCode;
            }
            $payload['access_token'] = $accessToken;

            $endpoint = "https://graph.facebook.com/v22.0/{$pixelId}/events";
            $response = Http::timeout(6)->connectTimeout(3)->post($endpoint, $payload);
            $resData  = $response->json();

            if ($response->successful()) {
                return [
                    'success' => true,
                    'message' => 'Meta CAPI Test Event sent successfully! Events Received: ' . ($resData['events_received'] ?? 1),
                    'meta_response' => $resData,
                ];
            } else {
                return [
                    'success' => false,
                    'message' => 'Meta CAPI Error: ' . ($resData['error']['message'] ?? $response->body()),
                    'meta_response' => $resData,
                ];
            }
        } catch (\Throwable $e) {
            return [
                'success' => false,
                'message' => 'Exception sending Meta CAPI Test Event: ' . $e->getMessage(),
            ];
        }
    }
}
