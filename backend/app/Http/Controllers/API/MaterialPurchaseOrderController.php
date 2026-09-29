<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Requests\CreatePurchaseOrderRequest;
use App\Http\Requests\ReceivePurchaseOrderRequest;
use App\Http\Resources\PurchaseOrderResource;
use App\Models\MaterialPurchaseOrder;
use App\Models\MaterialPurchaseOrderItem;
use App\Services\MaterialStockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MaterialPurchaseOrderController extends Controller
{
    public function __construct(private MaterialStockService $stockService) {}

    /**
     * GET /api/v1/material-purchase-orders
     */
    public function index(Request $request): JsonResponse
    {
        $pos = MaterialPurchaseOrder::with(['supplier', 'location', 'creator'])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->supplier_id, fn($q) => $q->where('supplier_id', $request->supplier_id))
            ->when($request->search, fn($q) =>
                $q->where('po_number', 'like', "%{$request->search}%")
            )
            ->when($request->from, fn($q) => $q->whereDate('created_at', '>=', $request->from))
            ->when($request->to, fn($q) => $q->whereDate('created_at', '<=', $request->to))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data'    => PurchaseOrderResource::collection($pos),
            'meta'    => [
                'current_page' => $pos->currentPage(),
                'last_page'    => $pos->lastPage(),
                'per_page'     => $pos->perPage(),
                'total'        => $pos->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/material-purchase-orders
     * Creates a PO in 'draft' status — no stock change yet.
     */
    public function store(CreatePurchaseOrderRequest $request): JsonResponse
    {
        $po = DB::transaction(function () use ($request) {
            $po = MaterialPurchaseOrder::create([
                'po_number'   => MaterialPurchaseOrder::generatePoNumber(),
                'supplier_id' => $request->supplier_id,
                'location_id' => $request->location_id,
                'status'      => 'draft',
                'notes'       => $request->notes,
                'expected_at' => $request->expected_at,
                'created_by'  => auth()->id(),
            ]);

            $subtotal = 0;
            foreach ($request->items as $item) {
                $lineTotal = $item['quantity'] * $item['unit_cost'];
                $subtotal += $lineTotal;

                MaterialPurchaseOrderItem::create([
                    'material_purchase_order_id' => $po->id,
                    'material_id'                => $item['material_id'],
                    'quantity_ordered'            => $item['quantity'],
                    'quantity_received'           => 0,
                    'unit_cost'                   => $item['unit_cost'],
                ]);
            }

            $po->update(['subtotal' => $subtotal, 'total' => $subtotal]);

            activity('purchase_orders')
                ->causedBy(auth()->user())
                ->performedOn($po)
                ->log("PO {$po->po_number} created");

            return $po;
        });

        return response()->json([
            'success' => true,
            'message' => "Purchase Order {$po->po_number} created.",
            'data'    => new PurchaseOrderResource($po->load('supplier', 'location', 'creator', 'items.material')),
        ], 201);
    }

    /**
     * GET /api/v1/material-purchase-orders/{po}
     */
    public function show(MaterialPurchaseOrder $po): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => new PurchaseOrderResource(
                $po->load('supplier', 'location', 'creator', 'approver', 'items.material')
            ),
        ]);
    }

    /**
     * POST /api/v1/material-purchase-orders/{po}/approve
     * Moves status: pending_approval → approved
     */
    public function approve(MaterialPurchaseOrder $po): JsonResponse
    {
        if (! $po->canBeApproved()) {
            return response()->json([
                'success' => false,
                'message' => "PO {$po->po_number} cannot be approved in its current status: {$po->status}",
            ], 422);
        }

        $po->update([
            'status'      => 'approved',
            'approved_by' => auth()->id(),
            'ordered_at'  => now(),
        ]);

        activity('purchase_orders')
            ->causedBy(auth()->user())
            ->performedOn($po)
            ->log("PO {$po->po_number} approved");

        return response()->json([
            'success' => true,
            'message' => "PO {$po->po_number} approved.",
            'data'    => new PurchaseOrderResource($po->fresh()->load('supplier', 'location', 'approver')),
        ]);
    }

    /**
     * POST /api/v1/material-purchase-orders/{po}/receive
     * Partial or full receipt — triggers stock-in movements.
     */
    public function receive(ReceivePurchaseOrderRequest $request, MaterialPurchaseOrder $po): JsonResponse
    {
        if (! $po->canReceive()) {
            return response()->json([
                'success' => false,
                'message' => "PO {$po->po_number} cannot be received in its current status: {$po->status}",
            ], 422);
        }

        try {
            $this->stockService->receivePurchaseOrder($po, $request->items, auth()->id());
        } catch (\RuntimeException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        $po->refresh();

        return response()->json([
            'success' => true,
            'message' => "PO {$po->po_number} " . ($po->status === 'received' ? 'fully received.' : 'partially received.'),
            'data'    => new PurchaseOrderResource($po->load('items.material', 'supplier', 'location')),
        ]);
    }

    /**
     * POST /api/v1/material-purchase-orders/{po}/cancel
     */
    public function cancel(MaterialPurchaseOrder $po): JsonResponse
    {
        if (! $po->canBeCancelled()) {
            return response()->json([
                'success' => false,
                'message' => "PO {$po->po_number} cannot be cancelled in its current status: {$po->status}",
            ], 422);
        }

        $po->update(['status' => 'cancelled']);

        activity('purchase_orders')
            ->causedBy(auth()->user())
            ->performedOn($po)
            ->log("PO {$po->po_number} cancelled");

        return response()->json([
            'success' => true,
            'message' => "PO {$po->po_number} cancelled.",
            'data'    => new PurchaseOrderResource($po->fresh()),
        ]);
    }
}
