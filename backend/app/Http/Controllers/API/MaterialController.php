<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\AdjustStockRequest;
use App\Http\Requests\CreateMaterialRequest;
use App\Http\Requests\UpdateMaterialRequest;
use App\Http\Resources\MaterialResource;
use App\Models\Material;
use App\Models\MaterialStockMovement;
use App\Services\MaterialStockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MaterialController extends Controller
{
    public function __construct(private MaterialStockService $stockService) {}

    /**
     * GET /api/v1/materials
     */
    public function index(Request $request): JsonResponse
    {
        $materials = Material::with(['category', 'stocks.location'])
            ->when($request->search, fn($q) =>
                $q->where('name', 'like', "%{$request->search}%")
                  ->orWhere('sku',  'like', "%{$request->search}%")
            )
            ->when($request->category_id, fn($q) => $q->where('category_id', $request->category_id))
            ->when($request->low_stock == '1', fn($q) => $q->lowStock())
            ->when($request->status === 'inactive', fn($q) => $q->where('is_active', false))
            ->when(!$request->has('status') || $request->status === 'active', fn($q) => $q->active())
            ->orderBy($request->sort ?? 'name', $request->direction ?? 'asc')
            ->paginate($request->per_page ?? 30);

        return response()->json([
            'success' => true,
            'data'    => MaterialResource::collection($materials),
            'meta'    => [
                'current_page' => $materials->currentPage(),
                'last_page'    => $materials->lastPage(),
                'per_page'     => $materials->perPage(),
                'total'        => $materials->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/materials
     */
    public function store(CreateMaterialRequest $request): JsonResponse
    {
        $data = $request->validated();
        if (empty($data['sku'])) {
            $data['sku'] = 'MAT-' . strtoupper(substr(uniqid(), -6));
        }

        $material = Material::create($data);

        activity('materials')
            ->causedBy(auth()->user())
            ->performedOn($material)
            ->log('Material created');

        return response()->json([
            'success' => true,
            'message' => 'Material created.',
            'data'    => new MaterialResource($material->load('category', 'stocks')),
        ], 201);
    }

    /**
     * GET /api/v1/materials/{material}
     */
    public function show(Material $material): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => new MaterialResource(
                $material->load('category', 'stocks.location')
            ),
        ]);
    }

    /**
     * PUT /api/v1/materials/{material}
     */
    public function update(UpdateMaterialRequest $request, Material $material): JsonResponse
    {
        $material->update($request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Material updated.',
            'data'    => new MaterialResource($material->fresh()->load('category', 'stocks')),
        ]);
    }

    /**
     * DELETE /api/v1/materials/{material}  (soft delete)
     */
    public function destroy(Material $material): JsonResponse
    {
        // Block deletion if material has any stock
        $totalStock = $this->stockService->getTotalStock($material->id);
        if ($totalStock > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete material with existing stock ({$totalStock} {$material->unit_of_measure}). Adjust stock to zero first.",
            ], 409);
        }

        $material->delete();

        return response()->json([
            'success' => true,
            'message' => 'Material deleted.',
            'data'    => null,
        ]);
    }

    /**
     * GET /api/v1/materials/{material}/stock
     * Returns per-location stock breakdown.
     */
    public function stock(Material $material): JsonResponse
    {
        $stocks = $this->stockService->getStockByLocation($material->id);

        return response()->json([
            'success' => true,
            'data'    => [
                'material_id'   => $material->id,
                'material_name' => $material->name,
                'unit'          => $material->unit_of_measure,
                'total_stock'   => $stocks->sum('quantity'),
                'is_low_stock'  => $material->isLowStock(),
                'reorder_level' => $material->reorder_level,
                'locations'     => $stocks->map(fn($s) => [
                    'location_id'   => $s->location_id,
                    'location_name' => $s->location?->name,
                    'quantity'      => $s->quantity,
                ]),
            ],
        ]);
    }

    /**
     * GET /api/v1/materials/{material}/movements
     * Full stock movement history.
     */
    public function movements(Material $material, Request $request): JsonResponse
    {
        $movements = MaterialStockMovement::with(['location', 'creator'])
            ->where('material_id', $material->id)
            ->when($request->location_id, fn($q) => $q->where('location_id', $request->location_id))
            ->when($request->type, fn($q) => $q->where('type', $request->type))
            ->when($request->from, fn($q) => $q->whereDate('created_at', '>=', $request->from))
            ->when($request->to, fn($q) => $q->whereDate('created_at', '<=', $request->to))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 30);

        return response()->json([
            'success' => true,
            'data'    => $movements->items(),
            'meta'    => [
                'current_page' => $movements->currentPage(),
                'last_page'    => $movements->lastPage(),
                'total'        => $movements->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/materials/{material}/adjust-stock
     * Manual stock adjustment — MUST go through MaterialStockService.
     */
    public function adjustStock(AdjustStockRequest $request, Material $material): JsonResponse
    {
        try {
            $movement = $this->stockService->adjustStock(
                materialId:  $material->id,
                locationId:  $request->location_id,
                adjustment:  $request->adjustment,
                reason:      $request->reason,
                userId:      auth()->id(),
            );

            return response()->json([
                'success'     => true,
                'message'     => 'Stock adjusted successfully.',
                'data'        => [
                    'movement'    => $movement,
                    'total_stock' => $this->stockService->getTotalStock($material->id),
                ],
            ]);
        } catch (\RuntimeException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
