<?php

namespace App\Services;

use App\Couriers\CourierInterface;
use App\Couriers\ManualCourier;
use App\Couriers\PathaoCourier;
use App\Couriers\SteadfastCourier;
use App\Models\Order;
use App\Models\Shipment;
use Exception;
use Illuminate\Support\Facades\DB;

class ShipmentService
{
    public function __construct(
        private SettingsService $settings,
        private OrderService $orderService
    ) {}

    /**
     * Resolve the appropriate courier adapter based on the provider string.
     */
    private function resolveAdapter(string $provider): CourierInterface
    {
        return match ($provider) {
            'pathao'    => new PathaoCourier($this->settings),
            'steadfast' => new SteadfastCourier(new SteadfastApiClient($this->settings)),
            'manual'    => new ManualCourier(),
            default     => throw new Exception("Unsupported courier provider: {$provider}"),
        };
    }

    /**
     * Create a shipment for an order using the specified courier provider.
     */
    public function createShipment(Order $order, string $provider): Shipment
    {
        if ($order->shipment) {
            throw new Exception("Order already has an active shipment.");
        }

        if (!in_array($order->status, ['pending', 'confirmed', 'processing', 'packed', 'shipped'])) {
            throw new Exception("Order must be in confirmed, processing, packed, or shipped status to create a shipment.");
        }

        if ($provider === 'pathao') {
            throw new Exception("Pathao courier integration is currently deactivated. Please select Steadfast.");
        }

        $adapter = $this->resolveAdapter($provider);

        try {
            // 1. Call Courier API
            $result = $adapter->createShipment($order);
        } catch (Exception $e) {
            // Log to FailedBooking model instead of losing error state
            \App\Models\FailedBooking::create([
                'order_id'      => $order->id,
                'courier'       => $provider,
                'error_message' => $e->getMessage(),
                'attempted_at'  => now(),
            ]);

            // Reusing LowStockNotification pattern to send alert email + database notification
            try {
                $recipientUsers = \App\Models\User::permission(['shipments.view', 'orders.manage'])->get();
                \Illuminate\Support\Facades\Notification::send(
                    $recipientUsers,
                    new \App\Notifications\ShipmentIssueNotification(
                        orderId: $order->id,
                        orderNumber: $order->order_number,
                        issueType: 'failed_booking',
                        errorMessage: $e->getMessage()
                    )
                );
            } catch (\Throwable $notifErr) {
                // Ignore notification delivery failure
            }

            throw $e;
        }

        return DB::transaction(function () use ($order, $provider, $result) {
            // 2. Create local Shipment record with all extended fields
            $shipment = Shipment::create([
                'order_id'          => $order->id,
                'courier'           => $provider,
                'consignment_id'    => $result['consignment_id'] ?? null,
                'tracking_code'     => $result['tracking_code'] ?? $result['tracking_number'] ?? null,
                'invoice'           => $result['invoice'] ?? $order->order_number,
                'tracking_number'   => $result['tracking_number'] ?? $result['tracking_code'] ?? null,
                'status'            => $result['status'] ?? 'pending',
                'cod_amount'        => (float) ($result['cod_amount'] ?? ($order->payment_status === 'paid' ? 0 : $order->grand_total)),
                'delivery_fee'      => (float) ($result['delivery_fee'] ?? 0),
                'note'              => $result['note'] ?? $order->notes ?? null,
                'recipient_name'    => $result['recipient_name'] ?? $order->customer?->name ?? $order->guest_name ?? null,
                'recipient_phone'   => $result['recipient_phone'] ?? $order->customer?->phone ?? $order->guest_phone ?? null,
                'recipient_address' => $result['recipient_address'] ?? null,
                'courier_response'  => $result['response'] ?? null,
                'booked_at'         => now(),
                'shipped_at'        => now(),
                'tracking_source'   => 'api',
                'last_synced_at'    => now(),
            ]);

            // 3. Update Order Status to Shipped if it wasn't already
            if ($order->status !== 'shipped') {
                $this->orderService->updateStatus(
                    order: $order,
                    newStatus: 'shipped',
                    userId: null,
                    note: "Dispatched via {$provider} (Tracking: {$shipment->tracking_number})"
                );
            }

            // Spatie activity log audit
            activity('shipments')
                ->performedOn($shipment)
                ->log("Booked Order #{$order->order_number} with {$provider} (CID: {$shipment->consignment_id})");

            return $shipment;
        });
    }

