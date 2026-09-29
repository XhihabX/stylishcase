<?php

namespace App\Services;

use App\Models\Account;
use App\Models\DailyProductionEntry;
use App\Models\DailyProductionEntryItem;
use App\Models\MaterialStock;
use App\Models\Product;
use App\Models\ProductBom;
use App\Models\ProductionContract;
use App\Models\ProductStock;
use App\Models\ProductVariant;
use App\Models\Worker;
use App\Models\WorkerLedgerEntry;
use App\Models\WorkerProductRate;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use InvalidArgumentException;

class DailyProductionService
{
    public function __construct(
        private ProductStockService $productStockService,
        private MaterialStockService $materialStockService,
        private AccountingService $accountingService
    ) {}

    /**
     * Records a daily production entry inside a single database transaction.
     *
     * @param array $data Contains:
     *   - entry_date (string, Y-m-d)
     *   - worker_id (int)
     *   - product_id (int)
     *   - items (array of ['product_variant_id' => int, 'quantity' => int])
     *   - cash_advance_paid (float, optional, default 0)
     *   - notes (string, optional)
     *   - location_id (int, optional, defaults to first location)
     *   - created_by (string, optional)
     */
    public function recordDailyEntry(array $data): DailyProductionEntry
    {
        $worker = Worker::findOrFail($data['worker_id']);
        $product = Product::findOrFail($data['product_id']);
        $entryDate = $data['entry_date'] ?? now()->toDateString();
        $cashAdvancePaid = max(0, floatval($data['cash_advance_paid'] ?? 0));
        $locationId = $data['location_id'] ?? (\App\Models\Location::first()?->id ?? 1);
        $itemsData = $data['items'] ?? [];

        if (empty($itemsData)) {
            throw new InvalidArgumentException("At least one size item with a positive quantity must be provided.");
        }

        return DB::transaction(function () use ($worker, $product, $entryDate, $cashAdvancePaid, $locationId, $itemsData, $data) {
            // ── 1. Determine Worker Payment Model & Per-Unit Rates ───────────
            $totalLaborBill = 0.0;
            $itemsToCreate = [];
            $totalUnitsLogged = 0;

            // Check if worker has an active production contract for this product
            $activeContract = null;
            if ($worker->salary_type === 'contract' && Schema::hasTable('production_contracts')) {
                $activeContract = ProductionContract::where('worker_id', $worker->id)
                    ->where('product_id', $product->id)
                    ->where('status', 'active')
                    ->first();
            }

            $overrideUnitRate = isset($data['unit_rate']) && floatval($data['unit_rate']) > 0 ? floatval($data['unit_rate']) : null;

            foreach ($itemsData as $item) {
                $variantId = intval($item['product_variant_id']);
                $qty = intval($item['quantity']);

                if ($qty <= 0) continue;

                $totalUnitsLogged += $qty;
                $unitRate = 0.0;

                if ($overrideUnitRate !== null) {
                    $unitRate = $overrideUnitRate;
                } else {
                    $isPieceRateWorker = in_array($worker->salary_type, ['piece_rate', 'per_piece', 'daily']);
                    if ($isPieceRateWorker) {
                        $rateRow = null;
                        if (Schema::hasTable('worker_product_rates')) {
                            $rateRow = WorkerProductRate::where('worker_id', $worker->id)
                                ->where('product_id', $product->id)
                                ->where(function ($q) use ($variantId) {
                                    $q->where('product_variant_id', $variantId)
                                      ->orWhereNull('product_variant_id');
                                })
                                ->orderByRaw('product_variant_id DESC, effective_from DESC')
                                ->first();
                        }

                        $unitRate = $rateRow ? (float) $rateRow->rate_per_unit : 0.0;

                        // Fallback: If no custom product rate set for this worker, fall back to worker's default rate
                        if ($unitRate == 0.0 && (float) $worker->daily_rate > 0) {
                            $unitRate = (float) $worker->daily_rate;
                        }
                    } elseif ($worker->salary_type === 'contract' && $activeContract) {
                        $unitRate = $activeContract->effective_rate;
                    } else {
                        $unitRate = 0.0; // Fixed monthly salary workers log daily units for output tracking only
                    }
                }

                $lineAmount = $unitRate * $qty;
                $totalLaborBill += $lineAmount;

                $itemsToCreate[] = [
                    'product_variant_id' => $variantId,
                    'quantity'           => $qty,
                    'unit_rate_used'     => $unitRate,
                    'line_amount'        => $lineAmount,
                ];
            }

            if ($totalUnitsLogged <= 0) {
                throw new InvalidArgumentException("Total units logged must be greater than zero.");
            }

            // ── 2. Create Master Entry & Line Items ──────────────────────────
            $entry = DailyProductionEntry::create([
                'entry_date'        => $entryDate,
                'worker_id'         => $worker->id,
                'product_id'        => $product->id,
                'cash_advance_paid' => $cashAdvancePaid,
                'total_bill'        => $totalLaborBill,
                'notes'             => $data['notes'] ?? null,
                'created_by'        => $data['created_by'] ?? (auth()->user()?->name ?? 'Admin'),
            ]);

            foreach ($itemsToCreate as $item) {
                $entry->items()->create($item);
            }

            // If active contract exists, increment units completed & auto-close if target reached
            if ($activeContract) {
                $activeContract->increment('units_completed', $totalUnitsLogged);
                if ($activeContract->units_completed >= $activeContract->target_quantity) {
                    $activeContract->update(['status' => 'completed']);
                }
            }

            // ── 3. Inventory Movements & Weighted Average Costing ─────────────
            $totalBatchMaterialCost = 0.0;

            foreach ($itemsToCreate as $item) {
                $variantId = $item['product_variant_id'];
                $qty = $item['quantity'];
                $variant = ProductVariant::find($variantId);

                // A. Restock Finished Goods
                $this->productStockService->recordMovement(
                    $variantId,
                    $locationId,
                    'production_in',
                    $qty,
                    'DailyProductionEntry',
                    $entry->id,
                    "Daily production intake by worker #{$worker->id} ({$worker->name})",
                    auth()->id()
                );

                // B. Raw material inventory is managed independently in Raw Materials section (Decoupled from production logging)
                $lineMaterialCost = 0.0;
                $totalBatchMaterialCost += $lineMaterialCost;

                // C. Recalculate ProductStock.average_cost
                $stockRow = ProductStock::where('product_variant_id', $variantId)
                    ->where('location_id', $locationId)
                    ->lockForUpdate()
                    ->first();

                if ($stockRow) {
                    $oldQty = max(0, $stockRow->quantity - $qty);
                    $oldAvgCost = (float) $stockRow->average_cost;
                    $lineLaborCost = $item['line_amount'];

                    $newTotalQty = $oldQty + $qty;
                    if ($newTotalQty > 0) {
                        $newAvgCost = (($oldQty * $oldAvgCost) + $lineMaterialCost + $lineLaborCost) / $newTotalQty;
                        $stockRow->update(['average_cost' => round($newAvgCost, 2)]);
                    }
                }
            }

            // ── 4. Financial Journal Vouchers (Double-Entry Bookkeeping) ──────
            $finishedGoodsAcc = $this->getOrCreateAccount('1200', 'Finished Goods Inventory', 'asset');
            $rawMaterialAcc   = $this->getOrCreateAccount('1100', 'Raw Material Inventory', 'asset');
            $wagePayableAcc   = $this->getOrCreateAccount('2100', 'Wage Payable', 'liability');
            $cashAcc          = $this->getOrCreateAccount('1000', 'Cash', 'asset');

            // Voucher 1: Production Accrual (Finished Goods Restock = Material Consumed + Labor Accrued)
            $totalProductionCost = $totalBatchMaterialCost + $totalLaborBill;
            if ($totalProductionCost > 0) {
                $journalLines = [];

                // Debit Finished Goods Inventory
                $journalLines[] = [
                    'account_id' => $finishedGoodsAcc->id,
                    'debit'      => $totalProductionCost,
                    'credit'     => 0.0,
                    'memo'       => "Finished goods restock from Daily Entry #{$entry->id}",
                ];

                // Credit Raw Material Inventory (if fabric consumed)
                if ($totalBatchMaterialCost > 0) {
                    $journalLines[] = [
                        'account_id' => $rawMaterialAcc->id,
                        'debit'      => 0.0,
                        'credit'     => $totalBatchMaterialCost,
                        'memo'       => "Raw fabric consumed for Daily Entry #{$entry->id}",
                    ];
                }

                // Credit Wage Payable (if labor accrued)
                if ($totalLaborBill > 0) {
                    $journalLines[] = [
                        'account_id' => $wagePayableAcc->id,
                        'debit'      => 0.0,
                        'credit'     => $totalLaborBill,
                        'memo'       => "Accrued worker labor bill for Daily Entry #{$entry->id}",
                    ];
                }

                $this->accountingService->postEntry(
                    $entryDate,
                    $journalLines,
                    'DailyProductionEntry',
                    $entry->id,
                    "Production accrual for Daily Entry #{$entry->id}",
                    auth()->id()
                );
            }

            // Voucher 2: Cash Advance Paid Settlement (Debit Wage Payable, Credit Cash)
            if ($cashAdvancePaid > 0) {
                $advanceLines = [
                    [
                        'account_id' => $wagePayableAcc->id,
                        'debit'      => $cashAdvancePaid,
                        'credit'     => 0.0,
                        'memo'       => "Cash advance settlement for worker #{$worker->id}",
                    ],
                    [
                        'account_id' => $cashAcc->id,
                        'debit'      => 0.0,
                        'credit'     => $cashAdvancePaid,
                        'memo'       => "Cash advance paid to worker #{$worker->id}",
                    ],
                ];

                $this->accountingService->postEntry(
                    $entryDate,
                    $advanceLines,
                    'DailyProductionEntry',
                    $entry->id,
                    "Cash advance payment for Daily Entry #{$entry->id}",
                    auth()->id()
                );
            }

            // ── 5. Worker Fast-Query Ledger Updates ───────────────────────────
            if (Schema::hasTable('worker_ledger_entries')) {
                $prevBalance = (float) (WorkerLedgerEntry::where('worker_id', $worker->id)
                    ->orderBy('id', 'desc')
                    ->value('running_balance') ?? 0.0);

                // Record Earned Entry
                if ($totalLaborBill > 0) {
                    $prevBalance += $totalLaborBill;
                    WorkerLedgerEntry::create([
                        'worker_id'       => $worker->id,
                        'date'            => $entryDate,
                        'type'            => 'earned',
                        'amount'          => $totalLaborBill,
                        'running_balance' => $prevBalance,
                        'reference_type'  => 'DailyProductionEntry',
                        'reference_id'    => $entry->id,
                    ]);
                }

                // Record Cash Advance Paid Entry
                if ($cashAdvancePaid > 0) {
                    $prevBalance -= $cashAdvancePaid;
                    WorkerLedgerEntry::create([
                        'worker_id'       => $worker->id,
                        'date'            => $entryDate,
                        'type'            => 'advance_paid',
                        'amount'          => $cashAdvancePaid,
                        'running_balance' => $prevBalance,
                        'reference_type'  => 'DailyProductionEntry',
                        'reference_id'    => $entry->id,
                    ]);
                }
            }

            return $entry->load(['worker', 'product', 'items.variant']);
        });
    }

    private function getOrCreateAccount(string $code, string $name, string $type): Account
    {
        return Account::firstOrCreate(
            ['code' => $code],
            ['name' => $name, 'type' => $type, 'is_active' => true]
        );
    }
}
