<?php

namespace App\Services;

use App\Models\Order;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MetaCapiService
{
    public function __construct(private SettingsService $settings) {}

    /**
     * Send a Purchase or Conversion event to Meta Conversions API (CAPI).
     */
    public function sendOrderEvent(Order $order, string $eventName = 'Purchase', ?string $userIp = null, ?string $userAgent = null): bool
    {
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
            $customer = $order->customer;
            $phone = $order->guest_phone ?? $customer?->phone ?? '';
            $email = $order->guest_email ?? $customer?->email ?? '';
            $name  = $order->guest_name ?? $customer?->name ?? '';

            $userParamData = [
                'ph' => $phone ? [hash('sha256', preg_replace('/[^0-9]/', '', $phone))] : [],
                'em' => $email ? [hash('sha256', strtolower(trim($email)))] : [],
                'fn' => $name ? [hash('sha256', strtolower(trim(explode(' ', $name)[0])))] : [],
                'client_ip_address' => $userIp ?? request()->ip(),
                'client_user_agent' => $userAgent ?? request()->userAgent(),
            ];

            $customData = [
                'currency'     => 'BDT',
                'value'        => (float) $order->grand_total,
                'order_id'     => (string) $order->order_number,
                'content_type' => 'product',
                'contents'     => $order->items->map(fn($item) => [
                    'id'       => (string) $item->product_variant_id,
                    'quantity' => (int) $item->quantity,
                    'item_price' => (float) $item->unit_price,
                ])->toArray(),
            ];

            $eventData = [
                'event_name'    => $eventName,
                'event_time'    => time(),
                'event_id'      => 'order_' . $order->id . '_' . strtolower($eventName),
                'event_source_url' => config('app.url') ?: request()->getSchemeAndHttpHost(),
                'action_source' => 'website',
                'user_data'     => array_filter($userParamData),
                'custom_data'   => $customData,
            ];

            $payload = [
                'data'         => [$eventData],
                'access_token' => $accessToken,
            ];

            if (!empty($testEventCode)) {
                $payload['test_event_code'] = $testEventCode;
            }

            $endpoint = "https://graph.facebook.com/v19.0/{$pixelId}/events";

            $response = Http::timeout(4)->connectTimeout(2)->post($endpoint, $payload);

            if ($response->successful()) {
                Log::info("Meta CAPI Event '{$eventName}' sent for Order #{$order->order_number}");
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
                            'em' => [hash('sha256', 'test@stylishcase.com')],
                            'ph' => [hash('sha256', '01700000000')],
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

            $endpoint = "https://graph.facebook.com/v19.0/{$pixelId}/events";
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
