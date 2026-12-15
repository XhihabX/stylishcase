<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\ProductStock;
use App\Models\Material;
use App\Models\OrderReturn;
use App\Models\Shipment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * Get real-time system alerts & notification drawer list.
     */
    public function index(Request $request): JsonResponse
    {
        $notifications = [];

        // 1. Pending Orders Alert + Latest Order Snapshot for Live Phone Alerts
        $pendingOrdersCount = Order::where('status', 'pending')->count();
        $latestPendingOrder = Order::where('status', 'pending')
            ->with('customer:id,name')
            ->latest('id')
            ->first();

        $latestOrderMeta = $latestPendingOrder ? [
            'id'            => $latestPendingOrder->id,
            'order_number'  => $latestPendingOrder->order_number,
            'customer_name' => $latestPendingOrder->customer?->name ?: ($latestPendingOrder->guest_name ?: 'Online Customer'),
            'grand_total'   => (float) $latestPendingOrder->grand_total,
            'created_at'    => $latestPendingOrder->created_at?->toIso8601String(),
        ] : null;

        if ($pendingOrdersCount > 0) {
            $notifications[] = [
                'id'          => 'pending_orders',
                'type'        => 'order',
                'severity'    => 'info',
                'title'       => 'Pending Customer Orders',
                'description' => $latestOrderMeta
                    ? "{$pendingOrdersCount} pending order(s). Latest: #{$latestOrderMeta['order_number']} ({$latestOrderMeta['customer_name']} · ৳" . number_format($latestOrderMeta['grand_total'], 0) . ")"
                    : "There are {$pendingOrdersCount} new pending order(s) awaiting verification or processing.",
                'count'       => $pendingOrdersCount,
                'link'        => '/adminportal/superadmin/orders?status=pending',
                'created_at'  => $latestOrderMeta['created_at'] ?? now()->toIso8601String(),
            ];
        }

        // 2. Low Catalog Stock Alert
        try {
            $totalLowCount = ProductStock::where('quantity', '<=', 5)->count();
            if ($totalLowCount > 0) {
                $notifications[] = [
                    'id'          => 'low_catalog_stock',
                    'type'        => 'inventory',
                    'severity'    => 'warning',
                    'title'       => 'Low Product Stock',
                    'description' => "{$totalLowCount} variant(s) have critical stock levels (<= 5 items left).",
                    'count'       => $totalLowCount,
                    'link'        => '/adminportal/superadmin/products/stock/',
                    'created_at'  => now()->toIso8601String(),
                ];
            }
        } catch (\Throwable $e) {
            // Table gracefully handled
        }

        // 3. Pending Returns Alert
        try {
            $pendingReturnsCount = OrderReturn::whereIn('status', ['requested', 'pending'])->count();
            if ($pendingReturnsCount > 0) {
                $notifications[] = [
                    'id'          => 'pending_returns',
                    'type'        => 'return',
                    'severity'    => 'urgent',
                    'title'       => 'Pending Return Requests',
                    'description' => "{$pendingReturnsCount} order return request(s) require admin review & approval.",
                    'count'       => $pendingReturnsCount,
                    'link'        => '/adminportal/superadmin/orders/returns/',
                    'created_at'  => now()->toIso8601String(),
                ];
            }
        } catch (\Throwable $e) {
            // Ignore
        }

        // 4. Courier Delivery Issues Alert
        try {
            $failedShipmentsCount = Shipment::whereIn('status', ['failed', 'returned'])->count();
            if (\Illuminate\Support\Facades\Schema::hasTable('failed_bookings')) {
                $failedShipmentsCount += \App\Models\FailedBooking::whereNull('resolved_at')->count();
            }
            if ($failedShipmentsCount > 0) {
                $notifications[] = [
                    'id'          => 'failed_shipments',
                    'type'        => 'courier',
                    'severity'    => 'urgent',
                    'title'       => 'Courier Delivery Issues',
                    'description' => "{$failedShipmentsCount} shipment(s) failed API booking or returned.",
                    'count'       => $failedShipmentsCount,
                    'link'        => '/adminportal/superadmin/shipments/',
                    'created_at'  => now()->toIso8601String(),
                ];
            }
        } catch (\Throwable $e) {
            // Ignore
        }

        $totalBadgeCount = array_reduce($notifications, fn($carry, $item) => $carry + ($item['count'] ?? 1), 0);

        return response()->json([
            'success'       => true,
            'unread_count'  => $totalBadgeCount,
            'latest_order'  => $latestOrderMeta,
            'notifications' => $notifications,
        ]);
    }
}
