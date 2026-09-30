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
        $this->ensureAdminNotesColumnExists();

        $query = Order::with(['customer', 'payments', 'items', 'shipment'])
            ->when($request->status, function ($q, $st) {
                if ($st === 'processing') {
                    return $q->whereIn('status', ['processing', 'confirmed', 'packed']);
                } elseif ($st === 'delivered') {
                    return $q->whereIn('status', ['delivered', 'completed']);
                } elseif ($st === 'cancelled') {
                    return $q->whereIn('status', ['cancelled', 'returned', 'refunded']);
                }
                return $q->where('status', $st);
            })
            ->when($request->channel, fn($q) => $q->where('channel', $request->channel))
            ->when($request->search, function ($q) use ($request) {
                $search = $request->search;
                $q->where(function ($sq) use ($search) {
                    $sq->where('order_number', 'like', "%{$search}%")
                       ->orWhere('guest_name', 'like', "%{$search}%")
                       ->orWhere('guest_email', 'like', "%{$search}%")
                       ->orWhere('guest_phone', 'like', "%{$search}%")
                       ->orWhereHas('customer', fn($cq) =>
                           $cq->where('name', 'like', "%{$search}%")
                              ->orWhere('email', 'like', "%{$search}%")
                              ->orWhere('phone', 'like', "%{$search}%")
                       );
                });
            });

        $orders = (clone $query)->orderBy('created_at', 'desc')->paginate($request->per_page ?? 20);

        // 6 Core Order Status Counts dynamically calculated from the filtered view
        $rawStatusCounts = (clone $query)
            ->select('status', \Illuminate\Support\Facades\DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        $totalRevenue = (float) (clone $query)->whereNotIn('status', ['cancelled', 'returned', 'refunded'])->sum('grand_total');

        $statusCounts = [
            'all'           => array_sum($rawStatusCounts),
            'pending'       => $rawStatusCounts['pending'] ?? 0,
            'processing'    => ($rawStatusCounts['processing'] ?? 0) + ($rawStatusCounts['confirmed'] ?? 0) + ($rawStatusCounts['packed'] ?? 0),
            'on_hold'       => $rawStatusCounts['on_hold'] ?? 0,
            'shipped'       => $rawStatusCounts['shipped'] ?? 0,
            'delivered'     => ($rawStatusCounts['delivered'] ?? 0) + ($rawStatusCounts['completed'] ?? 0),
            'cancelled'     => ($rawStatusCounts['cancelled'] ?? 0) + ($rawStatusCounts['returned'] ?? 0) + ($rawStatusCounts['refunded'] ?? 0),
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
        $this->ensureAdminNotesColumnExists();

        return response()->json([
            'success' => true,
            'data'    => $order->load(['customer', 'items.variant.product', 'statusHistory.changer', 'payments', 'location', 'shipment'])
        ]);
    }

    public function update(Request $request, Order $order): JsonResponse
    {
        $this->ensureAdminNotesColumnExists();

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
        $this->ensureAdminNotesColumnExists();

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
        $this->ensureAdminNotesColumnExists();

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
                order:         $order,
                method:        $data['method'],
                transactionId: $data['transaction_id'],
                userId:        auth()->id()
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
        try {
            \Illuminate\Support\Facades\DB::transaction(function () use ($order) {
                // If order was in active status where stock was deducted, restore stock first
                $activeStatuses = ['confirmed', 'processing', 'packed', 'shipped', 'delivered', 'completed'];
                if (in_array($order->status, $activeStatuses)) {
                    $this->orderService->updateStatus($order, 'cancelled', auth()->id(), 'Order deleted by admin');
                }

                $order->items()->delete();
                $order->statusHistory()->delete();
                $order->payments()->delete();
                if ($order->shipment) {
                    $order->shipment()->delete();
                }
                $order->delete();
            });

            return response()->json([
                'success' => true,
                'message' => 'Order deleted successfully.'
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete order: ' . $e->getMessage()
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

    private function ensureAdminNotesColumnExists(): void
    {
        try {
            if (!\Illuminate\Support\Facades\Schema::hasColumn('orders', 'admin_notes')) {
                \Illuminate\Support\Facades\Schema::table('orders', function ($table) {
                    $table->text('admin_notes')->nullable()->after('notes');
                });
            }
            \Illuminate\Support\Facades\DB::statement("ALTER TABLE orders MODIFY COLUMN status VARCHAR(50) NOT NULL DEFAULT 'pending'");
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::info("Admin notes / status schema auto-patch: " . $e->getMessage());
        }
    }
}
