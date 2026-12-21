<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\ProductVariant;
use App\Models\Location;
use App\Models\Coupon;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use Illuminate\Support\Str;

class OrderService
{
    public function __construct(
        private ProductStockService $stockService,
        private AccountingService   $accountingService,
        private ?MetaCapiService    $capiService = null
    ) {}

    /**
     * Resolve dynamic shipping configuration from Admin Settings (single source of truth).
     */
    public function resolveShippingConfig(): array
    {
        try {
            $settings = app(\App\Services\SettingsService::class);
            $insideDhaka = (float) $settings->get('general', 'inside_dhaka_fee', 70);
            $outsideDhaka = (float) $settings->get('general', 'outside_dhaka_fee', 130);
            $freeThreshold = (float) $settings->get('general', 'free_shipping_threshold', 3000);
        } catch (\Throwable $e) {
            $insideDhaka = 70.0;
            $outsideDhaka = 130.0;
            $freeThreshold = 3000.0;
        }

        return [
            'inside_dhaka_fee'        => max(0.0, $insideDhaka),
            'outside_dhaka_fee'       => max(0.0, $outsideDhaka),
            'free_shipping_threshold' => max(0.0, $freeThreshold),
        ];
    }

    /**
     * Normalize a phone number to its last 10 digits for reliable Bangladeshi matching.
     */
    public static function normalizePhoneSuffix(?string $phone): ?string
    {
        if (!$phone) {
            return null;
        }
        $digits = preg_replace('/\D+/', '', $phone);
        if (!$digits || strlen($digits) < 10) {
            return null;
        }
        return substr($digits, -10);
    }

