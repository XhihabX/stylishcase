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

        // 1. Pending Orders Alert
        $pendingOrdersCount = Order::where('status', 'pending')->count();
        if ($pendingOrdersCount > 0) {
            $notifications[] = [
                'id'          => 'pending_orders',
                'type'        => 'order',
                'severity'    => 'info',
                'title'       => 'Pending Customer Orders',
                'description' => "There are {$pendingOrdersCount} new pending order(s) awaiting verification or processing.",
                'count'       => $pendingOrdersCount,
                'link'        => '/adminportal/superadmin/orders?status=pending',
                'created_at'  => now()->toIso8601String(),
            ];
        }

        // 2. Low Catalog Stock Alert
        try {
            $lowStocks = ProductStock::with('product')
                ->where('quantity', '<=', 5)
                ->limit(5)
                ->get();

            if ($lowStocks->count() > 0) {
                $totalLowCount = ProductStock::where('quantity', '<=', 5)->count();
                $notifications[] = [
                    'id'          => 'low_catalog_stock',
                    'type'        => 'inventory',
                    'severity'    => 'warning',
                    'title'       => 'Low Apparel Product Stock',
                    'description' => "{$totalLowCount} variant(s) have critical stock levels (<= 5 items left).",
                    'count'       => $totalLowCount,
                    'link'        => '/adminportal/superadmin/products/stock',
                    'created_at'  => now()->toIso8601String(),
                ];
            }
        } catch (\Exception $e) {
            // Table or relationship gracefully handled
        }

        // 3. Low Raw Material Stock Alert
        try {
            $lowMaterialsCount = Material::whereColumn('current_stock', '<=', 'reorder_level')->count();
            if ($lowMaterialsCount > 0) {
                $notifications[] = [
                    'id'          => 'low_materials',
                    'type'        => 'material',
                    'severity'    => 'warning',
                    'title'       => 'Raw Material Reorder Triggered',
                    'description' => "{$lowMaterialsCount} factory raw material(s) reached or fell below reorder threshold.",
                    'count'       => $lowMaterialsCount,
                    'link'        => '/adminportal/superadmin/materials',
                    'created_at'  => now()->toIso8601String(),
                ];
            }
        } catch (\Exception $e) {
            // Gracefully ignore if model not present
        }

        // 4. Pending Returns Alert
        try {
            $pendingReturnsCount = OrderReturn::where('status', 'pending')->count();
            if ($pendingReturnsCount > 0) {
                $notifications[] = [
                    'id'          => 'pending_returns',
                    'type'        => 'return',
                    'severity'    => 'urgent',
                    'title'       => 'Pending Return Requests',
                    'description' => "{$pendingReturnsCount} order return request(s) require admin review & approval.",
                    'count'       => $pendingReturnsCount,
                    'link'        => '/adminportal/superadmin/orders/returns',
                    'created_at'  => now()->toIso8601String(),
                ];
            }
        } catch (\Exception $e) {
            // Ignore
        }

        // 5. Courier Delivery Issues Alert
        try {
            $failedShipmentsCount = Shipment::where('delivery_status', 'failed')
                ->orWhere('sync_status', 'failed')
                ->count();
            if ($failedShipmentsCount > 0) {
                $notifications[] = [
                    'id'          => 'failed_shipments',
                    'type'        => 'courier',
                    'severity'    => 'urgent',
                    'title'       => 'Courier Delivery Issues',
                    'description' => "{$failedShipmentsCount} shipment(s) failed API booking or delivery dispatch.",
                    'count'       => $failedShipmentsCount,
                    'link'        => '/adminportal/superadmin/shipments/failed',
                    'created_at'  => now()->toIso8601String(),
                ];
            }
        } catch (\Exception $e) {
            // Ignore
        }

        $totalBadgeCount = array_reduce($notifications, fn($carry, $item) => $carry + ($item['count'] ?? 1), 0);

        return response()->json([
            'success'       => true,
            'unread_count'  => $totalBadgeCount,
            'notifications' => $notifications,
        ]);
    }
}
