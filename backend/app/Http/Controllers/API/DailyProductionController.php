<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\DailyProductionEntry;
use App\Services\DailyProductionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DailyProductionController extends Controller
{
    public function __construct(
        private DailyProductionService $dailyProductionService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $entries = DailyProductionEntry::with(['worker', 'product', 'items.variant'])
            ->when($request->worker_id, fn($q) => $q->where('worker_id', $request->worker_id))
            ->when($request->product_id, fn($q) => $q->where('product_id', $request->product_id))
            ->when($request->date_from, fn($q) => $q->whereDate('entry_date', '>=', $request->date_from))
            ->when($request->date_to, fn($q) => $q->whereDate('entry_date', '<=', $request->date_to))
            ->orderBy('entry_date', 'desc')
            ->orderBy('id', 'desc')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data'    => $entries->items(),
            'meta'    => [
                'current_page' => $entries->currentPage(),
                'last_page'    => $entries->lastPage(),
                'total'        => $entries->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'entry_date'                  => ['required', 'date'],
            'worker_id'                   => ['required', 'exists:workers,id'],
            'product_id'                  => ['required', 'exists:products,id'],
            'items'                       => ['required', 'array', 'min:1'],
            'items.*.product_variant_id'  => ['required', 'exists:product_variants,id'],
            'items.*.quantity'            => ['required', 'integer', 'min:1'],
            'unit_rate'                   => ['nullable', 'numeric', 'min:0'],
            'cash_advance_paid'           => ['nullable', 'numeric', 'min:0'],
            'notes'                       => ['nullable', 'string'],
        ]);

        $entry = $this->dailyProductionService->recordDailyEntry($data);

        return response()->json([
            'success' => true,
            'message' => 'Daily production entry recorded successfully.',
            'data'    => $entry,
        ], 201);
    }

    public function show(DailyProductionEntry $entry): JsonResponse
    {
        $entry->load(['worker', 'product', 'items.variant']);

        return response()->json([
            'success' => true,
            'data'    => $entry,
        ]);
    }

    public function productHistory(Request $request, \App\Models\Product $product): JsonResponse
    {
        $dateFrom = $request->query('date_from');
        $dateTo   = $request->query('date_to');
        $preset   = $request->query('preset');

        if ($preset === 'this_week') {
            $dateFrom = now()->startOfWeek()->toDateString();
            $dateTo   = now()->endOfWeek()->toDateString();
        } elseif ($preset === 'this_month') {
            $dateFrom = now()->startOfMonth()->toDateString();
            $dateTo   = now()->endOfMonth()->toDateString();
        }

        $query = DailyProductionEntry::with(['worker', 'items.variant'])
            ->where('product_id', $product->id)
            ->when($dateFrom, fn($q) => $q->whereDate('entry_date', '>=', $dateFrom))
            ->when($dateTo, fn($q) => $q->whereDate('entry_date', '<=', $dateTo))
            ->orderBy('entry_date', 'desc')
            ->orderBy('id', 'desc');

        $entries = $query->get();

        $totalUnitsProduced = 0;
        $totalLaborCost     = 0.0;

        $batchLogs = $entries->map(function ($entry) use (&$totalUnitsProduced, &$totalLaborCost) {
            $entryUnits = $entry->items->sum('quantity');
            $entryLaborCost = (float) $entry->total_bill;

            $totalUnitsProduced += $entryUnits;
            $totalLaborCost     += $entryLaborCost;

            $unitBatchCost = $entryUnits > 0 ? $entryLaborCost / $entryUnits : 0.0;

            return [
                'id'            => $entry->id,
                'entry_date'    => $entry->entry_date->toDateString(),
                'worker_id'     => $entry->worker_id,
                'worker_name'   => $entry->worker?->name ?? "Worker #{$entry->worker_id}",
                'salary_type'   => $entry->worker?->salary_type ?? 'piece_rate',
                'total_units'   => $entryUnits,
                'total_bill'    => round($entryLaborCost, 2),
                'unit_cost'     => round($unitBatchCost, 2),
                'items'         => $entry->items->map(fn($item) => [
                    'id'       => $item->id,
                    'variant'  => $item->variant ? [
                        'id'    => $item->variant->id,
                        'size'  => $item->variant->size,
                        'color' => $item->variant->color,
                    ] : null,
                    'quantity' => $item->quantity,
                ]),
                'created_by'    => $entry->created_by,
            ];
        });

        $avgLaborCostPerUnit = $totalUnitsProduced > 0 ? $totalLaborCost / $totalUnitsProduced : 0.0;

        return response()->json([
            'success' => true,
            'data'    => [
                'product' => [
                    'id'         => $product->id,
                    'name'       => $product->name,
                    'status'     => $product->status,
                    'sku_prefix' => $product->sku_prefix,
                ],
                'date_from'               => $dateFrom,
                'date_to'                 => $dateTo,
                'total_units_produced'    => $totalUnitsProduced,
                'total_labor_cost'        => round($totalLaborCost, 2),
                'average_unit_labor_cost' => round($avgLaborCostPerUnit, 2),
                'batches'                 => $batchLogs,
            ],
        ]);
    }
}