    /**
     * Create an order from a cart payload.
     */
    public function createOrder(array $data): Order
    {
        $defaultLocation = Location::first();
        $locationId = $data['location_id'] ?? ($defaultLocation ? $defaultLocation->id : null);

        $order = DB::transaction(function () use ($data, $locationId) {
            // Generate Order Number
            $orderNumber = 'ORD-' . strtoupper(Str::random(8));

            // Auto-resolve or create Customer for guest checkouts & POS
            if (empty($data['customer_id']) && (!empty($data['guest_phone']) || !empty($data['guest_email']))) {
                $searchPhone = $data['guest_phone'] ?? 'XXX';
                $searchEmail = $data['guest_email'] ?? 'XXX';

                $customer = \App\Models\Customer::where(function($q) use ($searchPhone, $searchEmail) {
                    if ($searchPhone !== 'XXX') $q->orWhere('phone', $searchPhone);
                    if ($searchEmail !== 'XXX') $q->orWhere('email', $searchEmail);
                })->first();

                if (!$customer) {
                    $customer = \App\Models\Customer::create([
                        'name' => $data['guest_name'] ?? 'Guest Customer',
                        'phone' => $data['guest_phone'] ?? null,
                        'email' => $data['guest_email'] ?? null,
                    ]);
                } else if (empty($customer->name) && !empty($data['guest_name'])) {
                    $customer->update(['name' => $data['guest_name']]);
                }

                $data['customer_id'] = $customer->id;
            } else if (empty($data['customer_id']) && !empty($data['guest_name']) && $data['guest_name'] !== 'Walk-in Customer') {
                 $customer = \App\Models\Customer::create([
                    'name' => $data['guest_name'],
                 ]);
                 $data['customer_id'] = $customer->id;
            }

            // Aggregate quantities per variant_id first (prevents duplicate-line stock bypass)
            $aggregatedItems = [];
            foreach ($data['items'] as $itemData) {
                $vId = (int) $itemData['variant_id'];
                $qty = (int) $itemData['quantity'];
                if ($qty < 1) {
                    throw new InvalidArgumentException("Invalid item quantity.");
                }
                $aggregatedItems[$vId] = ($aggregatedItems[$vId] ?? 0) + $qty;
            }
            ksort($aggregatedItems); // deterministic lock ordering to prevent deadlocks

            $subtotal = 0;
            $items = [];
            $isOnline = ($data['channel'] ?? 'online') === 'online';

            foreach ($aggregatedItems as $variantId => $qty) {
                $variant = ProductVariant::with('product')->findOrFail($variantId);

                if (!$variant->product || !$variant->is_active || $variant->product->status !== 'active') {
                    $name = $variant->product?->name ?? ('Item #' . $variantId);
                    throw new InvalidArgumentException("Product {$name} is not available.");
                }

                if ($isOnline && !$variant->product->is_ecom_active) {
                    throw new InvalidArgumentException("Product {$variant->product->name} is not available for online ordering.");
                }

                // Lock variant stock row(s) inside transaction to prevent concurrent overselling of last unit
                $stockQuery = \App\Models\ProductStock::where('product_variant_id', $variant->id);
                if ($locationId) {
                    $stockQuery->where('location_id', $locationId);
                }
                $lockedStocks = $stockQuery->lockForUpdate()->get();
                $stockObj = $lockedStocks->first();

                if ($isOnline) {
                    $physicalStock = (float) $lockedStocks->sum('quantity');
                    // Account for pending/on_hold orders not yet confirmed/deducted so two buyers cannot buy the last unit
                    $pendingReserved = (float) OrderItem::where('product_variant_id', $variant->id)
                        ->whereHas('order', function ($q) use ($locationId) {
                            $q->whereIn('status', ['pending', 'on_hold']);
                            if ($locationId) {
                                $q->where('location_id', $locationId);
                            }
                        })
                        ->sum('quantity');
                    $availableStock = max(0.0, $physicalStock - $pendingReserved);

                    if ($availableStock < $qty) {
                        $label = $variant->display_label;
                        $suffix = $label ? " ({$label})" : '';
                        throw new InvalidArgumentException("Insufficient stock for {$variant->product->name}{$suffix}. Only " . max(0, (int) $availableStock) . " available.");
                    }
                }

                $price = $variant->effective_price;
                $lineTotal = $qty * $price;
                $subtotal += $lineTotal;

                $costAtSale = ($stockObj && $stockObj->average_cost > 0) ? $stockObj->average_cost : $variant->effective_cost_price;

                $items[] = [
                    'variant'       => $variant,
                    'quantity'      => $qty,
                    'unit_price'    => $price,
                    'cost_at_sale'  => $costAtSale,
                    'line_total'    => $lineTotal,
                ];
            }

            // Secure server-side calculation for online storefront checkout
            if ($isOnline) {
                $shipCfg = $this->resolveShippingConfig();
                $zone = strtolower((string) ($data['shipping_address']['zone'] ?? ''));
                $city = strtolower((string) ($data['shipping_address']['city'] ?? ''));

                if ($zone === 'inside_dhaka') {
                    $isInsideDhaka = true;
                } elseif ($zone === 'outside_dhaka') {
                    $isInsideDhaka = false;
                } else {
                    $isInsideDhaka = str_contains($city, 'dhaka') && !str_contains($city, 'outside');
                }

                $shippingFee = $isInsideDhaka ? $shipCfg['inside_dhaka_fee'] : $shipCfg['outside_dhaka_fee'];
                if ($shipCfg['free_shipping_threshold'] > 0 && $subtotal >= $shipCfg['free_shipping_threshold']) {
                    $shippingFee = 0.0;
                }

                $discountTotal = 0.0;
                if (!empty($data['coupon_code'])) {
                    $couponCode = trim((string) $data['coupon_code']);
                    $coupon = Coupon::where('code', $couponCode)
                        ->where('is_active', true)
                        ->lockForUpdate()
                        ->first();

                    if (!$coupon || !$coupon->isValid()) {
                        throw new InvalidArgumentException("Coupon code '{$couponCode}' is invalid or has expired.");
                    }
                    if (($coupon->min_order_amount ?? 0) > $subtotal) {
                        throw new InvalidArgumentException("Minimum order amount of ৳" . number_format((float) $coupon->min_order_amount, 0) . " required for coupon '{$couponCode}'.");
                    }

                    if ($coupon->type === 'percentage') {
                        $discountTotal = $subtotal * ($coupon->value / 100);
                    } else {
                        $discountTotal = (float) $coupon->value;
                    }
                    $discountTotal = min($discountTotal, $subtotal);

                    // Increment coupon usage count inside lock to prevent usage_limit race
                    $coupon->increment('usage_count');
                }
            } else {
                $shippingFee = max(0, (float) ($data['shipping_fee'] ?? 0));
                $discountTotal = max(0, (float) ($data['discount_total'] ?? 0));
            }

            $grandTotal = max(0, ($subtotal + $shippingFee) - $discountTotal);

            // Smart Same-Phone Order Merging (Online Unprocessed Orders ONLY: pending / on_hold, unpaid, no shipment)
            if ($isOnline) {
                $buyerPhoneRaw = $data['guest_phone']
                    ?? ($data['shipping_address']['phone'] ?? null)
                    ?? (!empty($data['customer_id']) ? \App\Models\Customer::where('id', $data['customer_id'])->value('phone') : null);
                $phoneSuffix = self::normalizePhoneSuffix($buyerPhoneRaw);

                if ($phoneSuffix !== null) {
                    $openCandidates = Order::where('channel', 'online')
                        ->whereIn('status', ['pending', 'on_hold'])
                        ->where('payment_status', '!=', 'paid')
                        ->whereDoesntHave('shipment')
                        ->where(function ($pq) use ($phoneSuffix, $data) {
                            $pq->where('guest_phone', 'like', "%{$phoneSuffix}")
                                ->orWhereHas('customer', fn($cq) => $cq->where('phone', 'like', "%{$phoneSuffix}"));
                            if (!empty($data['customer_id'])) {
                                $pq->orWhere('customer_id', $data['customer_id']);
                            }
                        })
                        ->with(['customer:id,phone', 'items'])
                        ->latest('id')
                        ->limit(5)
                        ->lockForUpdate()
                        ->get();

                    $mergeTarget = $openCandidates->first(function (Order $candidate) use ($phoneSuffix) {
                        return self::normalizePhoneSuffix($candidate->guest_phone) === $phoneSuffix
                            || self::normalizePhoneSuffix($candidate->customer?->phone) === $phoneSuffix
                            || self::normalizePhoneSuffix($candidate->shipping_address['phone'] ?? null) === $phoneSuffix;
                    });

                    if ($mergeTarget) {
                        $addedUnits = 0;
                        $incrementalItems = [];
                        $incrementalSubtotal = 0.0;
                        foreach ($items as $item) {
                            $addedUnits += (int) $item['quantity'];
                            $incrementalSubtotal += (float) $item['line_total'];
                            $incrementalItems[] = [
                                'product_id' => $item['variant']->product_id,
                                'variant_id' => $item['variant']->id,
                                'quantity'   => (int) $item['quantity'],
                                'unit_price' => (float) $item['unit_price'],
                            ];
                            $existingItem = $mergeTarget->items
                                ->firstWhere('product_variant_id', $item['variant']->id);

                            if ($existingItem) {
                                $newQty = (int) $existingItem->quantity + (int) $item['quantity'];
                                $existingItem->update([
                                    'quantity'   => $newQty,
                                    'line_total' => $newQty * (float) $existingItem->unit_price,
                                ]);
                            } else {
                                OrderItem::create([
                                    'order_id'           => $mergeTarget->id,
                                    'product_variant_id' => $item['variant']->id,
                                    'sku_snapshot'       => $item['variant']->sku,
                                    'name_snapshot'      => $item['variant']->product->name,
                                    'quantity'           => $item['quantity'],
                                    'unit_price'         => $item['unit_price'],
                                    'cost_at_sale'       => $item['cost_at_sale'],
                                    'discount'           => 0,
                                    'line_total'         => $item['line_total'],
                                ]);
                            }
                        }

                        $combinedSubtotal = (float) OrderItem::where('order_id', $mergeTarget->id)->sum('line_total');
                        $shipCfg = $this->resolveShippingConfig();
                        $combinedShipping = (float) $mergeTarget->shipping_fee;
                        if ($shipCfg['free_shipping_threshold'] > 0 && $combinedSubtotal >= $shipCfg['free_shipping_threshold']) {
                            $combinedShipping = 0.0;
                        }
                        // Prevent coupon stacking across merged orders: apply the single best discount
                        $combinedDiscount = min($combinedSubtotal, max((float) $mergeTarget->discount_total, $discountTotal));
                        $combinedGrandTotal = max(0, ($combinedSubtotal + $combinedShipping) - $combinedDiscount);

                        $incomingNote = trim((string) ($data['notes'] ?? $data['delivery_note'] ?? ($data['shipping_address']['notes'] ?? '')));
                        $mergedNotes = $mergeTarget->notes;
                        if ($incomingNote !== '' && !str_contains((string) $mergedNotes, $incomingNote)) {
                            $mergedNotes = $mergedNotes ? ($mergedNotes . "\n[Merged Order Note] " . $incomingNote) : $incomingNote;
                        }

                        $mergeTarget->update([
                            'subtotal'       => $combinedSubtotal,
                            'shipping_fee'   => $combinedShipping,
                            'discount_total' => $combinedDiscount,
                            'grand_total'    => $combinedGrandTotal,
                            'notes'          => $mergedNotes,
                        ]);

                        $pendingPayment = Payment::where('order_id', $mergeTarget->id)
                            ->where('status', 'pending')
                            ->first();
                        if ($pendingPayment) {
                            $pendingPayment->update(['amount' => $combinedGrandTotal]);
                        }

                        OrderStatusHistory::create([
                            'order_id'    => $mergeTarget->id,
                            'from_status' => $mergeTarget->status,
                            'to_status'   => $mergeTarget->status,
                            'changed_by'  => $data['placed_by'] ?? null,
                            'note'        => "Auto-merged {$addedUnits} item(s) from repeat checkout (same phone)",
                        ]);

                        $loaded = $mergeTarget->fresh(['items.variant.product.images', 'payments', 'statusHistory']);
                        $loaded->was_merged_order = true;
                        $loaded->meta_event_id = 'order_' . $mergeTarget->id . '_merge_' . time() . '_' . substr(md5(json_encode($incrementalItems)), 0, 6);
                        $loaded->meta_event_value = round(max(0, $incrementalSubtotal), 2);
                        $loaded->meta_incremental_items = $incrementalItems;
                        return $loaded;
                    }
                }
            }

            // Create Order
            $orderObj = Order::create([
                'order_number'     => $orderNumber,
                'channel'          => $data['channel'] ?? 'online',
                'customer_id'      => $data['customer_id'] ?? null,
                'location_id'      => $locationId,
                'status'           => 'pending',
                'payment_status'   => 'unpaid',
                'subtotal'         => $subtotal,
                'discount_total'   => $discountTotal,
                'shipping_fee'     => $shippingFee,
                'grand_total'      => $grandTotal,
                'currency'         => 'BDT',
                'guest_name'       => $data['guest_name'] ?? null,
                'guest_phone'      => $data['guest_phone'] ?? null,
                'guest_email'      => $data['guest_email'] ?? null,
                'shipping_address' => $data['shipping_address'] ?? null,
                'notes'            => $data['notes'] ?? $data['delivery_note'] ?? ($data['shipping_address']['notes'] ?? null),
                'placed_by'        => $data['placed_by'] ?? null,
            ]);

            // Create Order Items
            foreach ($items as $item) {
                OrderItem::create([
                    'order_id'           => $orderObj->id,
                    'product_variant_id' => $item['variant']->id,
                    'sku_snapshot'       => $item['variant']->sku,
                    'name_snapshot'      => $item['variant']->product->name,
                    'quantity'           => $item['quantity'],
                    'unit_price'         => $item['unit_price'],
                    'cost_at_sale'       => $item['cost_at_sale'],
                    'discount'           => 0,
                    'line_total'         => $item['line_total'],
                ]);
            }

            // Record Initial Status
            OrderStatusHistory::create([
                'order_id'   => $orderObj->id,
                'to_status'  => 'pending',
                'changed_by' => $data['placed_by'] ?? null,
                'note'       => 'Order placed',
            ]);

            // Create Payment Intention
            if (isset($data['payment_method'])) {
                Payment::create([
                    'order_id' => $orderObj->id,
                    'method'   => $data['payment_method'],
                    'amount'   => $grandTotal,
                    'status'   => 'pending',
                ]);
            }

            return $orderObj->load(['items.variant.product.images', 'payments', 'statusHistory']);
        });

        // Outside of transaction, send order confirmation safely to the actual customer
        try {
            $customerRecord = $order->customer_id
                ? \App\Models\Customer::find($order->customer_id)
                : null;
            $linkedUser = ($customerRecord && $customerRecord->user_id)
                ? \App\Models\User::find($customerRecord->user_id)
                : null;
            $recipientEmail = $order->guest_email ?: ($customerRecord?->email ?: $linkedUser?->email);

            if ($linkedUser && !empty($linkedUser->email)) {
                $linkedUser->notify(new \App\Notifications\OrderConfirmed($order));
            } elseif (!empty($recipientEmail)) {
                \Illuminate\Support\Facades\Notification::route('mail', $recipientEmail)
                    ->notify(new \App\Notifications\OrderConfirmed($order));
            }
        } catch (\Throwable $th) {
            \Illuminate\Support\Facades\Log::warning("Order confirmation notification failed: " . $th->getMessage());
        }

        // Attach Meta deduplication fields for frontend Pixel Purchase event
        if (empty($order->meta_event_id)) {
            $order->meta_event_id = 'order_' . $order->id . '_purchase';
            $order->meta_event_value = (float) $order->grand_total;
        }

        // Trigger Meta CAPI Purchase Event non-blockingly after HTTP response so checkout never stalls
        if ($this->capiService) {
            $capiService = $this->capiService;
            $metaCtx = is_array($data['meta_context'] ?? null) ? $data['meta_context'] : [];
            $clientIp = $metaCtx['client_ip'] ?? request()->ip();
            $userAgent = $metaCtx['user_agent'] ?? request()->userAgent();
            $eventContext = [
                'fbp'               => $metaCtx['fbp'] ?? null,
                'fbc'               => $metaCtx['fbc'] ?? null,
                'event_source_url'  => $metaCtx['event_source_url'] ?? null,
                'event_id'          => $order->meta_event_id,
                'incremental_value' => $order->meta_event_value ?? null,
                'incremental_items' => $order->meta_incremental_items ?? null,
            ];
            $orderForCapi = $order;

            dispatch(function () use ($capiService, $orderForCapi, $clientIp, $userAgent, $eventContext) {
                try {
                    $capiService->sendOrderEvent($orderForCapi, 'Purchase', $clientIp, $userAgent, $eventContext);
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning("Meta CAPI trigger error: " . $e->getMessage());
                }
            })->afterResponse();
        }

        return $order;
    }

