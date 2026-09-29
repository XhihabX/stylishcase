<?php

namespace App\Couriers;

use App\Models\Order;

interface CourierInterface
{
    /**
     * Create a shipment for the given order with the courier.
     * Must return an array containing at least 'tracking_number' and 'response'.
     */
    public function createShipment(Order $order): array;

    /**
     * Parse an incoming webhook payload into a normalized status.
     * Return null if the payload is invalid or unhandled.
     */
    public function parseWebhook(array $payload): ?string;

    /**
     * Query courier API directly for current shipment status.
     */
    public function checkStatus(string $trackingNumber): ?string;
}
