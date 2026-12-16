<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderReturn;
use App\Models\OrderReturnItem;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use RuntimeException;

class ReturnService
{
    public function __construct(
        private ProductStockService $stockService,
        private OrderService        $orderService,
        private ?AccountingService  $accountingService = null
    ) {}

    /**
     * Submit a return request for a delivered order.
     */
    public function request(Order $order, array $items, string $reason, ?int $customerId = null): OrderReturn
    {
        if ($order->status !== 'delivered') {
            throw new InvalidArgumentException("Return requests can only be filed for delivered orders.");
        }

        return DB::transaction(function () use ($order, $items, $reason, $customerId) {
            $order = Order::where('id', $order->id)->lockForUpdate()->with('items')->firstOrFail();

            // Validate every requested item belongs to THIS order and does not exceed remaining returnable quantity
            $validatedItems = [];
            foreach ($items as $item) {
                $orderItem = $order->items->firstWhere('id', (int) $item['order_item_id']);
                if (!$orderItem) {
                    throw new InvalidArgumentException("Order item #{$item['order_item_id']} does not belong to Order #{$order->order_number}.");
                }

                $qty = (int) ($item['quantity'] ?? 0);
                if ($qty < 1) {
                    throw new InvalidArgumentException("Return quantity must be at least 1.");
                }

                $alreadyReturned = (int) OrderReturnItem::where('order_item_id', $orderItem->id)
                    ->whereHas('orderReturn', fn($q) => $q->where('status', '!=', 'rejected'))
                    ->sum('quantity');

                $remaining = max(0, (int) $orderItem->quantity - $alreadyReturned);
                if ($qty > $remaining) {
                    throw new InvalidArgumentException("Cannot return {$qty} of {$orderItem->name_snapshot}; only {$remaining} unit(s) remain returnable.");
                }

                $validatedItems[] = [
                    'order_item_id'       => $orderItem->id,
                    'quantity'            => $qty,
                    'condition'           => $item['condition'] ?? 'sellable',
                    'restock_location_id' => $item['restock_location_id'] ?? $order->location_id,
                ];
            }

            $orderReturn = OrderReturn::create([
                'order_id'     => $order->id,
                'customer_id'  => $customerId ?? $order->customer_id,
                'status'       => 'requested',
                'reason'       => $reason,
                'requested_at' => now(),
            ]);

            foreach ($validatedItems as $vItem) {
                OrderReturnItem::create([
                    'return_id'           => $orderReturn->id,
                    'order_item_id'       => $vItem['order_item_id'],
                    'quantity'            => $vItem['quantity'],
                    'condition'           => $vItem['condition'],
                    'restock_location_id' => $vItem['restock_location_id'],
                ]);
            }

            activity('returns')
                ->causedBy(auth()->user())
                ->performedOn($orderReturn)
                ->log("Return request submitted for Order #{$order->order_number}");

            return $orderReturn->load('items.orderItem');
        });
    }

    /**
     * Approve a return request.
     */
    public function approve(OrderReturn $return, int $userId): void
    {
        if ($return->status !== 'requested') {
            throw new RuntimeException("Return #{$return->id} is not in requested status.");
        }

        $return->update([
            'status'      => 'approved',
            'approved_by' => $userId,
        ]);

        activity('returns')
            ->causedBy(auth()->user())
            ->performedOn($return)
            ->log("Return #{$return->id} approved");
    }

    /**
     * Receive returned items, inspect condition, and restock sellable items.
     */
    public function receive(OrderReturn $return, array $receivedItems, int $userId): void
    {
        DB::transaction(function () use ($return, $receivedItems, $userId) {
            $return = OrderReturn::where('id', $return->id)->lockForUpdate()->with(['items.orderItem', 'order'])->firstOrFail();

            if (!in_array($return->status, ['approved', 'requested'], true)) {
                throw new RuntimeException("Return #{$return->id} cannot be received in status: {$return->status}");
            }

            foreach ($receivedItems as $itemData) {
                /** @var OrderReturnItem $item */
                $item = $return->items()->findOrFail($itemData['id']);
                
                $condition = $itemData['condition'] ?? $item->condition;
                $locationId = $itemData['restock_location_id'] ?? $item->restock_location_id ?? $return->order->location_id ?? 1;

                $item->update([
                    'condition'           => $condition,
                    'restock_location_id' => $locationId,
                ]);

                // Restock sellable items
                if ($condition === 'sellable') {
                    $orderItem = $item->orderItem;
                    if ($orderItem && $orderItem->product_variant_id) {
                        $this->stockService->recordMovement(
                            variantId:     $orderItem->product_variant_id,
                            locationId:    $locationId,
                            type:          'return_in',
                            quantity:      $item->quantity,
                            referenceType: OrderReturn::class,
                            referenceId:   $return->id,
                            notes:         "Returned item restocked from Order #{$return->order->order_number}",
                            createdBy:     $userId
                        );
                    }
                }
            }

            $return->update([
                'status'      => 'received',
                'received_by' => $userId,
            ]);

            activity('returns')
                ->causedBy(auth()->user())
                ->performedOn($return)
                ->log("Return #{$return->id} items received and processed");
        });
    }

