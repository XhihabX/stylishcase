<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderReturn;
use App\Services\ReturnService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReturnController extends Controller
{
    public function __construct(private ReturnService $returnService) {}

    public function index(Request $request): JsonResponse
    {
        $returns = OrderReturn::with(['order.customer', 'customer', 'items.orderItem.variant.product', 'approver', 'receiver'])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->when($request->search, function ($q) use ($request) {
                $s = trim((string) $request->search);
                $q->where(function ($sq) use ($s) {
                    $sq->where('reason', 'like', "%{$s}%")
                       ->orWhereHas('order', fn($oq) => $oq->where('order_number', 'like', "%{$s}%")->orWhere('guest_phone', 'like', "%{$s}%"))
                       ->orWhereHas('customer', fn($cq) => $cq->where('name', 'like', "%{$s}%")->orWhere('phone', 'like', "%{$s}%"));
                });
            })
            ->orderByDesc('created_at')
            ->paginate($request->per_page ?? 20);

        return response()->json([
            'success' => true,
            'data'    => $returns->items(),
            'meta'    => [
                'current_page' => $returns->currentPage(),
                'last_page'    => $returns->lastPage(),
                'total'        => $returns->total(),
            ]
        ]);
    }

    public function show(OrderReturn $return): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $return->load(['order.customer', 'customer', 'items.orderItem.variant.product', 'approver', 'receiver'])
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'order_id'                  => ['required', 'exists:orders,id'],
            'reason'                    => ['required', 'string', 'max:1000'],
            'items'                     => ['required', 'array', 'min:1'],
            'items.*.order_item_id'     => ['required', 'exists:order_items,id'],
            'items.*.quantity'          => ['required', 'integer', 'min:1'],
            'items.*.condition'         => ['nullable', 'in:sellable,damaged'],
            'items.*.restock_location_id' => ['nullable', 'exists:locations,id'],
        ]);

        $order = Order::findOrFail($data['order_id']);
        $user = auth()->user();
        $customer = \App\Models\Customer::where('user_id', $user->id)->first();
        $isStaff = $user && ($user->hasRole('super_admin') || $user->can('orders.manage'));

        if (!$isStaff) {
            $ownsByCustomer = $customer && $order->customer_id === $customer->id;
            if (!$ownsByCustomer) {
                return response()->json([
                    'success' => false,
                    'message' => 'Forbidden. You can only request a return for your own orders.',
                ], 403);
            }
        }

        try {
            $return = $this->returnService->request(
                order: $order,
                items: $data['items'],
                reason: $data['reason'],
                customerId: $customer?->id ?? $order->customer_id
            );

            return response()->json([
                'success' => true,
                'message' => 'Return request submitted successfully.',
                'data'    => $return
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function approve(Request $request, OrderReturn $return): JsonResponse
    {
        try {
            $this->returnService->approve($return, auth()->id());

            return response()->json([
                'success' => true,
                'message' => 'Return request approved.'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function reject(Request $request, OrderReturn $return): JsonResponse
    {
        $data = $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        try {
            $this->returnService->reject($return, auth()->id(), $data['reason'] ?? null);

            return response()->json([
                'success' => true,
                'message' => 'Return request rejected.',
                'data'    => $return->fresh(),
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function receive(Request $request, OrderReturn $return): JsonResponse
    {
        $data = $request->validate([
            'items'                     => ['required', 'array', 'min:1'],
            'items.*.id'                => ['required', 'exists:order_return_items,id'],
            'items.*.condition'         => ['required', 'in:sellable,damaged'],
            'items.*.restock_location_id' => ['nullable', 'exists:locations,id'],
        ]);

        try {
            $this->returnService->receive($return, $data['items'], auth()->id());

            return response()->json([
                'success' => true,
                'message' => 'Returned items processed and restocked.'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function refund(Request $request, OrderReturn $return): JsonResponse
    {
        $data = $request->validate([
            'refund_amount' => ['required', 'numeric', 'min:0.01'],
            'refund_method' => ['required', 'string', 'in:cash,bank_transfer,bkash,nagad'],
        ]);

        try {
            $this->returnService->refund($return, $data['refund_amount'], $data['refund_method'], auth()->id());

            return response()->json([
                'success' => true,
                'message' => 'Refund disbursed successfully.'
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }
}
