<?php

namespace App\Couriers;

use App\Models\Order;
use App\Services\SettingsService;

class PathaoCourier implements CourierInterface
{
    public function __construct(private SettingsService $settings) {}

    /**
     * Create a shipment for the given order with Pathao.
     * DEACTIVATED — throws clear exception while keeping code paths intact.
     */
    public function createShipment(Order $order): array
    {
        throw new \Exception("Pathao courier integration is currently deactivated. Please use Steadfast for automated courier dispatch.");
    }

    public function parseWebhook(array $payload): ?string
    {
        $status = $payload['order_status'] ?? null;
        
        return match($status) {
            'Pickup'             => 'picked_up',
            'In_Transit'         => 'in_transit',
            'Delivered'          => 'delivered',
            'Delivery_Failed'    => 'failed',
            'Returned'           => 'returned',
            default              => null,
        };
    }

    public function checkStatus(string $trackingNumber): ?string
    {
        return null;
    }
}
