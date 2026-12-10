<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Exception;

class BdCourierApiClient
{
    public function __construct(private SettingsService $settings) {}

    /**
     * Sanitize Bangladeshi phone numbers to 11 digits (e.g. 01XXXXXXXXX).
     */
    public function sanitizePhone(?string $phone): string
    {
        if (!$phone) {
            return '';
        }

        // Strip non-numeric characters except +
        $digits = preg_replace('/[^\d]/', '', $phone);

        // Remove leading 88 or 880 if present
        if (str_starts_with($digits, '8801')) {
            $digits = substr($digits, 2);
        } elseif (str_starts_with($digits, '880')) {
            $digits = '0' . substr($digits, 3);
        }

        // If 10 digits starting with 1, prepend 0
        if (strlen($digits) === 10 && str_starts_with($digits, '1')) {
            $digits = '0' . $digits;
        }

        return $digits;
    }

    /**
     * Perform Courier Risk Check & Multi-Courier History lookup via BD Courier API.
     */
    public function checkCourierHistory(string $phone): array
    {
        $sanitizedPhone = $this->sanitizePhone($phone);

        if (strlen($sanitizedPhone) !== 11 || !str_starts_with($sanitizedPhone, '01')) {
            return [
                'success'    => false,
                'configured' => true,
                'message'    => "Invalid phone number format ({$phone}). Bangladeshi 11-digit mobile number required (01XXXXXXXXX).",
            ];
        }

        $apiKey = config('services.bdcourier.api_key') ?: $this->settings->get('couriers', 'bdcourier_api_key');
        $baseUrl = rtrim((string) config('services.bdcourier.base_url', 'https://api.bdcourier.com'), '/');

        if (!$apiKey) {
            return [
                'success'     => false,
                'configured'  => false,
                'phone'       => $sanitizedPhone,
                'message'     => 'BD Courier API key is not configured yet. Please add BDCOURIER_API_KEY=YOUR_KEY in backend environment configuration (.env).',
                'sample_demo' => $this->getMockPayload($sanitizedPhone),
            ];
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . $apiKey,
                'X-API-Key'     => $apiKey,
                'Accept'        => 'application/json',
                'Content-Type'  => 'application/json',
            ])
            ->timeout(15)
            ->post($baseUrl . '/courier-check', [
                'phone' => $sanitizedPhone,
            ]);

            if ($response->successful()) {
                $responseData = $response->json();
                return array_merge([
                    'success'    => true,
                    'configured' => true,
                ], $responseData);
            }

            return [
                'success'    => false,
                'configured' => true,
                'phone'      => $sanitizedPhone,
                'message'    => 'BD Courier API returned an error (' . $response->status() . '): ' . ($response->json('message') ?? $response->body()),
            ];
        } catch (Exception $e) {
            return [
                'success'    => false,
                'configured' => true,
                'phone'      => $sanitizedPhone,
                'message'    => 'Failed to connect to BD Courier API: ' . $e->getMessage(),
            ];
        }
    }

    /**
     * Provides a sample demonstration payload structure when API key is not yet set in .env.
     */
    private function getMockPayload(string $phone): array
    {
        return [
            'status'        => 'success',
            'phone'         => $phone,
            'success_ratio' => 91.9,
            'fraud_report_count' => 0,
            'risk_level'    => 'safe',
            'risk_verdict'  => [
                'level'   => 'safe',
                'label'   => 'Safe',
                'action'  => 'OK to ship',
                'color'   => 'green',
                'reasons' => [
                    'Strong nationwide delivery success rate (91.9%)',
                    'Zero registered fraud reports across major couriers'
                ],
            ],
            'data' => [
                'pathao' => [
                    'name'             => 'Pathao',
                    'logo'             => 'https://api.bdcourier.com/c-logo/pathao-logo.png',
                    'total_parcel'     => 45,
                    'success_parcel'   => 41,
                    'cancelled_parcel' => 4,
                    'success_ratio'    => 91.1,
                ],
                'steadfast' => [
                    'name'             => 'Steadfast',
                    'logo'             => 'https://api.bdcourier.com/c-logo/steadfast-logo.png',
                    'total_parcel'     => 32,
                    'success_parcel'   => 30,
                    'cancelled_parcel' => 2,
                    'success_ratio'    => 93.8,
                ],
                'redx' => [
                    'name'             => 'RedX',
                    'logo'             => 'https://api.bdcourier.com/c-logo/redx-logo.png',
                    'total_parcel'     => 18,
                    'success_parcel'   => 16,
                    'cancelled_parcel' => 2,
                    'success_ratio'    => 88.9,
                ],
                'summary' => [
                    'total_parcel'     => 95,
                    'success_parcel'   => 87,
                    'cancelled_parcel' => 8,
                    'success_ratio'    => 91.6,
                ]
            ]
        ];
    }
}
