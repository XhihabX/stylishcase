<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\CreateWastageRequest;
use App\Services\MaterialStockService;
use App\Models\MaterialWastage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MaterialWastageController extends Controller
{
    public function __construct(private MaterialStockService $stockService) {}

    /**
     * GET /api/v1/material-wastage
     */
    public function index(Request $request): JsonResponse
    {
        $records = MaterialWastage::with(['material', 'location', 'recorder'])
            ->when($request->material_id, fn($q) => $q->where('material_id', $request->material_id))
            ->when($request->location_id, fn($q) => $q->where('location_id', $request->location_id))
            ->when($request->from, fn($q) => $q->whereDate('occurred_at', '>=', $request->from))
            ->when($request->to, fn($q) => $q->whereDate('occurred_at', '<=', $request->to))
            ->orderByDesc('occurred_at')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data'    => $records->map(fn($w) => [
                'id'            => $w->id,
                'material'      => $w->material ? ['id' => $w->material->id, 'name' => $w->material->name, 'sku' => $w->material->sku] : ['id' => 0, 'name' => 'Deleted Material', 'sku' => '—'],
                'location'      => $w->location ? ['id' => $w->location->id, 'name' => $w->location->name] : ['id' => 0, 'name' => 'N/A'],
                'quantity'      => $w->quantity,
                'unit'          => $w->material?->unit_of_measure ?? 'units',
                'reason'        => $w->reason,
                'recorded_by'   => $w->recorder ? ['id' => $w->recorder->id, 'name' => $w->recorder->name] : ['id' => 0, 'name' => 'System'],
                'occurred_at'   => $w->occurred_at->toISOString(),
            ]),
            'meta' => [
                'current_page' => $records->currentPage(),
                'last_page'    => $records->lastPage(),
                'total'        => $records->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/material-wastage
     * Records damage/wastage — triggers a 'wastage' stock movement.
     */
    public function store(CreateWastageRequest $request): JsonResponse
    {
        try {
            $wastage = $this->stockService->recordWastage(
                materialId:  $request->material_id,
                locationId:  $request->location_id,
                quantity:    $request->quantity,
                reason:      $request->reason,
                userId:      auth()->id(),
                occurredAt:  $request->occurred_at,
            );

            return response()->json([
                'success' => true,
                'message' => 'Wastage recorded successfully.',
                'data'    => $wastage->load('material', 'location', 'recorder'),
            ], 201);
        } catch (\RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