    /**
     * Handle incoming webhooks from couriers to update shipment status & fields.
     */
    public function handleWebhook(string $provider, array $payload): void
    {
        $adapter = $this->resolveAdapter($provider);
        
        $newStatus = $adapter->parseWebhook($payload);
        if (!$newStatus) {
            return;
        }

        $trackingIdentifier = $payload['tracking_code']
            ?? $payload['consignment_id']
            ?? $payload['tracking_number']
            ?? $payload['invoice']
            ?? null;

        if (!$trackingIdentifier) {
            throw new Exception("Could not find tracking identifier in webhook payload.");
        }

        $shipment = Shipment::where('tracking_code', $trackingIdentifier)
            ->orWhere('tracking_number', $trackingIdentifier)
            ->orWhere('consignment_id', $trackingIdentifier)
            ->orWhere('invoice', $trackingIdentifier)
            ->first();

        if (!$shipment) {
            return;
        }

        DB::transaction(function () use ($shipment, $newStatus, $payload) {
            // Lock shipment row to serialize duplicate/concurrent courier webhook deliveries
            $shipment = Shipment::where('id', $shipment->id)->lockForUpdate()->first();
            if (!$shipment) {
                return;
            }

            $shipment->status = $newStatus;
            $shipment->last_synced_at = now();

            if (isset($payload['delivery_fee'])) {
                $shipment->delivery_fee = (float) $payload['delivery_fee'];
            }
            if (isset($payload['cod_amount'])) {
                $shipment->cod_amount = (float) $payload['cod_amount'];
            }

            if ($newStatus === 'delivered') {
                $shipment->delivered_at = now();
            }

            $rawWebhookStatus = $payload['delivery_status'] ?? $payload['status'] ?? $payload['notification_type'] ?? $newStatus;
            $shipment->courier_response = array_merge((array)$shipment->courier_response, [
                'last_webhook'            => $payload,
                'live_status'             => (string) $rawWebhookStatus,
                'live_status_updated_at'  => now()->toIso8601String(),
            ]);
            $shipment->save();

            // Synchronize with Order Status if auto-deliver toggle is enabled (default: true)
            $order = $shipment->order;
            $autoDeliver = $this->settings->get('couriers', 'auto_deliver_orders', 'true') !== 'false';
            if ($order) {
                if ($newStatus === 'delivered') {
                    // Post COD Receivable ledger entry (Debit 1070 Courier Receivable, Credit 4010 Revenue)
                    app(\App\Services\CourierFinanceService::class)->postCodDeliveryLedgerEntry($order);

                    if ($order->status !== 'delivered' && $autoDeliver) {
                        $this->orderService->updateStatus($order, 'delivered', null, "Courier status sync: Delivered ({$shipment->tracking_number})");
                    }

                    // Mark COD order payment_status as paid (skip duplicate Revenue entry since 1070 Receivable posted it)
                    if ($order->payment_status !== 'paid') {
                        $this->orderService->markAsPaid(
                            order: $order,
                            method: 'cod',
                            transactionId: $shipment->tracking_number ?: ('COD-' . $order->order_number),
                            userId: null,
                            failIfAlreadyPaid: false,
                            skipCashRevenueEntry: true
                        );
                    }
                } elseif (in_array($newStatus, ['returned', 'failed']) && $order->status !== 'returned') {
                    $this->orderService->updateStatus($order, 'returned', null, "Courier status sync: Returned/Failed ({$shipment->tracking_number})");
                }
            }
        });
    }

