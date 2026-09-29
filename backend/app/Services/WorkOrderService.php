<?php

namespace App\Services;

use App\Models\Material;
use App\Models\WorkOrder;
use App\Models\WorkOrderItem;
use App\Models\WorkOrderMaterialConsumption;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use RuntimeException;

/**
 * WorkOrderService
 * ─────────────────────────────────────────────────────────────────────────────
 * Manages work order lifecycle. Critically:
 *   - On completion, records material consumption and fires
 *     MaterialStockService::recordMovement() with type 'consumption_out'
 *     for each material used. Stock is NEVER decremented directly.
 * ─────────────────────────────────────────────────────────────────────────────
 */
class WorkOrderService
{
    public function __construct(
        private MaterialStockService $stockService,
        private ProductStockService  $productStockService,
        private ?AccountingService   $accountingService = null
    ) {}

    /**
     * Start a work order: draft → in_progress
     */
    public function start(WorkOrder $wo, int $userId): void
    {
        if (! $wo->canStart()) {
            throw new RuntimeException("WO {$wo->wo_number} cannot be started in status: {$wo->status}");
        }

        $wo->update([
            'status'     => 'in_progress',
            'started_at' => now(),
        ]);

        activity('work_orders')
            ->causedBy(User::find($userId))
            ->performedOn($wo)
            ->log("Work Order {$wo->wo_number} started");
    }

    /**
     * Pause a work order: in_progress → paused
     */
    public function pause(WorkOrder $wo, int $userId): void
    {
        if (! $wo->canPause()) {
            throw new RuntimeException("WO {$wo->wo_number} cannot be paused in status: {$wo->status}");
        }

        $wo->update(['status' => 'paused']);
    }

    /**
     * Resume a work order: paused → in_progress
     */
    public function resume(WorkOrder $wo, int $userId): void
    {
        if (! $wo->canResume()) {
            throw new RuntimeException("WO {$wo->wo_number} cannot be resumed in status: {$wo->status}");
        }

        $wo->update(['status' => 'in_progress']);
    }

    /**
     * Complete a work order.
     *
     * @param  array  $completedItems   [['item_id' => int, 'quantity_completed' => float], ...]
     * @param  array  $materialsUsed    [['material_id' => int, 'quantity' => float], ...]
     *
     * Each material in $materialsUsed gets a 'consumption_out' stock movement.
     */
    public function complete(
        WorkOrder $wo,
        array     $completedItems,
        array     $materialsUsed,
        int       $userId
    ): void {
        if (! $wo->canComplete()) {
            throw new RuntimeException("WO {$wo->wo_number} cannot be completed in status: {$wo->status}");
        }

        DB::transaction(function () use ($wo, $completedItems, $materialsUsed, $userId) {
            // 1. Calculate Total Material Cost using weighted average cost
            $totalMaterialCost = 0.0;
            foreach ($materialsUsed as $used) {
                $qty = (float)($used['quantity'] ?? 0);
                if ($qty <= 0) continue;
                $mat = \App\Models\Material::find($used['material_id']);
                if ($mat) {
                    $stockObj = \App\Models\MaterialStock::where('material_id', $mat->id)
                        ->where('location_id', $wo->location_id)
                        ->first();
                    $unitCost = ($stockObj && $stockObj->average_cost > 0) 
                        ? (float)$stockObj->average_cost 
                        : (float)($mat->standard_cost ?? 0.0);
                    $totalMaterialCost += ($qty * $unitCost);
                }
            }

            // 2. Calculate Total Labor Cost
            $totalLaborCost = (float) $wo->workerAssignments()->get()->sum(function ($assign) {
                return $assign->total_pay ?? (($assign->piece_rate ?? 0) * ($assign->completed_quantity ?? 0));
            });

            $totalBatchCost = $totalMaterialCost + $totalLaborCost;

            // Calculate total new units produced in this batch
            $totalUnitsProduced = 0;
            foreach ($completedItems as $ci) {
                $item = $wo->items()->findOrFail($ci['item_id']);
                $qtyToComplete = min($item->quantity_planned, $ci['quantity_completed']);
                $totalUnitsProduced += max(0, $qtyToComplete - $item->quantity_completed);
            }

            $unitBatchCost = $totalUnitsProduced > 0 ? ($totalBatchCost / $totalUnitsProduced) : 0.0;

            // 3. Update completed quantities on items and record finished goods stock + weighted average cost
            foreach ($completedItems as $ci) {
                $item = $wo->items()->findOrFail($ci['item_id']);
                
                $qtyToComplete = min($item->quantity_planned, $ci['quantity_completed']);
                $newQty = $qtyToComplete - $item->quantity_completed;
                
                $item->update([
                    'quantity_completed' => $qtyToComplete,
                ]);

                if ($item->product_variant_id && $newQty > 0) {
                    $this->productStockService->recordMovement(
                        variantId:     $item->product_variant_id,
                        locationId:    $wo->location_id,
                        type:          'production_in',
                        quantity:      $newQty,
                        referenceType: WorkOrder::class,
                        referenceId:   $wo->id,
                        notes:         "Produced from WO {$wo->wo_number}",
                        createdBy:     $userId
                    );

                    // Recalculate ProductStock.average_cost inside the same transaction
                    $stock = \App\Models\ProductStock::where('product_variant_id', $item->product_variant_id)
                        ->where('location_id', $wo->location_id)
                        ->lockForUpdate()
                        ->first();

                    if ($stock) {
                        $oldQty = max(0, $stock->quantity - $newQty);
                        $oldAvg = (float) $stock->average_cost;
                        $newAvg = (($oldQty * $oldAvg) + ($newQty * $unitBatchCost)) / max(1, $stock->quantity);
                        $stock->update(['average_cost' => round($newAvg, 2)]);
                    }
                }
            }

            // 4. Record material consumption
            foreach ($materialsUsed as $used) {
                if (($used['quantity'] ?? 0) <= 0) continue;

                WorkOrderMaterialConsumption::create([
                    'work_order_id'     => $wo->id,
                    'material_id'       => $used['material_id'],
                    'quantity_consumed' => $used['quantity'],
                    'created_by'        => $userId,
                ]);

                $this->stockService->recordMovement(
                    materialId:    $used['material_id'],
                    locationId:    $wo->location_id,
                    type:          'consumption_out',
                    quantity:      $used['quantity'],
                    referenceType: WorkOrder::class,
                    referenceId:   $wo->id,
                    notes:         "Consumed by WO {$wo->wo_number}",
                    createdBy:     $userId,
                );
            }

            // 5. Mark work order as completed
            $wo->update([
                'status'       => 'completed',
                'completed_at' => now(),
            ]);

            activity('work_orders')
                ->causedBy(\App\Models\User::find($userId))
                ->performedOn($wo)
                ->log("Work Order {$wo->wo_number} completed");

            // Post double-entry ledger for production completion
            if ($this->accountingService && $totalBatchCost > 0) {
                try {
                    $fgInvAccId = $this->accountingService->getAccountIdByCode('1060');
                    $rawInvAccId = $this->accountingService->getAccountIdByCode('1050');
                    $lines = [
                        ['account_id' => $fgInvAccId, 'debit' => $totalBatchCost, 'credit' => 0.0, 'memo' => "Finished goods yield for WO #{$wo->wo_number}"],
                    ];
                    if ($totalMaterialCost > 0) {
                        $lines[] = ['account_id' => $rawInvAccId, 'debit' => 0.0, 'credit' => $totalMaterialCost, 'memo' => "Raw material consumption for WO #{$wo->wo_number}"];
                    }
                    if ($totalLaborCost > 0) {
                        $laborAccId = $this->accountingService->getAccountIdByCode('5030');
                        $lines[] = ['account_id' => $laborAccId, 'debit' => 0.0, 'credit' => $totalLaborCost, 'memo' => "Worker labor cost for WO #{$wo->wo_number}"];
                    }
                    $this->accountingService->postEntry(
                        entryDate: now()->toDateString(),
                        lines: $lines,
                        referenceType: WorkOrder::class,
                        referenceId: $wo->id,
                        notes: "Work Order Completed Ledger Posting",
                        createdBy: $userId
                    );
                } catch (\Throwable $e) {
                    \Illuminate\Support\Facades\Log::warning("Ledger error for WO #{$wo->id}: {$e->getMessage()}");
                }
            }
        });
    }

