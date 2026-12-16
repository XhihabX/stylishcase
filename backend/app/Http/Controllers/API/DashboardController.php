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

        // 1. Finance & Revenue (Strictly Filtered by Active Period and Channel)
        $revenue = null;
        $channelRevenue = null;
        $channelOrderCounts = null;
        $totalCogs = 0;
        $netProductRevenue = 0;
        $grossProfit = 0;
        $operatingExpenses = 0;
        $materialExpenses = 0;
        $payrollExpenses = 0;
        $totalExpenses = 0;
        $monthlyOperating = 0;
        $monthlyMaterial = 0;
        $monthlyPayroll = 0;
        $monthlyExpenses = 0;
        $totalDue = 0;
        $profit = 0;
        $effectiveFilteredRevenue = 0;
        $dailyAvgRevenue = 0;
        $salesTrend = [];
        $materialValuation = 0;

        // Base valid orders query matching channel filter and non-cancelled/returned/refunded status
        $baseOrderQuery = Order::where(function($q) {
            $q->whereNull('status')->orWhereNotIn('status', ['cancelled', 'returned', 'refunded']);
        })
        ->when($request->channel, function ($q, $ch) {
            if ($ch === 'online') {
                return $q->where(function($sq) {
                    $sq->whereNull('channel')->orWhere('channel', '!=', 'pos');
                });
            }
            return $q->where('channel', $ch);
        });

        // Valid orders query strictly scoped within the active date period [startDate, endDate]
        $validOrderQuery = (clone $baseOrderQuery)->whereBetween('created_at', [$startDate, $endDate]);

        try {
            $revenueQuery = (clone $validOrderQuery);
            $revenue = $revenueQuery->select(
                    DB::raw("SUM(CASE WHEN created_at >= '{$todayStart}' THEN grand_total ELSE 0 END) as today"),
                    DB::raw("SUM(CASE WHEN created_at >= '{$monthStart}' THEN grand_total ELSE 0 END) as month"),
                    DB::raw("SUM(grand_total) as filtered")
                )->first();

            $effectiveFilteredRevenue = (float) ($revenue->filtered ?? 0);

            // Channel revenue totals strictly within active date period
            $channelRevenue = Order::where(function($q) {
                    $q->whereNull('status')->orWhereNotIn('status', ['cancelled', 'returned', 'refunded']);
                })
                ->whereBetween('created_at', [$startDate, $endDate])
                ->select(
                    DB::raw("SUM(CASE WHEN channel = 'pos' THEN grand_total ELSE 0 END) as pos"),
                    DB::raw("SUM(CASE WHEN channel IS NULL OR channel != 'pos' THEN grand_total ELSE 0 END) as online")
                )->first();

            // Channel order counts strictly within active date period
            $channelOrderCounts = Order::where(function($q) {
                    $q->whereNull('status')->orWhereNotIn('status', ['cancelled', 'returned', 'refunded']);
                })
                ->whereBetween('created_at', [$startDate, $endDate])
                ->select(
                    DB::raw("SUM(CASE WHEN channel = 'pos' THEN 1 ELSE 0 END) as pos_count"),
                    DB::raw("SUM(CASE WHEN channel IS NULL OR channel != 'pos' THEN 1 ELSE 0 END) as online_count")
                )->first();

            $totalCogs = (float) DB::table('order_items')
                ->join('orders', 'order_items.order_id', '=', 'orders.id')
                ->leftJoin('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
                ->leftJoin('products', 'product_variants.product_id', '=', 'products.id')
                ->whereNull('orders.deleted_at')
                ->whereNotIn('orders.status', ['cancelled', 'returned', 'refunded'])
                ->whereBetween('orders.created_at', [$startDate, $endDate])
                ->when($request->channel, function ($q, $ch) {
                    if ($ch === 'online') {
                        return $q->where(function($sq) {
                            $sq->whereNull('orders.channel')->orWhere('orders.channel', '!=', 'pos');
                        });
                    }
                    return $q->where('orders.channel', $ch);
                })
                ->sum(DB::raw('order_items.quantity * COALESCE(NULLIF(order_items.cost_at_sale, 0), NULLIF(product_variants.cost_price, 0), NULLIF(products.cost_price, 0), 0)'));

            $netProductRevenue = (float) (clone $validOrderQuery)
                ->sum(DB::raw('grand_total - COALESCE(shipping_fee, 0)'));

            $grossProfit = max(0, $netProductRevenue - $totalCogs);

            if (\Illuminate\Support\Facades\Schema::hasTable('expenses')) {
                $operatingExpenses = (float) \App\Models\Expense::whereDate('date', '>=', $startDate->toDateString())
                    ->whereDate('date', '<=', $endDate->toDateString())
                    ->sum('amount');
                $monthlyOperating = (float) \App\Models\Expense::whereDate('date', '>=', $monthStart->toDateString())
                    ->whereDate('date', '<=', $now->toDateString())
                    ->sum('amount');
            }

            if (\Illuminate\Support\Facades\Schema::hasTable('material_purchase_orders')) {
                $materialExpenses = (float) \App\Models\MaterialPurchaseOrder::whereIn('status', ['received', 'partially_received', 'approved'])
                    ->whereBetween('created_at', [$startDate, $endDate])->sum('total');
                $monthlyMaterial = (float) \App\Models\MaterialPurchaseOrder::whereIn('status', ['received', 'partially_received', 'approved'])
                    ->whereBetween('created_at', [$monthStart, $now])->sum('total');
            }

            $supplierExpenses = 0;
            $monthlySupplierExpenses = 0;
            if (\Illuminate\Support\Facades\Schema::hasTable('supplier_payments')) {
                $supplierExpenses = (float) \App\Models\SupplierPayment::whereBetween('paid_at', [$startDate, $endDate])->sum('amount');
                $monthlySupplierExpenses = (float) \App\Models\SupplierPayment::whereBetween('paid_at', [$monthStart, $now])->sum('amount');
            }

            $paidSalary = 0;
            $monthlyPaidSalary = 0;
            if (\Illuminate\Support\Facades\Schema::hasTable('worker_salary_records')) {
                $salaryDateCol = \Illuminate\Support\Facades\Schema::hasColumn('worker_salary_records', 'paid_at')
                    ? 'paid_at'
                    : 'created_at';
                $paidSalary = (float) \App\Models\WorkerSalaryRecord::where('status', 'paid')
                    ->whereBetween($salaryDateCol, [$startDate, $endDate])->sum('net_salary');
                $monthlyPaidSalary = (float) \App\Models\WorkerSalaryRecord::where('status', 'paid')
                    ->whereBetween($salaryDateCol, [$monthStart, $now])->sum('net_salary');
            }

            $dailyLogPayroll = 0;
            $monthlyDailyLogPayroll = 0;
            if (\Illuminate\Support\Facades\Schema::hasTable('worker_daily_logs')) {
                $maxExpr = 'CASE WHEN COALESCE(advance_taken, 0) > COALESCE(earned_amount, 0) THEN COALESCE(advance_taken, 0) ELSE COALESCE(earned_amount, 0) END';
                $dailyLogPayroll = (float) DB::table('worker_daily_logs')
                    ->whereBetween('date', [$startDate->toDateString(), $endDate->toDateString()])
                    ->sum(DB::raw($maxExpr));
                $monthlyDailyLogPayroll = (float) DB::table('worker_daily_logs')
                    ->whereBetween('date', [$monthStart->toDateString(), $now->toDateString()])
                    ->sum(DB::raw($maxExpr));
            }

            $payrollExpenses = max($paidSalary, $dailyLogPayroll);
            $monthlyPayroll = max($monthlyPaidSalary, $monthlyDailyLogPayroll);

            $totalExpenses = $operatingExpenses + $materialExpenses + $supplierExpenses + $payrollExpenses;
            $monthlyExpenses = $monthlyOperating + $monthlyMaterial + $monthlySupplierExpenses + $monthlyPayroll;
            $totalDue = (float) Order::whereIn('payment_status', ['unpaid', 'partially_paid'])
                ->whereNotIn('status', ['cancelled', 'returned', 'refunded'])
                ->sum('grand_total');

            $profit = round($grossProfit - $totalExpenses, 2);

            $daysInPeriod = max(1, $startDate->diffInDays($endDate) + 1);
            $dailyAvgRevenue = round((float) ($effectiveFilteredRevenue / $daysInPeriod), 2);

            $twelveMonthsAgo = Carbon::now()->subMonths(11)->startOfMonth();
            $driver = DB::connection()->getDriverName();
            $ymExpr = $driver === 'sqlite'
                ? "strftime('%Y-%m', created_at) as ym"
                : "DATE_FORMAT(created_at, '%Y-%m') as ym";

            $rawMonthlySales = Order::where('status', '!=', 'cancelled')
                ->where('created_at', '>=', $twelveMonthsAgo)
                ->when($request->channel, function ($q, $ch) {
                    if ($ch === 'online') {
                        return $q->where(function($sq) {
                            $sq->whereNull('channel')->orWhere('channel', '!=', 'pos');
                        });
                    }
                    return $q->where('channel', $ch);
                })
                ->select(
                    DB::raw($ymExpr),
                    DB::raw("SUM(grand_total) as revenue")
                )
                ->groupBy('ym')
                ->pluck('revenue', 'ym')
                ->toArray();

            for ($i = 11; $i >= 0; $i--) {
                $monthDate = Carbon::now()->subMonths($i);
                $ym = $monthDate->format('Y-m');
                $salesTrend[] = [
                    'month'   => $monthDate->format('M'),
                    'year'    => $monthDate->format('Y'),
                    'revenue' => (float) ($rawMonthlySales[$ym] ?? 0),
                ];
            }

            if (\Illuminate\Support\Facades\Schema::hasTable('material_stock')) {
                $materialValuation = (float) (DB::table('material_stock')
                    ->join('materials', 'material_stock.material_id', '=', 'materials.id')
                    ->select(DB::raw('SUM(material_stock.quantity * materials.standard_cost) as total'))
                    ->value('total') ?? 0);
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Dashboard Summary Finance Error: ' . $e->getMessage());
        }

        // 2. Sales & Orders (Strictly Filtered by Period and Channel)
        $orderCounts = [];
        $totalOrders = 0;
        $deliveredOrders = 0;
        $onlineOrderCount = 0;
        $posOrderCount = 0;
        $ordersToday = 0;
        $aov = 0;
        $categoryBreakdown = collect([]);

        try {
            $orderCounts = (clone $validOrderQuery)
                ->select('status', DB::raw('count(*) as total'))
                ->groupBy('status')
                ->pluck('total', 'status')->toArray();

            $ordersAgg = (clone $validOrderQuery)
                ->select(
                    DB::raw('COUNT(*) as total_orders'),
                    DB::raw("SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered_orders")
                )->first();

            $totalOrders = (int) ($ordersAgg->total_orders ?? 0);
            $deliveredOrders = (int) ($ordersAgg->delivered_orders ?? 0);

            $onlineOrderCount = (int) ($channelOrderCounts->online_count ?? 0);
            $posOrderCount = (int) ($channelOrderCounts->pos_count ?? 0);

            $ordersToday = (clone $baseOrderQuery)->where('created_at', '>=', $todayStart)->count();
            $aov = $totalOrders > 0 ? round($effectiveFilteredRevenue / $totalOrders, 2) : 0;

            $categoryBreakdown = DB::table('order_items')
                ->join('orders', 'order_items.order_id', '=', 'orders.id')
                ->leftJoin('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
                ->leftJoin('products', 'product_variants.product_id', '=', 'products.id')
                ->leftJoin('product_categories', 'products.category_id', '=', 'product_categories.id')
                ->whereNull('orders.deleted_at')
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
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Dashboard Summary Orders Error: ' . $e->getMessage());
        }

        // 3. Inventory & Catalog
        $totalProducts = 0;
        $activeProducts = 0;
        $totalFinishedStock = 0;
        $lowStockProducts = collect([]);

        try {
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
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Dashboard Summary Inventory Error: ' . $e->getMessage());
        }

        // 3b. Courier & Shipment Alerts
        $stuckShipmentAlertsCount = 0;
        $unresolvedFailedBookingsCount = 0;
        $totalShipmentAlertsCount = 0;

        try {
            $settingsService = app(\App\Services\SettingsService::class);
            $stuckDays = (int) ($settingsService->get('couriers', 'stuck_shipment_days', '3') ?: 3);
            if (\Illuminate\Support\Facades\Schema::hasTable('shipments')) {
                $stuckShipmentAlertsCount = \App\Models\Shipment::where(function ($q) use ($stuckDays) {
                    $q->whereIn('status', ['failed', 'returned', 'on_hold', 'cancelled'])
                      ->orWhere(function ($sq) use ($stuckDays) {
                          $sq->where('status', 'in_transit')
                             ->where('updated_at', '<=', now()->subDays($stuckDays));
                      });
                })->count();
            }

            if (\Illuminate\Support\Facades\Schema::hasTable('failed_bookings')) {
                $unresolvedFailedBookingsCount = \App\Models\FailedBooking::whereNull('resolved_at')->count();
            }
            $totalShipmentAlertsCount = $stuckShipmentAlertsCount + $unresolvedFailedBookingsCount;
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Dashboard Summary Shipments Error: ' . $e->getMessage());
        }

        // 4. Operations (Procurement & Daily Production Intake)
        $totalRawMaterialStock = 0;
        $pendingPOs = 0;
        $totalSuppliers = 0;
        $activeWorkOrders = 0;
        $unitsInProgress = 0;
        $todayProductionUnits = 0;
        $periodProductionUnits = 0;

        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('material_stock')) {
                $totalRawMaterialStock = \App\Models\MaterialStock::sum('quantity');
            }
            if (\Illuminate\Support\Facades\Schema::hasTable('material_purchase_orders')) {
                $pendingPOs = MaterialPurchaseOrder::where('status', 'pending')->count();
            }
            if (\Illuminate\Support\Facades\Schema::hasTable('suppliers')) {
                $totalSuppliers = \App\Models\Supplier::count();
            }
            $activeWorkOrders = $this->workOrderService->getActiveCount();
            $unitsInProgress = $this->workOrderService->getUnitsInProgress();

            if (\Illuminate\Support\Facades\Schema::hasTable('daily_production_entries') && \Illuminate\Support\Facades\Schema::hasTable('daily_production_entry_items')) {
                $todayProductionUnits = DB::table('daily_production_entries')
                    ->join('daily_production_entry_items', 'daily_production_entries.id', '=', 'daily_production_entry_items.entry_id')
                    ->where('entry_date', '>=', $todayStart->toDateString())
                    ->sum('daily_production_entry_items.quantity');

                $periodProductionUnits = DB::table('daily_production_entries')
                    ->join('daily_production_entry_items', 'daily_production_entries.id', '=', 'daily_production_entry_items.entry_id')
                    ->whereBetween('entry_date', [$startDate->toDateString(), $endDate->toDateString()])
                    ->sum('daily_production_entry_items.quantity');
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Dashboard Summary Operations Error: ' . $e->getMessage());
        }

        // 5. Human Resources
        $totalWorkers = 0;
        $presentToday = 0;
        $absentToday = 0;
        $pendingPayroll = 0;

        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('workers')) {
                $totalWorkers = \App\Models\Worker::count();
            }
            $presentToday = $this->payrollService->getPresentCount();
            $absentToday = $this->payrollService->getAbsentCount();
            if (\Illuminate\Support\Facades\Schema::hasTable('worker_salary_records')) {
                $pendingPayroll = (float) \App\Models\WorkerSalaryRecord::where('status', 'pending')->sum('net_salary');
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Dashboard Summary HR Error: ' . $e->getMessage());
        }

        // 6. CRM, Marketing & System
        $totalCustomers = 0;
        $totalUsers = 0;
        $activeCoupons = 0;

        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('customers')) {
                $totalCustomers = \App\Models\Customer::count();
            }
            if (\Illuminate\Support\Facades\Schema::hasTable('users')) {
                $totalUsers = \App\Models\User::count();
            }
            if (\Illuminate\Support\Facades\Schema::hasTable('coupons')) {
                $activeCoupons = \App\Models\Coupon::where('is_active', true)->count();
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('Dashboard Summary System Error: ' . $e->getMessage());
        }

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
                    'monthly_materials_cost' => (float) ($monthlyMaterial ?: $materialValuation),
                    'monthly_payroll_cost'   => (float) ($monthlyPayroll ?: $pendingPayroll),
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
                    'total_variants' => \Illuminate\Support\Facades\Schema::hasTable('product_variants') ? \App\Models\ProductVariant::count() : 0,
                    'total_categories' => \Illuminate\Support\Facades\Schema::hasTable('product_categories') ? \App\Models\ProductCategory::count() : 0,
                    'out_of_stock_products' => \Illuminate\Support\Facades\Schema::hasTable('product_variants') ? \App\Models\ProductVariant::whereDoesntHave('stocks', fn($q) => $q->where('quantity', '>', 0))->count() : 0,
                    'finished_stock' => $totalFinishedStock,
                    'unresolved_alerts_count' => \Illuminate\Support\Facades\Schema::hasTable('low_stock_alerts') ? \App\Models\LowStockAlert::whereNull('resolved_at')->count() : 0,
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

    /**
     * GET /api/v1/dashboard/activity-feed
     * Recent administrative activity log feed for the dashboard.
     */
    public function activityFeed(Request $request): JsonResponse
    {
        $limit = min(50, max(5, (int) $request->query('limit', 20)));
        $items = [];

        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('activity_log')) {
                $items = \Spatie\Activitylog\Models\Activity::with('causer:id,name,email')
                    ->latest('id')
                    ->limit($limit)
                    ->get()
                    ->map(fn ($act) => [
                        'id'          => $act->id,
                        'log_name'    => $act->log_name,
                        'description' => $act->description,
                        'event'       => $act->event,
                        'causer'      => $act->causer ? ['id' => $act->causer->id, 'name' => $act->causer->name] : null,
                        'created_at'  => $act->created_at?->toIso8601String(),
                    ])
                    ->values()
                    ->all();
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Dashboard activityFeed error: ' . $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'data'    => $items,
        ]);
    }
}
