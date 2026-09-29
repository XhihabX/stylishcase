<?php

namespace App\Couriers;

use App\Models\Order;
use Illuminate\Support\Str;

class ManualCourier implements CourierInterface
{
    public function createShipment(Order $order): array
    {
        // For a manual courier, we just generate a random internal tracking number.
        return [
            'tracking_number' => 'MANUAL-' . strtoupper(Str::random(10)),
            'response'        => ['message' => 'Manual dispatch created successfully'],
        ];
    }

    public function parseWebhook(array $payload): ?string
    {
        // Manual couriers don't send webhooks. We update status manually via admin panel.
        return null;
    }

    public function checkStatus(string $trackingNumber): ?string
    {
        return null;
    }
}