    /**
     * Cancel a work order. No stock movements generated.
     */
    public function cancel(WorkOrder $wo, int $userId): void
    {
        if (! $wo->canCancel()) {
            throw new RuntimeException("WO {$wo->wo_number} cannot be cancelled in status: {$wo->status}");
        }

        $wo->update(['status' => 'cancelled']);

        activity('work_orders')
            ->causedBy(\App\Models\User::find($userId))
            ->performedOn($wo)
            ->log("Work Order {$wo->wo_number} cancelled");
    }

    /**
     * Assign a worker to a work order.
     */
    public function assignWorker(WorkOrder $wo, int $workerId): void
    {
        if (! $wo->isActive() && $wo->status !== 'draft') {
            throw new RuntimeException("Cannot assign workers to a {$wo->status} work order");
        }

        $wo->workerAssignments()->updateOrCreate(
            ['worker_id' => $workerId],
            ['assigned_at' => now(), 'unassigned_at' => null]
        );
    }

    /**
     * Remove a worker from a work order.
     */
    public function unassignWorker(WorkOrder $wo, int $workerId): void
    {
        $wo->workerAssignments()
            ->where('worker_id', $workerId)
            ->whereNull('unassigned_at')
            ->update(['unassigned_at' => now()]);
    }

    /**
     * Count active work orders (for dashboard).
     */
    public function getActiveCount(): int
    {
        return WorkOrder::whereIn('status', ['in_progress', 'paused'])->count();
    }

    /**
     * Sum of quantity_planned across all active work orders (units in progress).
     */
    public function getUnitsInProgress(): float
    {
        return (float) WorkOrderItem::whereHas('workOrder', fn($q) =>
            $q->whereIn('status', ['in_progress', 'paused'])
        )->sum('quantity_planned');
    }

    /**
     * Units completed today across all work orders.
     */
    public function getUnitsCompletedToday(): float
    {
        return (float) WorkOrderItem::whereHas('workOrder', fn($q) =>
            $q->whereDate('completed_at', today())
        )->sum('quantity_completed');
    }
}
