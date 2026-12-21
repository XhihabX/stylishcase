<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminOrderController extends Controller
{
    public function __construct(private OrderService $orderService) {}

    public function index(Request $request): JsonResponse
    {
        $baseQuery = Order::with([
                'customer',
                'payments',
                'items.variant' => fn($q) => $q->withTrashed()->select('id', 'product_id', 'size', 'color', 'attributes', 'image_url'),
                'items.variant.product' => fn($q) => $q->withTrashed()->select('id', 'name'),
                'items.variant.product.images:id,product_id,url,is_primary',
                'shipment',
            ])
            ->when($request->channel, fn($q) => $q->where('channel', $request->channel))
            ->when($request->search, function ($q) use ($request) {
                $search = trim((string) $request->search);
                $digits = preg_replace('/\D+/', '', $search);
                $phoneSuffix = (strlen($digits) >= 8) ? substr($digits, -10) : null;

                $q->where(function ($sq) use ($search, $phoneSuffix) {
                    $sq->where('order_number', 'like', "%{$search}%")
                       ->orWhere('guest_name', 'like', "%{$search}%")
                       ->orWhere('guest_email', 'like', "%{$search}%")
                       ->orWhere('guest_phone', 'like', "%{$search}%")
                       ->orWhereHas('customer', fn($cq) =>
                           $cq->where('name', 'like', "%{$search}%")
                              ->orWhere('email', 'like', "%{$search}%")
                              ->orWhere('phone', 'like', "%{$search}%")
                       );

                    if ($phoneSuffix && $phoneSuffix !== $search) {
                        $sq->orWhere('guest_phone', 'like', "%{$phoneSuffix}%")
                           ->orWhereHas('customer', fn($cq) => $cq->where('phone', 'like', "%{$phoneSuffix}%"));
                    }
                });
            });

        $query = (clone $baseQuery)->when($request->status, function ($q, $st) {
            if ($st === 'active') {
                return $q->whereIn('status', ['pending', 'on_hold', 'confirmed', 'processing', 'packed', 'shipped']);
            } elseif ($st === 'processing') {
                return $q->whereIn('status', ['processing', 'confirmed', 'packed']);
            } elseif ($st === 'delivered') {
                return $q->whereIn('status', ['delivered', 'completed']);
            } elseif ($st === 'cancelled') {
                return $q->whereIn('status', ['cancelled', 'returned', 'refunded']);
            } elseif ($st === 'all') {
                return $q;
            }
            return $q->where('status', $st);
        });

        $perPage = min(100, max(1, (int) $request->input('per_page', 20)));
        $orders = (clone $query)->orderBy('created_at', 'desc')->paginate($perPage);

        // Status counts computed from baseQuery (ignoring status filter) so every tab badge stays accurate
        $rawStatusCounts = (clone $baseQuery)
            ->select('status', \Illuminate\Support\Facades\DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $totalRevenue = (float) (clone $query)->whereNotIn('status', ['cancelled', 'returned', 'refunded'])->sum('grand_total');

        $pendingCnt    = $rawStatusCounts['pending'] ?? 0;
        $processingCnt = ($rawStatusCounts['processing'] ?? 0) + ($rawStatusCounts['confirmed'] ?? 0) + ($rawStatusCounts['packed'] ?? 0);
        $onHoldCnt     = $rawStatusCounts['on_hold'] ?? 0;
        $shippedCnt    = $rawStatusCounts['shipped'] ?? 0;
        $deliveredCnt  = ($rawStatusCounts['delivered'] ?? 0) + ($rawStatusCounts['completed'] ?? 0);
        $cancelledCnt  = ($rawStatusCounts['cancelled'] ?? 0) + ($rawStatusCounts['returned'] ?? 0) + ($rawStatusCounts['refunded'] ?? 0);

        $statusCounts = [
            'all'           => array_sum($rawStatusCounts),
            'active'        => $pendingCnt + $processingCnt + $onHoldCnt + $shippedCnt,
            'pending'       => $pendingCnt,
            'processing'    => $processingCnt,
            'on_hold'       => $onHoldCnt,
            'shipped'       => $shippedCnt,
            'delivered'     => $deliveredCnt,
            'cancelled'     => $cancelledCnt,
            'total_revenue' => $totalRevenue,
        ];

        $customerIds = [];
        $phones = [];
        $emails = [];
        foreach ($orders->items() as $order) {
            if ($order->customer_id) $customerIds[] = $order->customer_id;
            $phone = $order->guest_phone ?? $order->customer?->phone;
            if ($phone) $phones[] = $phone;
            $email = $order->guest_email ?? $order->customer?->email;
            if ($email) $emails[] = $email;
        }

        $customerCounts = !empty($customerIds) ? Order::whereIn('customer_id', $customerIds)->select('customer_id', \Illuminate\Support\Facades\DB::raw('count(*) as count'))->groupBy('customer_id')->pluck('count', 'customer_id')->toArray() : [];
        $phoneCounts = !empty($phones) ? Order::whereIn('guest_phone', $phones)->select('guest_phone', \Illuminate\Support\Facades\DB::raw('count(*) as count'))->groupBy('guest_phone')->pluck('count', 'guest_phone')->toArray() : [];
        $emailCounts = !empty($emails) ? Order::whereIn('guest_email', $emails)->select('guest_email', \Illuminate\Support\Facades\DB::raw('count(*) as count'))->groupBy('guest_email')->pluck('count', 'guest_email')->toArray() : [];

        $orderItems = collect($orders->items())->map(function ($order) use ($customerCounts, $phoneCounts, $emailCounts) {
            $phone = $order->guest_phone ?? $order->customer?->phone;
            $email = $order->guest_email ?? $order->customer?->email;
            
            $c1 = $order->customer_id ? ($customerCounts[$order->customer_id] ?? 0) : 0;
            $c2 = $phone ? ($phoneCounts[$phone] ?? 0) : 0;
            $c3 = $email ? ($emailCounts[$email] ?? 0) : 0;
            
            $count = max(1, $c1, $c2, $c3);

            $orderArray = $order->toArray();
            $orderArray['customer_order_count'] = $count;
            return $orderArray;
        });

        return response()->json([
            'success' => true,
            'data'    => $orderItems,
            'meta'    => [
                'current_page' => $orders->currentPage(),
                'last_page'    => $orders->lastPage(),
                'total'        => $orders->total(),
                'summary'      => $statusCounts,
            ]
        ]);
    }

    public function show(Order $order): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => $order->load([
                'customer',
                'items.variant' => fn($q) => $q->withTrashed(),
                'items.variant.product' => fn($q) => $q->withTrashed(),
                'items.variant.product.images',
                'statusHistory.changer',
                'payments',
                'location',
                'shipment',
            ])
        ]);
    }

    public function update(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'guest_name'       => ['nullable', 'string', 'max:255'],
            'guest_phone'      => ['nullable', 'string', 'max:50'],
            'guest_email'      => ['nullable', 'email', 'max:255'],
            'shipping_address' => ['nullable', 'array'],
            'shipping_fee'     => ['nullable', 'numeric', 'min:0'],
            'discount_total'   => ['nullable', 'numeric', 'min:0'],
            'notes'            => ['nullable', 'string'],
            'admin_notes'      => ['nullable', 'string'],
            'items'            => ['nullable', 'array'],
            'items.*.id'       => ['nullable', 'integer'],
            'items.*.product_variant_id' => ['nullable', 'integer'],
            'items.*.quantity' => ['required_with:items', 'integer', 'min:1'],
            'items.*.unit_price' => ['nullable', 'numeric', 'min:0'],
        ]);

        try {
            $updated = $this->orderService->updateOrderDetails($order, $data, auth()->id());
            return response()->json([
                'success' => true,
                'message' => 'Order details updated successfully.',
                'data'    => $updated,
            ]);
        } catch (\Throwable $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending,processing,on_hold,shipped,delivered,cancelled,confirmed'],
            'note'   => ['nullable', 'string', 'max:500'],
        ]);

        try {
            $updated = $this->orderService->updateStatus(
                order:     $order,
                newStatus: $data['status'],
                userId:    auth()->id(),
                note:      $data['note'] ?? null
            );

            return response()->json([
                'success' => true,
                'message' => "Order status updated to {$data['status']}",
                'data'    => $updated
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function updateAdminNotes(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $order->update(['admin_notes' => $data['admin_notes'] ?? null]);

        return response()->json([
            'success' => true,
            'message' => 'Admin note updated successfully.',
            'data'    => $order->fresh(['customer', 'items', 'payments', 'shipment'])
        ]);
    }

    public function markPaid(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'method'         => ['required', 'string'],
            'transaction_id' => ['required', 'string'],
        ]);

        try {
            $this->orderService->markAsPaid(
                order:             $order,
                method:            $data['method'],
                transactionId:     $data['transaction_id'],
                userId:            auth()->id(),
                failIfAlreadyPaid: true
            );

            return response()->json([
                'success' => true,
                'message' => "Order marked as paid.",
                'data'    => $order->refresh()->load('payments')
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        }
    }

    public function destroy(Order $order): JsonResponse
    {
        if (
            in_array($order->status, ['delivered', 'completed'], true) ||
            $order->payment_status === 'paid'
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Delivered, completed, or paid orders cannot be deleted to preserve financial audit trails.',
            ], 422);
        }

        try {
            \Illuminate\Support\Facades\DB::transaction(function () use ($order) {
                // If order was in an active pre-delivery status where stock was deducted, cancel & restore stock first
                $activeStatuses = ['confirmed', 'processing', 'packed', 'shipped'];
                if (in_array($order->status, $activeStatuses, true)) {
                    $this->orderService->updateStatus($order, 'cancelled', auth()->id(), 'Order moved to recycle bin by admin');
                }

                // Soft-delete only the parent Order so items, history & shipment remain intact for Recycle Bin recovery
                $order->delete();
            });

            return response()->json([
                'success' => true,
                'message' => 'Order moved to recycle bin successfully.'
            ]);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Order delete failed: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => config('app.debug') ? ('Failed to delete order: ' . $e->getMessage()) : 'Failed to delete order. Please try again.',
            ], 500);
        }
    }

    public function checkCourierHistory(Request $request, \App\Services\BdCourierApiClient $bdCourier): JsonResponse
    {
        $phone = $request->phone;
        
        if (!$phone && $request->order_id) {
            $order = Order::with('customer')->find($request->order_id);
            if ($order) {
                $phone = $order->shipping_address['phone'] 
                    ?? $order->guest_phone 
                    ?? $order->customer?->phone;
            }
        }

        if (!$phone) {
            return response()->json([
                'success' => false,
                'message' => 'Phone number or valid order_id is required.',
            ], 422);
        }

        $result = $bdCourier->checkCourierHistory($phone);
        return response()->json($result);
    }
}