    /**
     * Poll courier API directly to sync pending shipments.
     * Returns true if the normalized or raw live status changed.
     */
    public function syncShipmentStatus(Shipment $shipment): bool
    {
        if (in_array($shipment->status, ['delivered', 'returned', 'failed'])) {
            return false;
        }

        $adapter = $this->resolveAdapter($shipment->courier);
        $changed = false;

        if ($adapter instanceof SteadfastCourier) {
            $details = $adapter->checkStatusDetails(
                (string) ($shipment->tracking_number ?? $shipment->tracking_code ?? ''),
                $shipment->consignment_id ? (string) $shipment->consignment_id : null,
                $shipment->invoice ? (string) $shipment->invoice : ($shipment->order?->order_number ? (string) $shipment->order->order_number : null)
            );
            $newStatus = $details['status'] ?? null;
            $rawStatus = $details['raw_status'] ?? null;

            DB::transaction(function () use ($shipment, $newStatus, $rawStatus, $details, &$changed) {
                $shipment = Shipment::where('id', $shipment->id)->lockForUpdate()->first();
                if (!$shipment) {
                    return;
                }

                $shipment->last_synced_at = now();

                if (!empty($details['consignment_id']) && !$shipment->consignment_id) {
                    $shipment->consignment_id = $details['consignment_id'];
                }
                if (isset($details['delivery_fee']) && $details['delivery_fee'] > 0) {
                    $shipment->delivery_fee = $details['delivery_fee'];
                }
                if (isset($details['cod_amount'])) {
                    $shipment->cod_amount = $details['cod_amount'];
                }

                if ($rawStatus) {
                    $prevRaw = is_array($shipment->courier_response) ? ($shipment->courier_response['live_status'] ?? null) : null;
                    if ($prevRaw !== $rawStatus) {
                        $changed = true;
                    }
                    $shipment->courier_response = array_merge((array) $shipment->courier_response, [
                        'live_status'            => $rawStatus,
                        'live_status_updated_at' => now()->toIso8601String(),
                        'last_status_check'      => $details['response'] ?? null,
                    ]);
                }

                if ($newStatus && $newStatus !== $shipment->status) {
                    $changed = true;
                    $shipment->status = $newStatus;
                    if ($newStatus === 'delivered') {
                        $shipment->delivered_at = now();
                    }

                    $order = $shipment->order;
                    $autoDeliver = $this->settings->get('couriers', 'auto_deliver_orders', 'true') !== 'false';
                    if ($order) {
                        if ($newStatus === 'delivered') {
                            app(\App\Services\CourierFinanceService::class)->postCodDeliveryLedgerEntry($order);
                            if ($order->status !== 'delivered' && $autoDeliver) {
                                $this->orderService->updateStatus($order, 'delivered', null, "Courier status sync: Delivered ({$shipment->tracking_number})");
                            }
                            if ($order->payment_status !== 'paid') {
                                $this->orderService->markAsPaid(
                                    order: $order,
                                    method: 'cod',
                                    transactionId: $shipment->tracking_number ?: ('COD-' . $order->order_number),
                                    userId: null,
                                    failIfAlreadyPaid: false,
                                    skipCashRevenueEntry: true
                                );
                            }
                        } elseif (in_array($newStatus, ['returned', 'failed']) && $order->status !== 'returned') {
                            $this->orderService->updateStatus($order, 'returned', null, "Courier status sync: Returned/Failed ({$shipment->tracking_number})");
                        }
                    }
                }

                $shipment->save();
            });
            return $changed;
        } else {
            $newStatus = $adapter->checkStatus($shipment->tracking_number);
            DB::transaction(function () use ($shipment, $newStatus, &$changed) {
                $shipment->last_synced_at = now();
                if ($newStatus && $newStatus !== $shipment->status) {
                    $changed = true;
                    $shipment->status = $newStatus;
                    if ($newStatus === 'delivered') {
                        $shipment->delivered_at = now();
                    }

                    $order = $shipment->order;
                    if ($order) {
                        if ($newStatus === 'delivered') {
                            app(\App\Services\CourierFinanceService::class)->postCodDeliveryLedgerEntry($order);
                            if ($order->status !== 'delivered') {
                                $this->orderService->updateStatus($order, 'delivered', null, "Courier status sync: Delivered ({$shipment->tracking_number})");
                            }
                            if ($order->payment_status !== 'paid') {
                                $this->orderService->markAsPaid(
                                    order: $order,
                                    method: 'cod',
                                    transactionId: $shipment->tracking_number ?: ('COD-' . $order->order_number),
                                    userId: null,
                                    failIfAlreadyPaid: false,
                                    skipCashRevenueEntry: true
                                );
                            }
                        } elseif (in_array($newStatus, ['returned', 'failed']) && $order->status !== 'returned') {
                            $this->orderService->updateStatus($order, 'returned', null, "Courier status sync: Returned/Failed ({$shipment->tracking_number})");
                        }
                    }
                }
                $shipment->save();
            });
            return $changed;
        }
    }
}