    /**
     * Disburse refund outflow and record expense.
     */
    public function refund(OrderReturn $return, float $refundAmount, string $refundMethod, int $userId): void
    {
        DB::transaction(function () use ($return, $refundAmount, $refundMethod, $userId) {
            $return = OrderReturn::where('id', $return->id)->lockForUpdate()->with('order')->firstOrFail();

            if ($return->status !== 'received') {
                throw new InvalidArgumentException("Return #{$return->id} must be in 'received' status before refunding (current: {$return->status}).");
            }

            $maxRefund = (float) ($return->order?->grand_total ?? 0);
            if ($refundAmount <= 0 || ($maxRefund > 0 && $refundAmount > $maxRefund)) {
                throw new InvalidArgumentException("Refund amount must be between 0.01 and the order total ({$maxRefund}).");
            }

            $category = ExpenseCategory::firstOrCreate(
                ['name' => 'Customer Refunds & Returns'],
                ['description' => 'Outflows for customer order returns and refunds']
            );

            Expense::create([
                'expense_category_id' => $category->id,
                'location_id'         => $return->order->location_id ?? 1,
                'title'               => "Customer Refund — Order #{$return->order->order_number}",
                'amount'              => $refundAmount,
                'paid_amount'         => $refundAmount,
                'date'                => now()->toDateString(),
                'payment_method'      => $refundMethod,
                'reference_no'        => "REFUND-RET-{$return->id}",
                'notes'               => "Refund for Order #{$return->order->order_number} (Return #{$return->id})",
                'recorded_by'         => $userId,
            ]);

            $return->update([
                'status'        => 'refunded',
                'refund_amount' => $refundAmount,
                'refund_method' => $refundMethod,
            ]);

            // Update order status & payment status so revenue/reporting excludes refunded orders
            $return->order->update([
                'status'         => 'refunded',
                'payment_status' => 'refunded',
            ]);

            activity('returns')
                ->causedBy(auth()->user())
                ->performedOn($return)
                ->log("Refund of {$refundAmount} disbursed for Return #{$return->id}");

            // Post double-entry ledger: Debit Customer Returns & Refunds (5050), Credit Cash/Mobile/Bank (1010/1030/1020)
            if ($this->accountingService && $refundAmount > 0) {
                try {
                    $returnAccId = $this->accountingService->getAccountIdByCode('5050');
                    $cashAccCode = match(strtolower($refundMethod)) {
                        'bkash', 'nagad', 'rocket' => '1030',
                        'bank_transfer', 'card'    => '1020',
                        default                    => '1010',
                    };
                    $cashAccId = $this->accountingService->getAccountIdByCode($cashAccCode);

                    $this->accountingService->postEntry(
                        entryDate: now()->toDateString(),
                        lines: [
                            ['account_id' => $returnAccId, 'debit' => $refundAmount, 'credit' => 0.0, 'memo' => "Customer refund for Return #{$return->id}"],
                            ['account_id' => $cashAccId, 'debit' => 0.0, 'credit' => $refundAmount, 'memo' => "Disbursed refund for Return #{$return->id}"],
                        ],
                        referenceType: OrderReturn::class,
                        referenceId: $return->id,
                        notes: "Customer Refund Disbursed",
                        createdBy: $userId
                    );
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning("Ledger error for refund #{$return->id}: {$e->getMessage()}");
                }
            }
        });
    }

    /**
     * Reject a pending return request with an optional admin reason.
     */
    public function reject(OrderReturn $return, int $userId, ?string $reason = null): void
    {
        DB::transaction(function () use ($return, $userId, $reason) {
            $return = OrderReturn::where('id', $return->id)->lockForUpdate()->firstOrFail();

            if (!in_array($return->status, ['requested', 'pending', 'approved'], true)) {
                throw new InvalidArgumentException("Return #{$return->id} cannot be rejected from '{$return->status}' status.");
            }

            $note = $reason ? trim($reason) : null;
            $updatedReason = $note
                ? trim(($return->reason ?? '') . "\n[Rejected by Admin]: {$note}")
                : $return->reason;

            $return->update([
                'status'      => 'rejected',
                'approved_by' => $userId,
                'reason'      => $updatedReason,
            ]);

            try {
                activity('returns')
                    ->causedBy(auth()->user())
                    ->performedOn($return)
                    ->withProperties(['rejection_reason' => $note])
                    ->log("Return #{$return->id} rejected");
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Return reject activity log failed: {$e->getMessage()}");
            }
        });
    }
}
