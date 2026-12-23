<?php

namespace App\Couriers;

use App\Models\Order;
use App\Services\SteadfastApiClient;
use Exception;

class SteadfastCourier implements CourierInterface
{
    public function __construct(private SteadfastApiClient $client) {}

    public function createShipment(Order $order): array
    {
        $addressInfo = $order->shipping_address;
        if (is_array($addressInfo)) {
            $line = trim((string) ($addressInfo['line'] ?? $addressInfo['address'] ?? ''));
            $city = trim((string) ($addressInfo['city'] ?? ''));
            $isInternalZoneLabel = in_array(
                strtolower($city),
                ['inside dhaka', 'outside dhaka', 'inside_dhaka', 'outside_dhaka', 'dhaka'],
                true
            );
            if ($line !== '') {
                $recipientAddress = (!$isInternalZoneLabel && $city !== '' && stripos($line, $city) === false)
                    ? "{$line}, {$city}"
                    : $line;
            } else {
                $recipientAddress = (!$isInternalZoneLabel && $city !== '') ? $city : 'Customer Address';
            }
        } else {
            $recipientAddress = trim((string) ($addressInfo ?? '')) ?: 'Customer Address';
        }

        $recipientName = trim((string) ($order->guest_name ?: ($order->customer?->name ?: 'Guest')));
        $rawPhone = '';
        foreach ([
            is_array($addressInfo) ? ($addressInfo['phone'] ?? '') : '',
            $order->guest_phone ?? '',
            $order->customer?->phone ?? '',
        ] as $candidatePhone) {
            if (trim((string) $candidatePhone) !== '') {
                $rawPhone = trim((string) $candidatePhone);
                break;
            }
        }
        $recipientPhone = SteadfastApiClient::sanitizeBdPhone($rawPhone);

        // Amount to be collected by Steadfast (subtracts any completed advance payments on partially_paid orders)
        $codAmount = 0.0;
        if ($order->payment_status !== 'paid') {
            $paidAdvance = 0.0;
            if ($order->payment_status === 'partially_paid') {
                $paidAdvance = (float) $order->payments()->where('status', 'completed')->sum('amount');
            }
            $codAmount = max(0.0, (float) $order->grand_total - $paidAdvance);
        }

        $params = [
            'invoice'           => $order->order_number,
            'recipient_name'    => $recipientName,
            'recipient_phone'   => $recipientPhone,
            'recipient_address' => $recipientAddress,
            'cod_amount'        => $codAmount,
            'note'              => $order->notes ?? '',
        ];

        $data = $this->client->createOrder($params);
        $consignment = $data['consignment'] ?? [];

        if (!isset($consignment['tracking_code'])) {
            throw new Exception('Steadfast API Error: Tracking code not received in response. Response: ' . json_encode($data));
        }

        return [
            'consignment_id'    => (string) ($consignment['consignment_id'] ?? ''),
            'tracking_code'     => (string) ($consignment['tracking_code'] ?? ''),
            'tracking_number'   => (string) ($consignment['tracking_code'] ?? ''),
            'invoice'           => $order->order_number,
            'cod_amount'        => $codAmount,
            'delivery_fee'      => (float) ($consignment['delivery_fee'] ?? 0),
            'note'              => $order->notes ?? '',
            'recipient_name'    => $recipientName,
            'recipient_phone'   => $recipientPhone,
            'recipient_address' => $recipientAddress,
            'status'            => 'pending',
            'response'          => $data,
        ];
    }

    public function parseWebhook(array $payload): ?string
    {
        $status = $payload['delivery_status'] ?? $payload['status'] ?? $payload['notification_type'] ?? null;
        if (!$status) {
            return null;
        }

        return match (strtolower(trim((string) $status))) {
            'pending', 'in_review', 'unknown', 'unknown_approval_pending' => 'pending',
            'picked_up', 'pickup'                                         => 'picked_up',
            'in_transit', 'hold', 'holding', 'partial',
            'delivered_approval_pending',
            'partial_delivered_approval_pending',
            'cancelled_approval_pending'                                  => 'in_transit',
            'delivered', 'partial_delivered', 'complete', 'completed'     => 'delivered',
            'cancelled', 'delivery_failed'                                => 'failed',
            'return_in_transit', 'returned'                               => 'returned',
            default                                                       => null,
        };
    }

    public function checkStatus(string $trackingNumber): ?string
    {
        $details = $this->checkStatusDetails($trackingNumber);
        return $details['status'] ?? null;
    }

    /**
     * Extended status check returning parsed status and response details.
     * Supports fallback across tracking code, consignment ID, and invoice number.
     */
    public function checkStatusDetails(string $trackingNumber, ?string $consignmentId = null, ?string $invoice = null): array
    {
        $attempts = [];
        if (trim($trackingNumber) !== '') {
            $attempts[] = fn () => $this->client->getStatusByTrackingCode(trim($trackingNumber));
        }
        if ($consignmentId && trim($consignmentId) !== '') {
            $attempts[] = fn () => $this->client->getStatusByConsignment(trim($consignmentId));
        }
        if ($invoice && trim($invoice) !== '') {
            $attempts[] = fn () => $this->client->getStatusByInvoice(trim($invoice));
        }

        foreach ($attempts as $attempt) {
            try {
                $data = $attempt();
                $rawStatus = $data['delivery_status'] ?? (is_string($data['status'] ?? null) ? $data['status'] : null);
                if (!$rawStatus) {
                    continue;
                }
                $parsedStatus = $this->parseWebhook(['delivery_status' => $rawStatus]);

                return [
                    'status'         => $parsedStatus,
                    'raw_status'     => (string) $rawStatus,
                    'consignment_id' => (string) ($data['consignment_id'] ?? $consignmentId ?? ''),
                    'cod_amount'     => isset($data['cod_amount']) ? (float) $data['cod_amount'] : null,
                    'delivery_fee'   => isset($data['delivery_fee']) ? (float) $data['delivery_fee'] : null,
                    'response'       => $data,
                ];
            } catch (\Throwable $e) {
                continue;
            }
        }

        return [];
    }
}
