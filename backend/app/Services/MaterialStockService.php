<?php

namespace App\Services;

use App\Models\Material;
use App\Models\MaterialPurchaseOrder;
use App\Models\MaterialPurchaseOrderItem;
use App\Models\MaterialStock;
use App\Models\MaterialStockMovement;
use App\Models\MaterialWastage;
use App\Models\Location;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use RuntimeException;

/**
 * MaterialStockService
 * ─────────────────────────────────────────────────────────────────────────────
 * RULES.md §2: Stock is NEVER edited directly.
 * Every quantity change MUST come through this service.
 * It atomically:
 *   1. Writes a MaterialStockMovement row (immutable ledger).
 *   2. Updates the MaterialStock cached balance inside the same transaction.
 * ─────────────────────────────────────────────────────────────────────────────
 */
class MaterialStockService
{
    public function __construct(
        private ?AccountingService $accountingService = null
    ) {}
    /**
     * Record a stock movement and update the cached balance.
     *
     * @param  string  $type  One of MaterialStockMovement::$INBOUND_TYPES | $OUTBOUND_TYPES
     * @param  float   $quantity  Always positive; direction determined by $type
     */
    public function recordMovement(
        int    $materialId,
        int    $locationId,
        string $type,
        float  $quantity,
        ?string $referenceType = null,
        ?int    $referenceId   = null,
        ?string $notes         = null,
        ?int    $createdBy     = null,
        ?float  $unitCost      = null,
    ): MaterialStockMovement {
        if ($quantity <= 0) {
            throw new InvalidArgumentException("Movement quantity must be positive. Got: {$quantity}");
        }

        $validTypes = array_merge(
            MaterialStockMovement::$INBOUND_TYPES,
            MaterialStockMovement::$OUTBOUND_TYPES
        );

        if (! in_array($type, $validTypes)) {
            throw new InvalidArgumentException("Invalid movement type: {$type}");
        }

        return DB::transaction(function () use (
            $materialId, $locationId, $type, $quantity,
            $referenceType, $referenceId, $notes, $createdBy, $unitCost
        ) {
            // 1. Write immutable ledger row
            $movement = MaterialStockMovement::create([
                'material_id'    => $materialId,
                'location_id'    => $locationId,
                'type'           => $type,
                'quantity'       => $quantity,
                'reference_type' => $referenceType,
                'reference_id'   => $referenceId,
                'notes'          => $notes,
                'created_by'     => $createdBy,
            ]);

            // 2. Determine signed delta
            $isInbound = in_array($type, MaterialStockMovement::$INBOUND_TYPES);
            $delta     = $isInbound ? $quantity : -$quantity;

            // 3. Upsert cached balance (NEVER update quantity directly anywhere else)
            $stock = MaterialStock::firstOrCreate(
                ['material_id' => $materialId, 'location_id' => $locationId],
                ['quantity'    => 0, 'average_cost' => 0]
            );

            // Lock row for update
            $stock = MaterialStock::where('id', $stock->id)->lockForUpdate()->first();

            // Prevent negative stock
            if (!$isInbound && $stock->quantity + $delta < 0) {
                throw new RuntimeException(
                    "Insufficient stock for material #{$materialId} at location #{$locationId}. " .
                    "Available: {$stock->quantity}, Requested: {$quantity}"
                );
            }

            // Calculate weighted average cost on inbound purchase/receipt
            if ($isInbound && $unitCost !== null && $unitCost > 0) {
                $oldQty = max(0, (float) $stock->quantity);
                $oldAvg = (float) ($stock->average_cost ?? 0);
                $newQty = $oldQty + $quantity;
                $oldTotal = $oldQty * $oldAvg;
                $newTotal = $oldTotal + ($quantity * $unitCost);
                $stock->average_cost = $newQty > 0 ? round($newTotal / $newQty, 4) : $unitCost;
            }

            $stock->quantity += $delta;
            $stock->save();

            return $movement;
        });
    }

    // ─── High-level operations ─────────────────────────────────────────────────

    /**
     * Manual stock adjustment (positive = add, negative = remove).
     * Requires a reason (audit trail).
     */
    public function adjustStock(
        int    $materialId,
        int    $locationId,
        float  $adjustment,
        string $reason,
        int    $userId
    ): MaterialStockMovement {
        $type = $adjustment >= 0 ? 'adjustment_in' : 'adjustment_out';

        return $this->recordMovement(
            materialId:    $materialId,
            locationId:    $locationId,
            type:          $type,
            quantity:      abs($adjustment),
            notes:         $reason,
            createdBy:     $userId,
        );
    }

