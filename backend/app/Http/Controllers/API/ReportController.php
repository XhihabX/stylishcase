<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function sales(Request $request): JsonResponse
    {
        $startDate = $request->query('start_date', now()->subDays(30)->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        // Daily aggregated sales
        $daily = Order::whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->where('payment_status', 'paid')
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('SUM(grand_total) as revenue'),
                DB::raw('COUNT(id) as orders')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // Channel summary
        $channels = Order::whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->where('payment_status', 'paid')
            ->select('channel', DB::raw('SUM(grand_total) as revenue'), DB::raw('COUNT(id) as orders'))
            ->groupBy('channel')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'daily' => $daily,
                'channels' => $channels,
                'summary' => [
                    'total_revenue' => $daily->sum('revenue'),
                    'total_orders'  => $daily->sum('orders'),
                ]
            ]
        ]);
    }

    public function inventoryValuation(): JsonResponse
    {
        $variants = ProductVariant::with(['product', 'stocks'])->get();
        
        $totalStockValue = 0;
        $totalItems = 0;

        foreach ($variants as $variant) {
            $qty = (float) $variant->stocks->sum('quantity');
            $avgStockCost = (float) ($variant->stocks->first()?->average_cost ?? 0);
            $unitCost = $avgStockCost > 0
                ? $avgStockCost
                : ((float) ($variant->cost_price ?? 0) > 0
                    ? (float) $variant->cost_price
                    : (float) ($variant->product->cost_price ?? 0));
            
            if ($qty > 0) {
                $totalStockValue += ($qty * $unitCost);
                $totalItems += $qty;
            }
        }

        return response()->json([
            'success' => true,
            'data' => [
                'total_value' => round($totalStockValue, 2),
                'total_items' => $totalItems,
            ]
        ]);
    }

    public function productionCost(Request $request)
    {
        $startDate = $request->query('start_date', now()->subDays(30)->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        $workOrders = \App\Models\WorkOrder::with(['materialConsumptions.material', 'items.productVariant.product'])
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->where('status', 'completed')
            ->get();

        $data = $workOrders->map(function ($wo) {
            $materialCost = (float) $wo->materialConsumptions->sum(function ($c) {
                return ((float) ($c->quantity_consumed ?? 0)) * ((float) ($c->material->standard_cost ?? 0));
            });
            $qtyProduced = (float) $wo->items->sum('produced_quantity');
            $firstVariant = $wo->items->first()?->productVariant;
            $productLabel = $firstVariant
                ? (($firstVariant->product?->name ?? 'Product') . ' - ' . $firstVariant->sku)
                : ($wo->order_number ?? ('WO #' . $wo->id));

            return [
                'work_order_id'     => $wo->id,
                'product'           => $productLabel,
                'quantity_produced' => $qtyProduced,
                'material_cost'     => round($materialCost, 2),
                'total_cost'        => round($materialCost, 2),
                'cost_per_unit'     => $qtyProduced > 0 ? round($materialCost / $qtyProduced, 2) : 0,
            ];
        });

        if ($request->query('export') === 'csv') {
            return $this->exportCsv($data->toArray(), 'production_cost.csv');
        }

        return response()->json(['success' => true, 'data' => $data]);
    }

    public function wastage(Request $request)
    {
        $startDate = $request->query('start_date', now()->subDays(30)->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        $wastage = \App\Models\MaterialWastage::with(['material', 'recorder'])
            ->whereBetween('occurred_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->get()
            ->map(function ($w) {
                return [
                    'date'        => $w->occurred_at,
                    'material'    => $w->material?->name ?? 'Material',
                    'quantity'    => (float) $w->quantity,
                    'cost'        => round(((float) $w->quantity) * ((float) ($w->material->standard_cost ?? 0)), 2),
                    'reason'      => $w->reason,
                    'recorded_by' => $w->recorder?->name ?? 'System',
                ];
            });

        if ($request->query('export') === 'csv') {
            return $this->exportCsv($wastage->toArray(), 'wastage_report.csv');
        }

        return response()->json(['success' => true, 'data' => $wastage]);
    }

    public function payroll(Request $request)
    {
        $startDate = $request->query('start_date', now()->subDays(30)->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        $payroll = \App\Models\WorkerSalaryRecord::with('worker')
            ->whereBetween('period_start', [$startDate, $endDate])
            ->get()
            ->map(function ($p) {
                return [
                    'worker'      => $p->worker?->name ?? 'Worker',
                    'period'      => $p->period_start . ' to ' . $p->period_end,
                    'base_salary' => (float) ($p->gross_salary ?? 0),
                    'gross_salary'=> (float) ($p->gross_salary ?? 0),
                    'deductions'  => (float) ($p->deductions ?? 0),
                    'net_salary'  => (float) ($p->net_salary ?? 0),
                    'status'      => $p->status,
                ];
            });

        if ($request->query('export') === 'csv') {
            return $this->exportCsv($payroll->toArray(), 'payroll_register.csv');
        }

        return response()->json(['success' => true, 'data' => $payroll]);
    }

    public function profitability(Request $request)
    {
        $startDate = $request->query('start_date', now()->subDays(30)->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());
        $locationId = $request->query('location_id');

        $query = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->leftJoin('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
            ->leftJoin('products', 'product_variants.product_id', '=', 'products.id')
            ->whereNull('orders.deleted_at')
            ->whereBetween('orders.created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])
            ->where('orders.payment_status', 'paid');

        if ($locationId) {
            $query->where('orders.location_id', $locationId);
        }

        $items = $query->select(
            'product_variants.id as variant_id',
            'product_variants.sku as sku',
            'products.name as product_name',
            'product_variants.size',
            'product_variants.color',
            DB::raw('SUM(order_items.quantity) as units_sold'),
            DB::raw('SUM(order_items.line_total - COALESCE(order_items.discount, 0)) as gross_revenue'),
            DB::raw('SUM(order_items.quantity * COALESCE(NULLIF(order_items.cost_at_sale, 0), NULLIF(product_variants.cost_price, 0), NULLIF(products.cost_price, 0), 0)) as total_cogs'),
            DB::raw('SUM(order_items.line_total - COALESCE(order_items.discount, 0)) - SUM(order_items.quantity * COALESCE(NULLIF(order_items.cost_at_sale, 0), NULLIF(product_variants.cost_price, 0), NULLIF(products.cost_price, 0), 0)) as gross_profit')
        )
        ->groupBy('product_variants.id', 'product_variants.sku', 'products.name', 'product_variants.size', 'product_variants.color')
        ->orderByDesc('gross_profit')
        ->get()
        ->map(function ($row) {
            $revenue = (float) $row->gross_revenue;
            $profit  = (float) $row->gross_profit;
            $row->units_sold   = (int) $row->units_sold;
            $row->gross_revenue = round($revenue, 2);
            $row->total_cogs   = round((float) $row->total_cogs, 2);
            $row->gross_profit = round($profit, 2);
            $row->margin_pct   = $revenue > 0 ? round(($profit / $revenue) * 100, 2) : 0.0;
            return $row;
        });

        $totalRevenue = $items->sum('gross_revenue');
        $totalCogs    = $items->sum('total_cogs');
        $totalProfit  = $items->sum('gross_profit');
        $overallMargin = $totalRevenue > 0 ? round(($totalProfit / $totalRevenue) * 100, 2) : 0.0;

        $operatingExpenses = (float) \App\Models\Expense::whereDate('date', '>=', $startDate)
            ->whereDate('date', '<=', $endDate)
            ->sum('amount');
        $netProfit = round($totalProfit - $operatingExpenses, 2);
        $netMargin = $totalRevenue > 0 ? round(($netProfit / $totalRevenue) * 100, 2) : 0.0;

        if ($request->query('export') === 'csv') {
            return $this->exportCsv($items->toArray(), 'profitability_report.csv');
        }

        return response()->json([
            'success' => true,
            'data'    => [
                'items'   => $items,
                'summary' => [
                    'total_units_sold'   => $items->sum('units_sold'),
                    'total_revenue'      => round($totalRevenue, 2),
                    'total_cogs'         => round($totalCogs, 2),
                    'total_profit'       => round($totalProfit, 2),
                    'operating_expenses' => round($operatingExpenses, 2),
                    'net_profit'         => $netProfit,
                    'overall_margin'     => $overallMargin,
                    'net_margin'         => $netMargin,
                ]
            ]
        ]);
    }

    /**
     * GET /api/v1/reports/expenses
     * Comprehensive Universal Expenses Report (Summary, Category, Payment Method, Daily Breakdown, Itemized Entries & CSV).
     */
    public function expenses(Request $request)
    {
        $startDate = $request->query('start_date', now()->startOfMonth()->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        $query = \App\Models\Expense::with(['category', 'user'])
            ->whereDate('date', '>=', $startDate)
            ->whereDate('date', '<=', $endDate);

        if ($request->filled('category_id')) {
            $query->where('expense_category_id', $request->query('category_id'));
        }
        if ($request->filled('payment_method')) {
            $query->where('payment_method', $request->query('payment_method'));
        }
        if ($request->filled('status')) {
            if ($request->query('status') === 'due') {
                $query->whereRaw('COALESCE(paid_amount, amount) < amount');
            } elseif ($request->query('status') === 'paid') {
                $query->whereRaw('COALESCE(paid_amount, amount) >= amount');
            }
        }

        $records = $query->orderBy('date', 'desc')->orderBy('id', 'desc')->get();

        $totalAmount = 0.0;
        $totalPaid = 0.0;
        $totalDue = 0.0;

        $categoryMap = [];
        $methodMap = [];
        $dailyMap = [];
        $entries = [];

        foreach ($records as $exp) {
            $dateStr = $exp->date instanceof \Carbon\Carbon ? $exp->date->toDateString() : substr((string) $exp->date, 0, 10);
            $amt = round((float) $exp->amount, 2);
            $paid = $exp->paid_amount !== null ? round((float) $exp->paid_amount, 2) : $amt;
            $due = round(max(0.0, $amt - $paid), 2);
            $catId = (int) ($exp->expense_category_id ?? 0);
            $catName = $exp->category?->name ?? 'General Expense';
            $method = strtolower((string) ($exp->payment_method ?: 'cash'));

            $totalAmount += $amt;
            $totalPaid += $paid;
            $totalDue += $due;

            if (! isset($categoryMap[$catName])) {
                $categoryMap[$catName] = [
                    'category_id'  => $catId,
                    'name'         => $catName,
                    'total_amount' => 0.0,
                    'total_paid'   => 0.0,
                    'total_due'    => 0.0,
                    'entry_count'  => 0,
                ];
            }
            $categoryMap[$catName]['total_amount'] = round($categoryMap[$catName]['total_amount'] + $amt, 2);
            $categoryMap[$catName]['total_paid'] = round($categoryMap[$catName]['total_paid'] + $paid, 2);
            $categoryMap[$catName]['total_due'] = round($categoryMap[$catName]['total_due'] + $due, 2);
            $categoryMap[$catName]['entry_count']++;

            if (! isset($methodMap[$method])) {
                $methodMap[$method] = [
                    'method'       => $method,
                    'total_amount' => 0.0,
                    'total_paid'   => 0.0,
                    'entry_count'  => 0,
                ];
            }
            $methodMap[$method]['total_amount'] = round($methodMap[$method]['total_amount'] + $amt, 2);
            $methodMap[$method]['total_paid'] = round($methodMap[$method]['total_paid'] + $paid, 2);
            $methodMap[$method]['entry_count']++;

            if (! isset($dailyMap[$dateStr])) {
                $dailyMap[$dateStr] = [
                    'date'         => $dateStr,
                    'entry_count'  => 0,
                    'total_amount' => 0.0,
                    'total_paid'   => 0.0,
                    'total_due'    => 0.0,
                ];
            }
            $dailyMap[$dateStr]['entry_count']++;
            $dailyMap[$dateStr]['total_amount'] = round($dailyMap[$dateStr]['total_amount'] + $amt, 2);
            $dailyMap[$dateStr]['total_paid'] = round($dailyMap[$dateStr]['total_paid'] + $paid, 2);
            $dailyMap[$dateStr]['total_due'] = round($dailyMap[$dateStr]['total_due'] + $due, 2);

            $entries[] = [
                'id'             => $exp->id,
                'date'           => $dateStr,
                'category_id'    => $catId,
                'category_name'  => $catName,
                'title'          => $exp->title ?: ($exp->notes ?: $catName),
                'quantity'       => (float) ($exp->quantity ?? 1),
                'unit_rate'      => $exp->unit_rate !== null ? (float) $exp->unit_rate : $amt,
                'amount'         => $amt,
                'paid_amount'    => $paid,
                'due_amount'     => $due,
                'payment_method' => $method,
                'vendor_name'    => $exp->vendor_name,
                'reference_no'   => $exp->reference_no,
                'notes'          => $exp->notes,
                'recorded_by'    => $exp->user?->name ?? 'System',
            ];
        }

        $totalAmount = round($totalAmount, 2);
        $totalPaid = round($totalPaid, 2);
        $totalDue = round($totalDue, 2);

        $byCategory = array_values($categoryMap);
        usort($byCategory, fn ($a, $b) => $b['total_amount'] <=> $a['total_amount']);
        foreach ($byCategory as &$c) {
            $c['share_pct'] = $totalAmount > 0 ? round(($c['total_amount'] / $totalAmount) * 100, 1) : 0.0;
        }
        unset($c);

        $byMethod = array_values($methodMap);
        usort($byMethod, fn ($a, $b) => $b['total_amount'] <=> $a['total_amount']);
        foreach ($byMethod as &$m) {
            $m['share_pct'] = $totalAmount > 0 ? round(($m['total_amount'] / $totalAmount) * 100, 1) : 0.0;
        }
        unset($m);

        krsort($dailyMap);
        $daily = array_values($dailyMap);

        $daysCount = max(1, \Carbon\Carbon::parse($startDate)->diffInDays(\Carbon\Carbon::parse($endDate)) + 1);

        if ($request->query('export') === 'csv') {
            return $this->exportCsv($entries, "expenses_report_{$startDate}_to_{$endDate}.csv");
        }

        return response()->json([
            'success' => true,
            'data'    => [
                'summary' => [
                    'start_date'         => $startDate,
                    'end_date'           => $endDate,
                    'total_amount'       => $totalAmount,
                    'total_paid'         => $totalPaid,
                    'total_due'          => $totalDue,
                    'entry_count'        => count($entries),
                    'days_with_expenses' => count($daily),
                    'daily_average'      => round($totalAmount / $daysCount, 2),
                ],
                'by_category'       => $byCategory,
                'by_payment_method' => $byMethod,
                'daily'             => $daily,
                'entries'           => $entries,
            ],
        ]);
    }

    public function trialBalance(Request $request): JsonResponse
    {
        $asOf = $request->query('date', now()->toDateString());

        $accounts = DB::table('accounts')
            ->leftJoin('journal_entry_lines', 'accounts.id', '=', 'journal_entry_lines.account_id')
            ->leftJoin('journal_entries', 'journal_entry_lines.journal_entry_id', '=', 'journal_entries.id')
            ->where(function ($q) use ($asOf) {
                $q->whereNull('journal_entries.entry_date')
                  ->orWhere('journal_entries.entry_date', '<=', $asOf);
            })
            ->select(
                'accounts.id',
                'accounts.code',
                'accounts.name',
                'accounts.type',
                DB::raw('SUM(COALESCE(journal_entry_lines.debit, 0)) as total_debit'),
                DB::raw('SUM(COALESCE(journal_entry_lines.credit, 0)) as total_credit')
            )
            ->groupBy('accounts.id', 'accounts.code', 'accounts.name', 'accounts.type')
            ->orderBy('accounts.code')
            ->get()
            ->map(function ($acc) {
                $debit = (float) $acc->total_debit;
                $credit = (float) $acc->total_credit;
                $acc->total_debit = round($debit, 2);
                $acc->total_credit = round($credit, 2);
                $acc->balance = round($debit - $credit, 2);
                return $acc;
            });

        $totalDebit = $accounts->sum('total_debit');
        $totalCredit = $accounts->sum('total_credit');

        return response()->json([
            'success' => true,
            'data'    => [
                'as_of'        => $asOf,
                'accounts'     => $accounts,
                'total_debit'  => round($totalDebit, 2),
                'total_credit' => round($totalCredit, 2),
                'is_balanced'  => abs($totalDebit - $totalCredit) < 0.01,
            ]
        ]);
    }

    public function incomeStatement(Request $request): JsonResponse
    {
        $startDate = $request->query('start_date', now()->subDays(30)->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        $rows = DB::table('journal_entry_lines')
            ->join('journal_entries', 'journal_entry_lines.journal_entry_id', '=', 'journal_entries.id')
            ->join('accounts', 'journal_entry_lines.account_id', '=', 'accounts.id')
            ->whereBetween('journal_entries.entry_date', [$startDate, $endDate])
            ->whereIn('accounts.type', ['revenue', 'expense'])
            ->select(
                'accounts.id',
                'accounts.code',
                'accounts.name',
                'accounts.type',
                DB::raw('SUM(journal_entry_lines.credit - journal_entry_lines.debit) as revenue_net'),
                DB::raw('SUM(journal_entry_lines.debit - journal_entry_lines.credit) as expense_net')
            )
            ->groupBy('accounts.id', 'accounts.code', 'accounts.name', 'accounts.type')
            ->orderBy('accounts.code')
            ->get();

        $revenues = $rows->where('type', 'revenue')->values()->map(fn($r) => [
            'code' => $r->code, 'name' => $r->name, 'amount' => round((float)$r->revenue_net, 2)
        ]);

        $expenses = $rows->where('type', 'expense')->values()->map(fn($r) => [
            'code' => $r->code, 'name' => $r->name, 'amount' => round((float)$r->expense_net, 2)
        ]);

        $totalRevenue = $revenues->sum('amount');
        $totalExpense = $expenses->sum('amount');
        $netIncome    = $totalRevenue - $totalExpense;

        return response()->json([
            'success' => true,
            'data'    => [
                'period'        => ['start_date' => $startDate, 'end_date' => $endDate],
                'revenues'      => $revenues,
                'total_revenue' => round($totalRevenue, 2),
                'expenses'      => $expenses,
                'total_expense' => round($totalExpense, 2),
                'net_income'    => round($netIncome, 2),
            ]
        ]);
    }

    public function balanceSheet(Request $request): JsonResponse
    {
        $asOf = $request->query('date', now()->toDateString());

        $rows = DB::table('journal_entry_lines')
            ->join('journal_entries', 'journal_entry_lines.journal_entry_id', '=', 'journal_entries.id')
            ->join('accounts', 'journal_entry_lines.account_id', '=', 'accounts.id')
            ->where('journal_entries.entry_date', '<=', $asOf)
            ->select(
                'accounts.code',
                'accounts.name',
                'accounts.type',
                DB::raw('SUM(journal_entry_lines.debit - journal_entry_lines.credit) as asset_net'),
                DB::raw('SUM(journal_entry_lines.credit - journal_entry_lines.debit) as liability_equity_net')
            )
            ->groupBy('accounts.code', 'accounts.name', 'accounts.type')
            ->orderBy('accounts.code')
            ->get();

        $assets = $rows->where('type', 'asset')->values()->map(fn($r) => [
            'code' => $r->code, 'name' => $r->name, 'amount' => round((float)$r->asset_net, 2)
        ]);
        $liabilities = $rows->where('type', 'liability')->values()->map(fn($r) => [
            'code' => $r->code, 'name' => $r->name, 'amount' => round((float)$r->liability_equity_net, 2)
        ]);
        $equity = $rows->where('type', 'equity')->values()->map(fn($r) => [
            'code' => $r->code, 'name' => $r->name, 'amount' => round((float)$r->liability_equity_net, 2)
        ]);

        $totalAssets      = $assets->sum('amount');
        $totalLiabilities = $liabilities->sum('amount');
        $totalEquity      = $equity->sum('amount');

        return response()->json([
            'success' => true,
            'data'    => [
                'as_of'             => $asOf,
                'assets'            => $assets,
                'total_assets'      => round($totalAssets, 2),
                'liabilities'       => $liabilities,
                'total_liabilities' => round($totalLiabilities, 2),
                'equity'            => $equity,
                'total_equity'      => round($totalEquity, 2),
                'is_balanced'       => abs($totalAssets - ($totalLiabilities + $totalEquity)) < 0.01,
            ]
        ]);
    }

    public function cashFlow(Request $request): JsonResponse
    {
        $startDate = $request->query('start_date', now()->subDays(30)->toDateString());
        $endDate = $request->query('end_date', now()->toDateString());

        // Cash In: Actual payments received for orders
        $cashInQuery = \App\Models\Payment::where('status', 'completed')
            ->whereBetween('created_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59']);
        $cashInTotal = (float) $cashInQuery->sum('amount');

        // Cash Out: Actual Supplier Payments, Paid Salaries, Paid Manual Expenses, Refunds
        $supplierPayments = (float) \App\Models\SupplierPayment::whereBetween('paid_at', [$startDate, $endDate])->sum('amount');
        $payrollDisbursed = (float) \App\Models\WorkerSalaryRecord::where('status', 'paid')
            ->whereBetween('paid_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])->sum('net_salary');
        // Exclude REFUND-RET-* auto-expenses here so customer refunds are counted once under $customerRefunds
        $manualExpenses   = (float) \App\Models\Expense::whereBetween('date', [$startDate, $endDate])
            ->where(function ($q) {
                $q->whereNull('reference_no')->orWhere('reference_no', 'not like', 'REFUND-RET-%');
            })
            ->sum('amount');
        $customerRefunds  = (float) \App\Models\OrderReturn::where('status', 'refunded')
            ->whereBetween('updated_at', [$startDate . ' 00:00:00', $endDate . ' 23:59:59'])->sum('refund_amount');

        $totalCashOut = $supplierPayments + $payrollDisbursed + $manualExpenses + $customerRefunds;
        $netCashFlow  = $cashInTotal - $totalCashOut;

        return response()->json([
            'success' => true,
            'data'    => [
                'period'            => ['start_date' => $startDate, 'end_date' => $endDate],
                'cash_in'           => [
                    'order_payments' => round($cashInTotal, 2),
                    'total'          => round($cashInTotal, 2),
                ],
                'cash_out'          => [
                    'supplier_payments' => round($supplierPayments, 2),
                    'payroll_disbursed' => round($payrollDisbursed, 2),
                    'manual_expenses'   => round($manualExpenses, 2),
                    'customer_refunds'  => round($customerRefunds, 2),
                    'total'             => round($totalCashOut, 2),
                ],
                'net_cash_flow'     => round($netCashFlow, 2),
            ]
        ]);
    }

    private function exportCsv(array $data, string $filename)
    {
        if (empty($data)) {
            return response()->json(['message' => 'No data to export'], 404);
        }

        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename={$filename}",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $callback = function() use($data) {
            $file = fopen('php://output', 'w');
            fputcsv($file, array_keys((array)$data[0]));
            foreach ($data as $row) {
                fputcsv($file, array_values((array)$row));
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
