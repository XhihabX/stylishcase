<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\ProductStock;
use App\Models\ProductStockMovement;
use App\Services\ProductStockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductStockController extends Controller
{
    public function __construct(private ProductStockService $stockService) {}

    /**
     * GET /api/v1/product-stock
     */
    public function index(Request $request): JsonResponse
    {
        $stock = ProductStock::with(['variant.product', 'location'])
            ->whereHas('variant')
            ->when($request->location_id, fn($q) => $q->where('location_id', $request->location_id))
            ->when($request->product_variant_id, fn($q) => $q->where('product_variant_id', $request->product_variant_id))
            ->when($request->search, function($q) use ($request) {
                $search = $request->search;
                $q->whereHas('variant', function($vq) use ($search) {
                    $vq->where('sku', 'like', "%{$search}%")
                       ->orWhereHas('product', fn($pq) => $pq->where('name', 'like', "%{$search}%"));
                });
            })
            ->paginate($request->per_page ?? 30);

        return response()->json([
            'success' => true,
            'data'    => $stock->map(fn($s) => [
                'id'                 => $s->id,
                'product_variant_id' => $s->product_variant_id,
                'sku'                => $s->variant?->sku ?? 'N/A',
                'product_name'       => $s->variant?->product?->name ?? 'Unknown Product',
                'variant_details'    => implode(' - ', array_filter([$s->variant?->size, $s->variant?->color])),
                'location'           => ['id' => $s->location?->id ?? 0, 'name' => $s->location?->name ?? 'Main Warehouse'],
                'quantity'           => (float) $s->quantity,
            ]),
            'meta'    => [
                'current_page' => $stock->currentPage(),
                'last_page'    => $stock->lastPage(),
                'total'        => $stock->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/product-stock/adjust
     */
    public function adjust(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_variant_id' => ['required', 'exists:product_variants,id'],
            'location_id'        => ['required', 'exists:locations,id'],
            'new_quantity'       => ['required', 'numeric', 'min:0'],
            'reason'             => ['required', 'string', 'max:255'],
        ]);

        try {
            $this->stockService->adjustStock(
                variantId:   $data['product_variant_id'],
                locationId:  $data['location_id'],
                newQuantity: $data['new_quantity'],
                reason:      $data['reason'],
                userId:      auth()->id()
            );
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => 'Stock adjusted successfully.']);
    }

    /**
     * POST /api/v1/product-stock/bulk-adjust
     * Bulk update stock quantities across multiple variants in a single call (Matrix Grid Input)
     */
    public function bulkAdjust(Request $request): JsonResponse
    {
        $data = $request->validate([
            'location_id'                  => ['required', 'exists:locations,id'],
            'reason'                       => ['required', 'string', 'max:255'],
            'updates'                      => ['required', 'array', 'min:1'],
            'updates.*.product_variant_id' => ['required', 'exists:product_variants,id'],
            'updates.*.new_quantity'       => ['required', 'numeric', 'min:0'],
        ]);

        $updatedCount = 0;
        \Illuminate\Support\Facades\DB::transaction(function () use ($data, &$updatedCount) {
            foreach ($data['updates'] as $update) {
                $this->stockService->adjustStock(
                    variantId:   $update['product_variant_id'],
                    locationId:  $data['location_id'],
                    newQuantity: $update['new_quantity'],
                    reason:      $data['reason'],
                    userId:      auth()->id()
                );
                $updatedCount++;
            }
        });

        return response()->json([
            'success' => true,
            'message' => "Bulk stock matrix update applied successfully for {$updatedCount} variant(s).",
        ]);
    }

    /**
     * POST /api/v1/product-stock/transfer
     */
    public function transfer(Request $request): JsonResponse
    {
        $data = $request->validate([
            'product_variant_id' => ['required', 'exists:product_variants,id'],
            'from_location_id'   => ['required', 'exists:locations,id'],
            'to_location_id'     => ['required', 'exists:locations,id'],
            'quantity'           => ['required', 'numeric', 'min:0.01'],
            'notes'              => ['nullable', 'string', 'max:255'],
        ]);

        try {
            $this->stockService->transfer(
                variantId:      $data['product_variant_id'],
                fromLocationId: $data['from_location_id'],
                toLocationId:   $data['to_location_id'],
                quantity:       $data['quantity'],
                notes:          $data['notes'] ?? 'Stock transfer',
                userId:         auth()->id()
            );
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => 'Stock transferred successfully.']);
    }

    /**
     * GET /api/v1/product-stock/movements
     */
    public function movements(Request $request): JsonResponse
    {
        $movements = ProductStockMovement::with(['variant.product', 'location', 'creator'])
            ->when($request->product_variant_id, fn($q) => $q->where('product_variant_id', $request->product_variant_id))
            ->when($request->location_id, fn($q) => $q->where('location_id', $request->location_id))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 30);

        return response()->json([
            'success' => true,
            'data'    => $movements->map(fn($m) => [
                'id'              => $m->id,
                'sku'             => $m->variant?->sku ?? 'N/A',
                'product_name'    => $m->variant?->product?->name ?? 'Unknown Product',
                'type'            => $m->type,
                'quantity'        => $m->quantity,
                'location'        => $m->location?->name ?? 'Main Warehouse',
                'notes'           => $m->notes,
                'created_by'      => $m->creator?->name,
                'created_at'      => $m->created_at->toISOString(),
            ]),
            'meta'    => [
                'current_page' => $movements->currentPage(),
                'last_page'    => $movements->lastPage(),
                'total'        => $movements->total(),
            ]
        ]);
    }
}