    /**
     * Update order status, handling side effects like stock deduction.
     */
    public function updateStatus(Order $order, string $newStatus, ?int $userId = null, ?string $note = null): Order
    {
        return DB::transaction(function () use ($order, $newStatus, $userId, $note) {
            // Lock order before checking current status or transitions
            $order = Order::where('id', $order->id)->lockForUpdate()->firstOrFail();
            $oldStatus = $order->status;

            if ($oldStatus === $newStatus) {
                return $order;
            }

            // Strict Order Status State Machine (prevents stock bypass & permanent stock leaks)
            $allowedTransitions = [
                'pending'    => ['confirmed', 'processing', 'on_hold', 'packed', 'shipped', 'delivered', 'cancelled'],
                'on_hold'    => ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'cancelled'],
                'confirmed'  => ['processing', 'on_hold', 'packed', 'shipped', 'delivered', 'cancelled'],
                'processing' => ['packed', 'shipped', 'delivered', 'on_hold', 'cancelled'],
                'packed'     => ['shipped', 'delivered', 'cancelled'],
                'shipped'    => ['delivered', 'completed', 'returned', 'cancelled'],
                'delivered'  => ['completed', 'returned', 'refunded'],
                'completed'  => ['returned', 'refunded'],
                'cancelled'  => [],
                'returned'   => ['refunded'],
                'refunded'   => [],
            ];

            $allowed = $allowedTransitions[$oldStatus] ?? [];
            if (!in_array($newStatus, $allowed, true)) {
                throw new InvalidArgumentException("Invalid order status transition from '{$oldStatus}' to '{$newStatus}'.");
            }

            // Log history
            OrderStatusHistory::create([
                'order_id'    => $order->id,
                'from_status' => $oldStatus,
                'to_status'   => $newStatus,
                'changed_by'  => $userId,
                'note'        => $note,
            ]);

            $order->status = $newStatus;
            $order->save();

            // Side Effects
            // 1. Moving from pending/on_hold to any active/fulfilled status -> Deduct Stock
            $activeStatuses = ['confirmed', 'processing', 'packed', 'shipped', 'delivered', 'completed'];
            $cancelStatuses = ['cancelled', 'returned', 'refunded'];

            if (($oldStatus === 'pending' || $oldStatus === 'on_hold') && in_array($newStatus, $activeStatuses, true)) {
                $this->deductStockForOrder($order, $userId);
            }

            // 2. Cancelling/returning a confirmed/fulfilled order -> Restore Stock (idempotent)
            if (in_array($oldStatus, $activeStatuses, true) && in_array($newStatus, $cancelStatuses, true)) {
                $this->restoreStockForOrder($order, $userId, $newStatus);
            }

            // Sync Customer Lifetime Metrics
            $this->syncCustomerMetrics($order->customer_id);

            return $order->refresh();
        });
    }

    /**
     * Update order details (customer info, address, shipping zone/fee, discount, items).
     */
    public function updateOrderDetails(Order $order, array $data, ?int $userId = null): Order
    {
        return DB::transaction(function () use ($order, $data, $userId) {
            $order = Order::where('id', $order->id)->lockForUpdate()->firstOrFail();

            // Prevent financial/ledger desync by blocking edits to locked/terminal or paid orders
            $lockedStatuses = ['shipped', 'delivered', 'completed', 'cancelled', 'returned', 'refunded'];
            if (in_array($order->status, $lockedStatuses, true) || $order->payment_status === 'paid') {
                throw new InvalidArgumentException("Cannot edit order #{$order->order_number} once it is {$order->status} or marked as paid.");
            }

            // 1. Update basic info & guest details if present
            if (array_key_exists('guest_name', $data))  $order->guest_name  = $data['guest_name'];
            if (array_key_exists('guest_phone', $data)) $order->guest_phone = $data['guest_phone'];
            if (array_key_exists('guest_email', $data)) $order->guest_email = $data['guest_email'];
            if (array_key_exists('notes', $data))       $order->notes       = $data['notes'];
            if (array_key_exists('admin_notes', $data)) $order->admin_notes = $data['admin_notes'];

            // Update associated customer record if customer_id is set
            if ($order->customer_id && ($order->guest_name || $order->guest_phone || $order->guest_email)) {
                $custData = array_filter([
                    'name'  => $order->guest_name,
                    'phone' => $order->guest_phone,
                    'email' => $order->guest_email,
                ]);
                if (!empty($custData)) {
                    \App\Models\Customer::where('id', $order->customer_id)->update($custData);
                }
            }

            // 2. Shipping Address & Zone
            if (isset($data['shipping_address'])) {
                $currentAddr = $order->shipping_address ?? [];
                $newAddr = array_merge((array)$currentAddr, (array)$data['shipping_address']);
                $order->shipping_address = $newAddr;

                // Auto-set shipping fee from Admin Settings if zone changed and fee not explicitly passed
                if (!isset($data['shipping_fee']) && isset($data['shipping_address']['zone'])) {
                    $shipCfg = $this->resolveShippingConfig();
                    $order->shipping_fee = ($data['shipping_address']['zone'] === 'outside_dhaka')
                        ? $shipCfg['outside_dhaka_fee']
                        : $shipCfg['inside_dhaka_fee'];
                }
            }

            if (isset($data['shipping_fee'])) {
                $order->shipping_fee = (float) $data['shipping_fee'];
            }

            if (isset($data['discount_total'])) {
                $order->discount_total = (float) $data['discount_total'];
            }

            // 3. Update items if provided
            $activeStatuses = ['confirmed', 'processing', 'packed', 'shipped', 'delivered', 'completed'];
            $wasActive = in_array($order->status, $activeStatuses);

            if (isset($data['items']) && is_array($data['items'])) {
                // If active order, restore previous stock before updating line items
                if ($wasActive) {
                    $this->restoreStockForOrder($order->fresh(['items']), $userId, 'adjustment');
                }

                $inputItemIds = array_filter(array_column($data['items'], 'id'));
                if (!empty($inputItemIds)) {
                    $order->items()->whereNotIn('id', $inputItemIds)->delete();
                } else {
                    $order->items()->delete();
                }

                $subtotal = 0;
                foreach ($data['items'] as $itemData) {
                    $qty = max(1, (int) $itemData['quantity']);
                    $rawUnitPrice = (float) ($itemData['unit_price'] ?? 0);

                    if (!empty($itemData['id'])) {
                        // Strictly scope lookup to THIS order (prevents cross-order item IDOR)
                        $orderItem = $order->items()->find($itemData['id']);
                        if (!$orderItem) {
                            throw new InvalidArgumentException("Order item #{$itemData['id']} does not belong to order #{$order->order_number}.");
                        }
                        $effectivePrice = $rawUnitPrice > 0 ? $rawUnitPrice : (float) $orderItem->unit_price;
                        $lineTotal = $qty * $effectivePrice;
                        $subtotal += $lineTotal;

                        $orderItem->update([
                            'quantity'   => $qty,
                            'unit_price' => $effectivePrice,
                            'line_total' => $lineTotal,
                        ]);
                    } else if (!empty($itemData['product_variant_id'])) {
                        $variant = ProductVariant::with('product')->findOrFail($itemData['product_variant_id']);
                        $effectivePrice = $rawUnitPrice > 0 ? $rawUnitPrice : (float) $variant->effective_price;
                        $lineTotal = $qty * $effectivePrice;
                        $subtotal += $lineTotal;

                        OrderItem::create([
                            'order_id'           => $order->id,
                            'product_variant_id' => $variant->id,
                            'sku_snapshot'       => $variant->sku,
                            'name_snapshot'      => $variant->product?->name ?? $variant->sku,
                            'quantity'           => $qty,
                            'unit_price'         => $effectivePrice,
                            'cost_at_sale'       => $variant->effective_cost_price,
                            'discount'           => 0,
                            'line_total'         => $lineTotal,
                        ]);
                    }
                }

                $order->subtotal = $subtotal;
            }

            // Recalculate Grand Total
            $order->grand_total = max(0, ($order->subtotal + $order->shipping_fee) - $order->discount_total);
            $order->save();

            // Re-deduct updated stock if order is active
            if ($wasActive && isset($data['items'])) {
                $this->deductStockForOrder($order->fresh(['items']), $userId);
            }

            // Sync Customer Metrics
            $this->syncCustomerMetrics($order->customer_id);

            // Record Timeline Log
            OrderStatusHistory::create([
                'order_id'    => $order->id,
                'from_status' => $order->status,
                'to_status'   => $order->status,
                'changed_by'  => $userId,
                'note'        => 'Order details updated by admin',
            ]);

            return $order->fresh(['items', 'customer', 'payments', 'shipment', 'statusHistory']);
        });
    }

    /**
     * Mark an order as paid (idempotent, double-entry safe).
     */
    public function markAsPaid(
        Order $order,
        string $method,
        string $transactionId,
        ?int $userId = null,
        bool $failIfAlreadyPaid = false,
        bool $skipCashRevenueEntry = false
    ): void {
        DB::transaction(function () use ($order, $method, $transactionId, $userId, $failIfAlreadyPaid, $skipCashRevenueEntry) {
            $order = Order::where('id', $order->id)->lockForUpdate()->with('items')->firstOrFail();

            if (in_array($order->status, ['cancelled', 'returned', 'refunded'], true)) {
                throw new InvalidArgumentException("Cannot mark a {$order->status} order as paid.");
            }

            if ($order->payment_status === 'paid') {
                if ($failIfAlreadyPaid) {
                    throw new InvalidArgumentException("Order #{$order->order_number} is already marked as paid.");
                }
                return;
            }

            $order->update(['payment_status' => 'paid']);

            // Create or update payment record
            $payment = $order->payments()->first();
            if ($payment) {
                $payment->update([
                    'method'         => $method,
                    'amount'         => $order->grand_total,
                    'status'         => 'completed',
                    'transaction_id' => $transactionId,
                ]);
            } else {
                Payment::create([
                    'order_id'       => $order->id,
                    'method'         => $method,
                    'amount'         => $order->grand_total,
                    'status'         => 'completed',
                    'transaction_id' => $transactionId,
                ]);
            }

            // If order was pending, confirm it since it's paid
            if ($order->status === 'pending') {
                $this->updateStatus($order, 'confirmed', $userId, 'Auto-confirmed via payment');
            }

            // Post Double-Entry Ledger Transaction (idempotent — guard against duplicate Revenue/COGS entries)
            try {
                $cashAccCode = match(strtolower($method)) {
                    'bkash', 'nagad', 'rocket' => '1030',
                    'card', 'bank_transfer'    => '1020',
                    default                    => '1010',
                };
                $revenueAccCode = $order->channel === 'pos' ? '4020' : '4010';

                $cashAccId = $this->accountingService->getAccountIdByCode($cashAccCode);
                $revenueAccId = $this->accountingService->getAccountIdByCode($revenueAccCode);
                $cogsAccId = $this->accountingService->getAccountIdByCode('5010');
                $invAccId = $this->accountingService->getAccountIdByCode('1060');

                $hasRevenueEntry = \App\Models\JournalEntryLine::where('account_id', $revenueAccId)
                    ->where('credit', '>', 0)
                    ->whereHas('journalEntry', fn($q) => $q->where('reference_type', Order::class)->where('reference_id', $order->id))
                    ->exists();

                // 1. Revenue Entry: Debit Cash/Mobile/Bank, Credit Revenue (only if not already posted via Courier Receivable)
                if (!$skipCashRevenueEntry && !$hasRevenueEntry && (float) $order->grand_total > 0) {
                    $this->accountingService->postEntry(
                        entryDate: now()->toDateString(),
                        lines: [
                            ['account_id' => $cashAccId, 'debit' => $order->grand_total, 'credit' => 0.0, 'memo' => "Payment for Order #{$order->order_number}"],
                            ['account_id' => $revenueAccId, 'debit' => 0.0, 'credit' => $order->grand_total, 'memo' => "Revenue for Order #{$order->order_number}"],
                        ],
                        referenceType: Order::class,
                        referenceId: $order->id,
                        notes: "Order Payment Posted ({$method})",
                        createdBy: $userId
                    );
                }

                // 2. COGS Entry: Debit COGS, Credit Finished Goods Inventory (once per order)
                $hasCogsEntry = \App\Models\JournalEntryLine::where('account_id', $cogsAccId)
                    ->where('debit', '>', 0)
                    ->whereHas('journalEntry', fn($q) => $q->where('reference_type', Order::class)->where('reference_id', $order->id))
                    ->exists();

                $totalCogs = $order->items->sum(fn($it) => $it->quantity * ($it->cost_at_sale ?? 0));
                if (!$hasCogsEntry && $totalCogs > 0) {
                    $this->accountingService->postEntry(
                        entryDate: now()->toDateString(),
                        lines: [
                            ['account_id' => $cogsAccId, 'debit' => $totalCogs, 'credit' => 0.0, 'memo' => "COGS for Order #{$order->order_number}"],
                            ['account_id' => $invAccId, 'debit' => 0.0, 'credit' => $totalCogs, 'memo' => "Inventory reduction for Order #{$order->order_number}"],
                        ],
                        referenceType: Order::class,
                        referenceId: $order->id,
                        notes: "COGS Posted for Order #{$order->order_number}",
                        createdBy: $userId
                    );
                }
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Ledger posting notice for Order #{$order->id}: {$e->getMessage()}");
            }

            $this->syncCustomerMetrics($order->customer_id);
        });
    }

    /**
     * Check whether stock is currently net-deducted for this order (prevents double deduction/restoration).
     */
    private function isStockCurrentlyDeducted(Order $order): bool
    {
        $saleOut = (float) \App\Models\ProductStockMovement::where('reference_type', 'Order')
            ->where('reference_id', $order->id)
            ->where('type', 'sale_out')
            ->sum('quantity');

        $restoredDirect = (float) \App\Models\ProductStockMovement::where('reference_type', 'Order')
            ->where('reference_id', $order->id)
            ->whereIn('type', ['return_in', 'adjustment_in'])
            ->sum('quantity');

        // Also count restocks already processed via ReturnService::receive() so stock is never double-restored
        $returnIds = \App\Models\OrderReturn::where('order_id', $order->id)->pluck('id');
        $restoredViaReturns = $returnIds->isNotEmpty()
            ? (float) \App\Models\ProductStockMovement::where('reference_type', \App\Models\OrderReturn::class)
                ->whereIn('reference_id', $returnIds)
                ->where('type', 'return_in')
                ->sum('quantity')
            : 0.0;

        return ($saleOut - ($restoredDirect + $restoredViaReturns)) > 0.0001;
    }

    public function deductStockForOrder(Order $order, ?int $userId): void
    {
        if ($this->isStockCurrentlyDeducted($order)) {
            return; // Idempotent guard: already deducted (e.g. confirmed -> on_hold -> confirmed)
        }

        $locationId = $order->location_id ?? 1;
        
        foreach ($order->items as $item) {
            if ($item->product_variant_id) {
                $this->stockService->recordMovement(
                    variantId:     $item->product_variant_id,
                    locationId:    $locationId,
                    type:          'sale_out',
                    quantity:      $item->quantity,
                    referenceType: 'Order',
                    referenceId:   $order->id,
                    notes:         "Sale out for Order {$order->order_number}",
                    createdBy:     $userId
                );
            }
        }
    }

    public function restoreStockForOrder(Order $order, ?int $userId, string $status): void
    {
        if (!$this->isStockCurrentlyDeducted($order)) {
            return; // Nothing deducted yet — avoid inflating inventory
        }

        $locationId = $order->location_id ?? 1;
        $type = $status === 'returned' ? 'return_in' : 'adjustment_in';
        $notePrefix = $status === 'returned' ? 'Return in' : 'Cancellation restore';

        foreach ($order->items as $item) {
            if ($item->product_variant_id) {
                $this->stockService->recordMovement(
                    variantId:     $item->product_variant_id,
                    locationId:    $locationId,
                    type:          $type,
                    quantity:      $item->quantity,
                    referenceType: 'Order',
                    referenceId:   $order->id,
                    notes:         "{$notePrefix} for Order {$order->order_number}",
                    createdBy:     $userId
                );
            }
        }
    }

    /**
     * Recalculate and sync customer total orders & lifetime spend KPIs
     * (safely skipped when aggregate columns are computed dynamically via queries).
     */
    public function syncCustomerMetrics(?int $customerId): void
    {
        if (!$customerId) return;

        static $hasMetricColumns = null;
        if ($hasMetricColumns === null) {
            $hasMetricColumns = \Illuminate\Support\Facades\Schema::hasColumn('customers', 'total_orders')
                && \Illuminate\Support\Facades\Schema::hasColumn('customers', 'total_spent');
        }
        if (!$hasMetricColumns) {
            return;
        }

        $customer = \App\Models\Customer::find($customerId);
        if (!$customer) return;

        $activeOrders = Order::where(function ($q) use ($customerId, $customer) {
            $q->where('customer_id', $customerId);
            if (!empty($customer->email)) $q->orWhere('guest_email', $customer->email);
            if (!empty($customer->phone)) $q->orWhere('guest_phone', $customer->phone);
        })->whereNotIn('status', ['cancelled', 'returned', 'refunded']);

        $totalOrders = (clone $activeOrders)->count();
        $totalSpent  = (float) (clone $activeOrders)->sum('grand_total');

        $customer->update([
            'total_orders' => $totalOrders,
            'total_spent'  => $totalSpent,
        ]);
    }
}
