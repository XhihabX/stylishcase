<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\WorkOrder;
use App\Models\WorkOrderItem;
use App\Services\WorkOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WorkOrderController extends Controller
{
    public function __construct(private WorkOrderService $workOrderService) {}

    /**
     * GET /api/v1/work-orders
     */
    public function index(Request $request): JsonResponse
    {
        $wos = WorkOrder::with(['location', 'creator'])
            ->withCount(['items', 'workerAssignments' => fn($q) => $q->whereNull('unassigned_at')])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->location_id, fn($q) => $q->where('location_id', $request->location_id))
            ->when($request->search, fn($q) => $q->where('wo_number', 'like', "%{$request->search}%"))
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data'    => $wos->map(fn($wo) => [
                'id'                        => $wo->id,
                'wo_number'                 => $wo->wo_number,
                'status'                    => $wo->status,
                'location'                  => $wo->location ? ['id' => $wo->location->id, 'name' => $wo->location->name] : null,
                'items_count'               => $wo->items_count,
                'active_workers_count'      => $wo->worker_assignments_count,
                'created_at'               => $wo->created_at->toISOString(),
                'started_at'               => $wo->started_at?->toISOString(),
                'completed_at'             => $wo->completed_at?->toISOString(),
                'can_start'                => $wo->canStart(),
                'can_complete'             => $wo->canComplete(),
                'can_cancel'               => $wo->canCancel(),
            ]),
            'meta' => [
                'current_page' => $wos->currentPage(),
                'last_page'    => $wos->lastPage(),
                'total'        => $wos->total(),
            ],
        ]);
    }

    /**
     * POST /api/v1/work-orders
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'location_id'              => ['required', 'exists:locations,id'],
            'notes'                    => ['nullable', 'string'],
            'items'                       => ['required', 'array', 'min:1'],
            'items.*.description'         => ['required', 'string', 'max:255'],
            'items.*.product_id'          => ['nullable', 'exists:products,id'],
            'items.*.product_variant_id'  => ['nullable', 'exists:product_variants,id'],
            'items.*.quantity_planned'    => ['required', 'numeric', 'min:0.001'],
        ]);

        $wo = DB::transaction(function () use ($data, $request) {
            $wo = WorkOrder::create([
                'wo_number'   => WorkOrder::generateWoNumber(),
                'location_id' => $data['location_id'],
                'status'      => 'draft',
                'notes'       => $data['notes'] ?? null,
                'created_by'  => auth()->id(),
            ]);

            foreach ($data['items'] as $item) {
                WorkOrderItem::create([
                    'work_order_id'      => $wo->id,
                    'product_id'         => $item['product_id'] ?? null,
                    'product_variant_id' => $item['product_variant_id'] ?? null,
                    'description'        => $item['description'],
                    'quantity_planned'   => $item['quantity_planned'],
                    'quantity_completed' => 0,
                ]);
            }

            activity('work_orders')
                ->causedBy(auth()->user())
                ->performedOn($wo)
                ->log("Work Order {$wo->wo_number} created");

            return $wo;
        });

        return response()->json([
            'success' => true,
            'message' => "Work Order {$wo->wo_number} created.",
            'data'    => $wo->load('items', 'location', 'creator'),
        ], 201);
    }

    /**
     * GET /api/v1/work-orders/{wo}
     */
    public function show(WorkOrder $wo): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $this->formatDetail($wo->load('items.productVariant.product', 'location', 'creator', 'workerAssignments.worker', 'materialConsumptions.material')),
        ]);
    }

    /**
     * POST /api/v1/work-orders/{wo}/start
     */
    public function start(WorkOrder $wo): JsonResponse
    {
        try {
            $this->workOrderService->start($wo, auth()->id());
        } catch (\RuntimeException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json([
            'success' => true,
            'message' => "Work Order {$wo->wo_number} started.",
            'data'    => $this->formatDetail($wo->fresh()->load('items', 'location')),
        ]);
    }

    /**
     * POST /api/v1/work-orders/{wo}/pause
     */
    public function pause(WorkOrder $wo): JsonResponse
    {
        try {
            $this->workOrderService->pause($wo, auth()->id());
        } catch (\RuntimeException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => "WO {$wo->wo_number} paused."]);
    }

    /**
     * POST /api/v1/work-orders/{wo}/resume
     */
    public function resume(WorkOrder $wo): JsonResponse
    {
        try {
            $this->workOrderService->resume($wo, auth()->id());
        } catch (\RuntimeException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => "WO {$wo->wo_number} resumed."]);
    }

    /**
     * POST /api/v1/work-orders/{wo}/complete
     * Body: {
     *   completed_items: [{ item_id, quantity_completed }],
     *   materials_used:  [{ material_id, quantity }]
     * }
     */
    public function complete(Request $request, WorkOrder $wo): JsonResponse
    {
        $data = $request->validate([
            'completed_items'                       => ['required', 'array'],
            'completed_items.*.item_id'             => ['required', 'integer'],
            'completed_items.*.quantity_completed'  => ['required', 'numeric', 'min:0'],
            'materials_used'                        => ['nullable', 'array'],
            'materials_used.*.material_id'          => ['required', 'exists:materials,id'],
            'materials_used.*.quantity'             => ['required', 'numeric', 'min:0.001'],
        ]);

        try {
            $this->workOrderService->complete(
                $wo,
                $data['completed_items'],
                $data['materials_used'] ?? [],
                auth()->id()
            );
        } catch (\RuntimeException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json([
            'success' => true,
            'message' => "Work Order {$wo->wo_number} completed. Stock updated.",
            'data'    => $this->formatDetail($wo->fresh()->load('items', 'materialConsumptions.material')),
        ]);
    }

    /**
     * POST /api/v1/work-orders/{wo}/cancel
     */
    public function cancel(WorkOrder $wo): JsonResponse
    {
        try {
            $this->workOrderService->cancel($wo, auth()->id());
        } catch (\RuntimeException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => "WO {$wo->wo_number} cancelled."]);
    }

    /**
     * POST /api/v1/work-orders/{wo}/assign-worker
     */
    public function assignWorker(Request $request, WorkOrder $wo): JsonResponse
    {
        $data = $request->validate(['worker_id' => ['required', 'exists:workers,id']]);

        try {
            $this->workOrderService->assignWorker($wo, $data['worker_id']);
        } catch (\RuntimeException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }

        return response()->json(['success' => true, 'message' => 'Worker assigned.']);
    }

    /**
     * POST /api/v1/work-orders/{wo}/unassign-worker
     */
    public function unassignWorker(Request $request, WorkOrder $wo): JsonResponse
    {
        $data = $request->validate(['worker_id' => ['required', 'exists:workers,id']]);
        $this->workOrderService->unassignWorker($wo, $data['worker_id']);

        return response()->json(['success' => true, 'message' => 'Worker removed.']);
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    public function destroy(WorkOrder $wo): JsonResponse
    {
        if ($wo->status === 'completed') {
            return response()->json(['success' => false, 'message' => 'Completed work orders cannot be deleted.'], 422);
        }

        try {
            DB::transaction(function () use ($wo) {
                $wo->items()->delete();
                $wo->workerAssignments()->delete();
                $wo->materialConsumptions()->delete();
                $wo->delete();
            });

            return response()->json(['success' => true, 'message' => 'Work order deleted.']);
        } catch (\Throwable $e) {
            return response()->json(['success' => false, 'message' => 'Failed to delete work order: ' . $e->getMessage()], 500);
        }
    }

    private function formatDetail(WorkOrder $wo): array
    {
        return [
            'id'            => $wo->id,
            'wo_number'     => $wo->wo_number,
            'status'        => $wo->status,
            'notes'         => $wo->notes,
            'location'      => $wo->location ? ['id' => $wo->location->id, 'name' => $wo->location->name] : null,
            'creator'       => $wo->creator ? ['id' => $wo->creator->id, 'name' => $wo->creator->name] : null,
            'started_at'    => $wo->started_at?->toISOString(),
            'completed_at'  => $wo->completed_at?->toISOString(),
            'created_at'    => $wo->created_at->toISOString(),
            'can_start'     => $wo->canStart(),
            'can_pause'     => $wo->canPause(),
            'can_resume'    => $wo->canResume(),
            'can_complete'  => $wo->canComplete(),
            'can_cancel'    => $wo->canCancel(),
            'items'         => $wo->items?->map(fn($i) => [
                'id'                  => $i->id,
                'product_id'          => $i->product_id,
                'product_variant_id'  => $i->product_variant_id,
                'product_name'        => $i->productVariant ? $i->productVariant->product->name : null,
                'variant_name'        => $i->productVariant ? implode(' | ', array_filter([$i->productVariant->color, $i->productVariant->size])) : null,
                'description'         => $i->description,
                'quantity_planned'    => $i->quantity_planned,
                'quantity_completed'  => $i->quantity_completed,
                'remaining_quantity'  => $i->remaining_quantity,
                'completion_percent'  => $i->completion_percent,
            ]),
            'assigned_workers' => $wo->workerAssignments?->where('unassigned_at', null)->values()->map(fn($a) => [
                'assignment_id' => $a->id,
                'worker_id'     => $a->worker_id,
                'worker_name'   => $a->worker?->name,
                'assigned_at'   => $a->assigned_at?->toISOString(),
            ]),
            'materials_consumed' => $wo->materialConsumptions?->map(fn($c) => [
                'material_id'       => $c->material_id,
                'material_name'     => $c->material?->name,
                'quantity_consumed' => $c->quantity_consumed,
                'unit'              => $c->material?->unit_of_measure,
            ]),
        ];
    }
}