    /**
     * Record wastage and write a 'wastage' movement.
     * Creates a MaterialWastage record as well.
     */
    public function recordWastage(
        int    $materialId,
        int    $locationId,
        float  $quantity,
        string $reason,
        int    $userId,
        ?string $occurredAt = null
    ): MaterialWastage {
        return DB::transaction(function () use (
            $materialId, $locationId, $quantity, $reason, $userId, $occurredAt
        ) {
            // Write the stock movement (outbound)
            $this->recordMovement(
                materialId:    $materialId,
                locationId:    $locationId,
                type:          'wastage',
                quantity:      $quantity,
                notes:         $reason,
                createdBy:     $userId,
            );

            // Also write the detailed wastage record
            return MaterialWastage::create([
                'material_id' => $materialId,
                'location_id' => $locationId,
                'quantity'    => $quantity,
                'reason'      => $reason,
                'recorded_by' => $userId,
                'occurred_at' => $occurredAt ?? now(),
            ]);
        });
    }

    /**
     * Process a purchase order receipt.
     * Supports partial receiving (quantity_to_receive per line item).
     *
     * @param  array  $receivedItems  [['item_id' => int, 'quantity_received' => float], ...]
     */
    public function receivePurchaseOrder(
        MaterialPurchaseOrder $po,
        array                 $receivedItems,
        int                   $userId
    ): void {
        if (! $po->canReceive()) {
            throw new RuntimeException("PO #{$po->po_number} cannot be received in its current status: {$po->status}");
        }

        DB::transaction(function () use ($po, $receivedItems, $userId) {
            foreach ($receivedItems as $received) {
                /** @var MaterialPurchaseOrderItem $item */
                $item = $po->items()->findOrFail($received['item_id']);

                $qty = (float) $received['quantity_received'];
                if ($qty <= 0) continue;

                $maxReceivable = $item->remaining_quantity;
                if ($qty > $maxReceivable) {
                    throw new RuntimeException(
                        "Cannot receive {$qty} of material #{$item->material_id}: " .
                        "only {$maxReceivable} remaining."
                    );
                }

                // Update the line item's received quantity
                $item->increment('quantity_received', $qty);

                // Record the stock-in movement with unit cost for weighted average tracking
                $this->recordMovement(
                    materialId:    $item->material_id,
                    locationId:    $po->location_id,
                    type:          'purchase_in',
                    quantity:      $qty,
                    referenceType: MaterialPurchaseOrder::class,
                    referenceId:   $po->id,
                    notes:         "PO receipt: {$po->po_number}",
                    createdBy:     $userId,
                    unitCost:      (float) ($item->unit_cost ?? 0),
                );
            }

            // Refresh items and determine new PO status
            $po->refresh();
            $allReceived = $po->items->every(fn($i) => $i->isFullyReceived());
            $anyReceived = $po->items->some(fn($i) => $i->quantity_received > 0);

            $po->update([
                'status' => $allReceived ? 'received' : ($anyReceived ? 'partially_received' : $po->status),
            ]);

            activity('purchase_orders')
                ->causedBy(auth()->user())
                ->performedOn($po)
                ->log("PO {$po->po_number} " . ($allReceived ? 'fully received' : 'partially received'));

            // Post double-entry ledger: Debit Raw Material Inventory (1050), Credit Accounts Payable (2010)
            if ($this->accountingService) {
                try {
                    $totalReceivedVal = 0.0;
                    foreach ($receivedItems as $received) {
                        $item = $po->items()->find($received['item_id']);
                        if ($item) {
                            $totalReceivedVal += ((float)$received['quantity_received'] * (float)($item->unit_cost ?? 0));
                        }
                    }
                    if ($totalReceivedVal > 0) {
                        $invAccId = $this->accountingService->getAccountIdByCode('1050');
                        $apAccId = $this->accountingService->getAccountIdByCode('2010');
                        $this->accountingService->postEntry(
                            entryDate: now()->toDateString(),
                            lines: [
                                ['account_id' => $invAccId, 'debit' => $totalReceivedVal, 'credit' => 0.0, 'memo' => "Raw materials received for PO #{$po->po_number}"],
                                ['account_id' => $apAccId, 'debit' => 0.0, 'credit' => $totalReceivedVal, 'memo' => "AP created for PO #{$po->po_number}"],
                            ],
                            referenceType: MaterialPurchaseOrder::class,
                            referenceId: $po->id,
                            notes: "PO Receipt Posted",
                            createdBy: $userId
                        );
                    }
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning("Ledger posting error for PO #{$po->id}: {$e->getMessage()}");
                }
            }
        });
    }

    /**
     * Get current stock for a material across all locations.
     */
    public function getStockByLocation(int $materialId): \Illuminate\Database\Eloquent\Collection
    {
        return MaterialStock::with('location')
            ->where('material_id', $materialId)
            ->get();
    }

    /**
     * Get total stock of a material across all locations.
     */
    public function getTotalStock(int $materialId): float
    {
        return (float) MaterialStock::where('material_id', $materialId)->sum('quantity');
    }

    /**
     * Get all materials with stock at or below their reorder level.
     */
    public function getLowStockMaterials(int $limit = 20): \Illuminate\Support\Collection
    {
        return Material::active()
            ->with(['stocks', 'category'])
            ->get()
            ->filter(fn(Material $m) => $m->isLowStock())
            ->take($limit)
            ->values();
    }
}
