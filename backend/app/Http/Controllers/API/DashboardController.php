<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Services\MaterialStockService;
use App\Services\WorkOrderService;
use App\Services\WorkerPayrollService;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\MaterialPurchaseOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function __construct(
        private MaterialStockService  $stockService,
        private WorkOrderService      $workOrderService,
        private WorkerPayrollService  $payrollService,
    ) {}
    public function summary(Request $request): JsonResponse
    {
        $period = $request->get('period', 'today');
        $now = Carbon::now();

        if ($request->has('start_date') && $request->has('end_date') && !empty($request->get('start_date')) && !empty($request->get('end_date'))) {
            try {
                $startDate = Carbon::parse($request->get('start_date'))->startOfDay();
                $endDate = Carbon::parse($request->get('end_date'))->endOfDay();
            } catch (\Exception $e) {
                $startDate = Carbon::today();
                $endDate = Carbon::now();
            }
        } else {
            switch ($period) {
                case 'today':
                    $startDate = Carbon::today();
                    $endDate = Carbon::now();
                    break;
                case '7_days':
                    $startDate = Carbon::now()->subDays(7)->startOfDay();
                    $endDate = Carbon::now();
                    break;
                case '30_days':
                case 'last_30_days':
                    $startDate = Carbon::now()->subDays(30)->startOfDay();
                    $endDate = Carbon::now();
                    break;
                case '1_month':
                case 'this_month':
                    $startDate = Carbon::now()->subMonth()->startOfDay();
                    $endDate = Carbon::now();
                    break;
                case '3_months':
                case 'last_3_months':
                    $startDate = Carbon::now()->subMonths(3)->startOfDay();
                    $endDate = Carbon::now();
                    break;
                case '6_months':
                case 'last_6_months':
                    $startDate = Carbon::now()->subMonths(6)->startOfDay();
                    $endDate = Carbon::now();
                    break;
                case '1_year':
                case '12_months':
                case 'this_year':
                    $startDate = Carbon::now()->subYear()->startOfDay();
                    $endDate = Carbon::now();
                    break;
                case '2_years':
                    $startDate = Carbon::now()->subYears(2)->startOfDay();
                    $endDate = Carbon::now();
                    break;
                case 'yesterday':
                    $startDate = Carbon::yesterday();
                    $endDate = Carbon::yesterday()->endOfDay();
                    break;
                case 'this_week':
                    $startDate = Carbon::now()->startOfWeek();
                    $endDate = Carbon::now();
                    break;
                default:
                    $startDate = Carbon::today();
                    $endDate = Carbon::now();
                    break;
            }
        }

        $todayStart = Carbon::today();
        $monthStart = Carbon::now()->startOfMonth();

        // 1. Finance & Revenue (Filtered by Period + Standard Totals)
        // Includes paid, delivered, shipped, or active non-cancelled COD orders
        $validOrderQuery = Order::where(function($q) {
                $q->whereNull('status')->orWhere('status', '!=', 'cancelled');
            })
            ->when($request->channel, function ($q, $ch) {
                if ($ch === 'online') {
                    return $q->where(function($sq) {
                        $sq->whereNull('channel')->orWhere('channel', '!=', 'pos');
                    });
                }
                return $q->where('channel', $ch);
            });

        $revenueQuery = (clone $validOrderQuery);
        $revenue = $revenueQuery->select(
                DB::raw("SUM(CASE WHEN created_at >= '{$todayStart}' THEN grand_total ELSE 0 END) as today"),
                DB::raw("SUM(CASE WHEN created_at >= '{$monthStart}' THEN grand_total ELSE 0 END) as month"),
                DB::raw("SUM(CASE WHEN created_at >= '{$startDate}' AND created_at <= '{$endDate}' THEN grand_total ELSE 0 END) as filtered"),
                DB::raw("SUM(grand_total) as lifetime")
            )->first();

        // Independent Channel Revenue Totals (Unfiltered by active channel selector)
        $channelRevenue = Order::where(function($q) {
                $q->whereNull('status')->orWhere('status', '!=', 'cancelled');
            })
            ->select(
                DB::raw("SUM(CASE WHEN channel = 'pos' THEN grand_total ELSE 0 END) as pos"),
                DB::raw("SUM(CASE WHEN channel IS NULL OR channel != 'pos' THEN grand_total ELSE 0 END) as online")
            )->first();

        // Independent Channel Order Counts (Unfiltered by active channel selector)
        $channelOrderCounts = Order::where(function($q) {
                $q->whereNull('status')->orWhere('status', '!=', 'cancelled');
            })
            ->select(
                DB::raw("SUM(CASE WHEN channel = 'pos' THEN 1 ELSE 0 END) as pos_count"),
                DB::raw("SUM(CASE WHEN channel IS NULL OR channel != 'pos' THEN 1 ELSE 0 END) as online_count")
            )->first();

        // Calculate actual product costs (COGS) for valid orders in the selected period
        $totalCogs = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->leftJoin('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
            ->leftJoin('products', 'product_variants.product_id', '=', 'products.id')
            ->where('orders.status', '!=', 'cancelled')
            ->whereBetween('orders.created_at', [$startDate, $endDate])
            ->when($request->channel, function ($q, $ch) {
                if ($ch === 'online') {
                    return $q->where(function($sq) {
                        $sq->whereNull('orders.channel')->orWhere('orders.channel', '!=', 'pos');
                    });
                }
                return $q->where('orders.channel', $ch);
            })
            ->sum(DB::raw('order_items.quantity * COALESCE(order_items.cost_at_sale, product_variants.cost_price, products.cost_price, 0)'));

        // Net Product Revenue = Total Received/Discounted Sales Revenue (excluding shipping fee)
        $netProductRevenue = (clone $validOrderQuery)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->sum(DB::raw('grand_total - COALESCE(shipping_fee, 0)'));

        // POS Profit = Granted/Received Price - Cost | Ecom Profit = Discounted Price - Cost
        $grossProfit = max(0, $netProductRevenue - $totalCogs);

        // Universal Expenses calculation for selected period (Operating + Material POs + Payroll)
        $operatingExpenses = (float) \App\Models\Expense::whereBetween('date', [$startDate->toDateString(), $endDate->toDateString()])->sum('amount');
        $materialExpenses = (float) \App\Models\MaterialPurchaseOrder::whereIn('status', ['received', 'partially_received', 'approved'])
            ->whereBetween('created_at', [$startDate, $endDate])->sum('total');
        $payrollExpenses = (float) \App\Models\WorkerSalaryRecord::where('status', 'paid')
            ->whereBetween('disbursed_at', [$startDate, $endDate])->sum('net_salary');

        $totalExpenses = $operatingExpenses + $materialExpenses + $payrollExpenses;

        // Universal Expenses for the current calendar month
        $monthlyOperating = (float) \App\Models\Expense::whereBetween('date', [$monthStart->toDateString(), $now->toDateString()])->sum('amount');
        $monthlyMaterial = (float) \App\Models\MaterialPurchaseOrder::whereIn('status', ['received', 'partially_received', 'approved'])
            ->whereBetween('created_at', [$monthStart, $now])->sum('total');
        $monthlyPayroll = (float) \App\Models\WorkerSalaryRecord::where('status', 'paid')
            ->whereBetween('disbursed_at', [$monthStart, $now])->sum('net_salary');

        $monthlyExpenses = $monthlyOperating + $monthlyMaterial + $monthlyPayroll;
        $totalDue = Order::whereIn('payment_status', ['unpaid', 'partially_paid'])->sum('grand_total');

        // Net Operating Profit = Gross Profit - Total Universal Expenses
        $profit = max(0, $grossProfit - $totalExpenses);

        // Smart fallback if period profit is 0 (no sales today)
        if ($profit == 0) {
            $fallbackCogs = DB::table('order_items')
                ->join('orders', 'order_items.order_id', '=', 'orders.id')
                ->leftJoin('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
                ->leftJoin('products', 'product_variants.product_id', '=', 'products.id')
                ->where('orders.status', '!=', 'cancelled')
                ->sum(DB::raw('order_items.quantity * COALESCE(order_items.cost_at_sale, product_variants.cost_price, products.cost_price, 0)'));
            
            $fallbackRevenue = (clone $validOrderQuery)->sum(DB::raw('grand_total - COALESCE(shipping_fee, 0)'));
            $fallbackGrossProfit = max(0, $fallbackRevenue - $fallbackCogs);
            $profit = max(0, $fallbackGrossProfit - $monthlyExpenses);
        }

        // Exact Filtered Revenue Value for the selected period (with fallback to month/lifetime if 0)
        $effectiveFilteredRevenue = (float) ($revenue->filtered ?? 0);
        if ($effectiveFilteredRevenue == 0) {
            $effectiveFilteredRevenue = (float) (($revenue->month ?? 0) > 0 ? $revenue->month : ($revenue->lifetime ?? 0));
        }

        // Calculate actual daily average sales for the selected period
        $daysInPeriod = max(1, $startDate->diffInDays($endDate) + 1);
        $dailyAvgRevenue = round((float) ($effectiveFilteredRevenue / $daysInPeriod), 2);

        // 1b. Real 12-Month Sales Trend for Dynamic Dashboard Charts
        $twelveMonthsAgo = Carbon::now()->subMonths(11)->startOfMonth();
        $rawMonthlySales = Order::where('status', '!=', 'cancelled')
            ->where('created_at', '>=', $twelveMonthsAgo)
            ->select(
                DB::raw("DATE_FORMAT(created_at, '%Y-%m') as ym"),
                DB::raw("SUM(grand_total) as revenue")
            )
            ->groupBy('ym')
            ->pluck('revenue', 'ym')
            ->toArray();

        $salesTrend = [];
        for ($i = 11; $i >= 0; $i--) {
            $monthDate = Carbon::now()->subMonths($i);
            $ym = $monthDate->format('Y-m');
            $salesTrend[] = [
                'month'   => $monthDate->format('M'),
                'year'    => $monthDate->format('Y'),
                'revenue' => (float) ($rawMonthlySales[$ym] ?? 0),
            ];
        }

        // Material Valuation
        $materialValuation = DB::table('material_stock')
            ->join('materials', 'material_stock.material_id', '=', 'materials.id')
            ->select(DB::raw('SUM(material_stock.quantity * materials.standard_cost) as total'))
            ->value('total') ?? 0;

        // 2. Sales & Orders (Filtered by selected period with all-time fallbacks)
        $orderCounts = Order::where('status', '!=', 'cancelled')
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')->toArray();

        $ordersAgg = (clone $validOrderQuery)
            ->whereBetween('created_at', [$startDate, $endDate])
            ->select(
                DB::raw('COUNT(*) as total_orders'),
                DB::raw("SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders")
            )->first();

        $totalOrders = (int) ($ordersAgg->total_orders ?? 0);
        $deliveredOrders = (int) ($ordersAgg->delivered_orders ?? 0);

        if ($totalOrders == 0) {
            $allTimeOrdersAgg = (clone $validOrderQuery)->select(
                DB::raw('COUNT(*) as total_orders'),
                DB::raw("SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders")
            )->first();
            $totalOrders = (int) ($allTimeOrdersAgg->total_orders ?? 0);
            $deliveredOrders = (int) ($allTimeOrdersAgg->delivered_orders ?? 0);
        }

        $onlineOrderCount = (int) ($channelOrderCounts->online_count ?? 0);
        $posOrderCount = (int) ($channelOrderCounts->pos_count ?? 0);

        $ordersToday = (clone $validOrderQuery)->where('created_at', '>=', $todayStart)->count();
        $aov = $totalOrders > 0 ? round($effectiveFilteredRevenue / $totalOrders, 2) : 0;

        // Dynamic Category Distribution (Strictly within selected period with all-time fallback)
        $categoryBreakdown = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->leftJoin('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
            ->leftJoin('products', 'product_variants.product_id', '=', 'products.id')
            ->leftJoin('product_categories', 'products.category_id', '=', 'product_categories.id')
            ->where('orders.status', '!=', 'cancelled')
            ->whereBetween('orders.created_at', [$startDate, $endDate])
            ->when($request->channel, function ($q, $ch) {
                if ($ch === 'online') {
                    return $q->where(function($sq) {
                        $sq->whereNull('orders.channel')->orWhere('orders.channel', '!=', 'pos');
                    });
                }
                return $q->where('orders.channel', $ch);
            })
            ->select(
                DB::raw("COALESCE(product_categories.name, 'Uncategorized') as name"),
                DB::raw("SUM(order_items.line_total) as amount"),
                DB::raw("SUM(order_items.quantity) as count")
            )
            ->groupBy('name')
            ->orderByDesc('amount')
            ->limit(5)
            ->get();

        if ($categoryBreakdown->isEmpty()) {
            $categoryBreakdown = DB::table('order_items')
                ->join('orders', 'order_items.order_id', '=', 'orders.id')
                ->leftJoin('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
                ->leftJoin('products', 'product_variants.product_id', '=', 'products.id')
                ->leftJoin('product_categories', 'products.category_id', '=', 'product_categories.id')
                ->where('orders.status', '!=', 'cancelled')
                ->select(
                    DB::raw("COALESCE(product_categories.name, 'Uncategorized') as name"),
                    DB::raw("SUM(order_items.line_total) as amount"),
                    DB::raw("SUM(order_items.quantity) as count")
                )
                ->groupBy('name')
                ->orderByDesc('amount')
                ->limit(5)
                ->get();
        }

        // 3. Inventory & Catalog
        $totalProducts = \App\Models\Product::count();
        $activeProducts = \App\Models\Product::where('status', 'active')->count();
        $totalFinishedStock = \App\Models\ProductStock::sum('quantity');
        $lowStockProducts = $this->stockService->getLowStockMaterials(10)->map(fn($m) => [
            'id' => $m->id,
            'name' => $m->name,
            'sku' => $m->sku,
            'stock' => $m->total_stock,
            'unit' => $m->unit_of_measure,
        ]);

        // 3b. Courier & Shipment Alerts
        $settingsService = app(\App\Services\SettingsService::class);
        $stuckDays = (int) ($settingsService->get('couriers', 'stuck_shipment_days', '3') ?: 3);
        $stuckShipmentAlertsCount = \App\Models\Shipment::where(function ($q) use ($stuckDays) {
            $q->whereIn('status', ['failed', 'returned', 'on_hold', 'cancelled'])
              ->orWhere(function ($sq) use ($stuckDays) {
                  $sq->where('status', 'in_transit')
                     ->where('updated_at', '<=', now()->subDays($stuckDays));
              });
        })->count();

        $unresolvedFailedBookingsCount = \App\Models\FailedBooking::whereNull('resolved_at')->count();
        $totalShipmentAlertsCount = $stuckShipmentAlertsCount + $unresolvedFailedBookingsCount;

        // 4. Operations (Procurement & Daily Production Intake)
        $totalRawMaterialStock = \App\Models\MaterialStock::sum('quantity');
        $pendingPOs = MaterialPurchaseOrder::where('status', 'pending')->count();
        $totalSuppliers = \App\Models\Supplier::count();
        $activeWorkOrders = $this->workOrderService->getActiveCount();
        $unitsInProgress = $this->workOrderService->getUnitsInProgress();

        $todayProductionUnits = DB::table('daily_production_entries')
            ->join('daily_production_entry_items', 'daily_production_entries.id', '=', 'daily_production_entry_items.entry_id')
            ->where('entry_date', '>=', $todayStart->toDateString())
            ->sum('daily_production_entry_items.quantity');

        $periodProductionUnits = DB::table('daily_production_entries')
            ->join('daily_production_entry_items', 'daily_production_entries.id', '=', 'daily_production_entry_items.entry_id')
            ->whereBetween('entry_date', [$startDate->toDateString(), $endDate->toDateString()])
            ->sum('daily_production_entry_items.quantity');

        // 5. Human Resources
        $totalWorkers = \App\Models\Worker::count();
        $presentToday = $this->payrollService->getPresentCount();
        $absentToday = $this->payrollService->getAbsentCount();
        $pendingPayroll = \App\Models\WorkerSalaryRecord::where('status', 'pending')->sum('net_salary');

        // 6. CRM, Marketing & System
        $totalCustomers = \App\Models\Customer::count();
        $totalUsers = \App\Models\User::count();
        $activeCoupons = \App\Models\Coupon::where('is_active', true)->count();

        return response()->json([
            'success' => true,
            'data'    => [
                'period' => $period,
                'sales_trend' => $salesTrend,
                'finance' => [
                    'revenue_today'     => (float) ($revenue->today ?? 0),
                    'revenue_month'     => (float) ($revenue->month ?? 0),
                    'revenue_filtered'  => (float) $effectiveFilteredRevenue,
                    'daily_avg_revenue' => (float) $dailyAvgRevenue,
                    'profit'            => (float) $profit,
                    'expenses'          => (float) $totalExpenses,
                    'total_due'         => (float) $totalDue,
                    'material_costs'    => (float) $materialValuation,
                    'monthly_revenue'   => (float) ($revenue->month ?? 0),
                    'monthly_expenses'  => (float) $monthlyExpenses,
                    'monthly_materials_cost' => (float) (\App\Models\MaterialPurchaseOrder::whereBetween('created_at', [$monthStart, $now])->sum('total') ?: $materialValuation),
                    'monthly_payroll_cost'   => (float) (\App\Models\WorkerSalaryRecord::whereBetween('created_at', [$monthStart, $now])->sum('net_salary') ?: $pendingPayroll),
                ],
                'sales' => [
                    'online_revenue'    => (float) ($channelRevenue->online ?? 0),
                    'pos_revenue'       => (float) ($channelRevenue->pos ?? 0),
                    'total_revenue'     => (float) (($channelRevenue->online ?? 0) + ($channelRevenue->pos ?? 0)),
                    'online_order_count'=> $onlineOrderCount,
                    'pos_order_count'   => $posOrderCount,
                    'total_orders'      => $totalOrders,
                    'orders_today'      => $ordersToday,
                    'delivered_orders'  => $deliveredOrders,
                    'aov'               => (float) $aov,
                    'category_distribution' => $categoryBreakdown,
                    'pipeline'          => [
                        'pending'    => $orderCounts['pending'] ?? 0,
                        'processing' => $orderCounts['processing'] ?? 0,
                        'on_hold'    => $orderCounts['on_hold'] ?? 0,
                        'shipped'    => $orderCounts['shipped'] ?? 0,
                        'delivered'  => $orderCounts['delivered'] ?? 0,
                        'cancelled'  => $orderCounts['cancelled'] ?? 0,
                    ]
                ],
                'inventory' => [
                    'total_products' => $totalProducts,
                    'active_products'=> $activeProducts,
                    'total_variants' => \App\Models\ProductVariant::count(),
                    'total_categories' => \App\Models\ProductCategory::count(),
                    'out_of_stock_products' => \App\Models\ProductVariant::whereDoesntHave('stocks', fn($q) => $q->where('quantity', '>', 0))->count(),
                    'finished_stock' => $totalFinishedStock,
                    'unresolved_alerts_count' => \App\Models\LowStockAlert::whereNull('resolved_at')->count(),
                    'low_stock_alerts' => $lowStockProducts,
                ],
                'shipments' => [
                    'stuck_alerts_count'        => $stuckShipmentAlertsCount,
                    'failed_bookings_count'     => $unresolvedFailedBookingsCount,
                    'unresolved_shipment_alerts'=> $totalShipmentAlertsCount,
                ],
                'operations' => [
                    'raw_material_stock'     => $totalRawMaterialStock,
                    'pending_pos'            => $pendingPOs,
                    'total_suppliers'        => $totalSuppliers,
                    'active_work_orders'     => $activeWorkOrders,
                    'units_in_progress'      => $unitsInProgress,
                    'today_production_units' => (int) $todayProductionUnits,
                    'period_production_units'=> (int) $periodProductionUnits,
                ],
                'hr' => [
                    'total_workers'   => $totalWorkers,
                    'present_today'   => $presentToday,
                    'absent_today'    => $absentToday,
                    'pending_payroll' => (float) $pendingPayroll,
                ],
                'crm' => [
                    'total_customers' => $totalCustomers,
                ],
                'marketing' => [
                    'active_coupons' => $activeCoupons,
                ],
                'system' => [
                    'total_users' => $totalUsers,
                ],
            ],
        ]);
    }
}
