<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\SupplierPayment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FinanceController extends Controller
{
    private const STARTER_EXPENSE_CATEGORIES = [
        'Stock & Product Purchase',
        'Marketing & Ads',
        'Packaging & Supplies',
        'Courier & Delivery',
        'Shop Rent',
        'Utilities & Internet',
        'Staff Salary & Allowance',
        'Office & Miscellaneous',
    ];

    private function ensureStarterExpenseCategories(): void
    {
        if (ExpenseCategory::count() === 0) {
            foreach (self::STARTER_EXPENSE_CATEGORIES as $name) {
                ExpenseCategory::firstOrCreate(['name' => $name]);
            }
        }
    }

    public function getExpenseCategories(): JsonResponse
    {
        $this->ensureStarterExpenseCategories();

        return response()->json([
            'success' => true,
            'data'    => ExpenseCategory::orderBy('name')->get()
        ]);
    }

    public function createExpenseCategory(Request $request): JsonResponse
    {
        $data = $request->validate(['name' => 'required|string|max:255']);
        $category = ExpenseCategory::firstOrCreate(['name' => trim($data['name'])]);
        return response()->json(['success' => true, 'data' => $category], 201);
    }

    public function getExpenses(Request $request): JsonResponse
    {
        $query = Expense::with(['category', 'user']);

        if ($request->filled('category_id')) {
            $query->where('expense_category_id', $request->category_id);
        }
        if ($request->filled('payment_method')) {
            $query->where('payment_method', $request->payment_method);
        }
        if ($request->filled('start_date') && $request->filled('end_date')) {
            $query->whereBetween('date', [$request->start_date, $request->end_date]);
        } elseif ($request->filled('date')) {
            $query->whereDate('date', $request->date);
        }
        if ($request->filled('search')) {
            $term = '%' . trim((string) $request->search) . '%';
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', $term)
                  ->orWhere('notes', 'like', $term)
                  ->orWhere('vendor_name', 'like', $term)
                  ->orWhere('reference_no', 'like', $term)
                  ->orWhereHas('category', fn ($cq) => $cq->where('name', 'like', $term));
            });
        }
        if ($request->filled('status')) {
            if ($request->status === 'due') {
                $query->whereRaw('COALESCE(paid_amount, amount) < amount');
            } elseif ($request->status === 'paid') {
                $query->whereRaw('COALESCE(paid_amount, amount) >= amount');
            }
        }

        $perPage = min(500, max(10, (int) $request->query('per_page', 50)));
        $expenses = $query->orderBy('date', 'desc')->orderBy('id', 'desc')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data'    => $expenses->items(),
            'meta'    => [
                'current_page' => $expenses->currentPage(),
                'last_page'    => $expenses->lastPage(),
                'total'        => $expenses->total(),
            ]
        ]);
    }

    public function getMonthlyExpenseLedger(Request $request): JsonResponse
    {
        $this->ensureStarterExpenseCategories();

        $year = (int) $request->query('year', now()->year);
        $month = (int) $request->query('month', now()->month);
        if ($month < 1 || $month > 12) {
            $month = now()->month;
        }
        if ($year < 2000 || $year > 2100) {
            $year = now()->year;
        }

        $startOfMonth = \Carbon\Carbon::create($year, $month, 1)->startOfDay();
        $endOfMonth = $startOfMonth->copy()->endOfMonth();
        $daysInMonth = $startOfMonth->daysInMonth;
        $todayStr = now()->toDateString();

        $query = Expense::with(['category', 'user'])
            ->whereBetween('date', [$startOfMonth->toDateString(), $endOfMonth->toDateString()]);

        if ($request->filled('category_id')) {
            $query->where('expense_category_id', $request->category_id);
        }
        if ($request->filled('payment_method')) {
            $query->where('payment_method', $request->payment_method);
        }
        if ($request->filled('search')) {
            $term = '%' . trim((string) $request->search) . '%';
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', $term)
                  ->orWhere('notes', 'like', $term)
                  ->orWhere('vendor_name', 'like', $term)
                  ->orWhere('reference_no', 'like', $term)
                  ->orWhereHas('category', fn ($cq) => $cq->where('name', 'like', $term));
            });
        }

        $monthExpenses = $query->orderBy('date', 'asc')->orderBy('id', 'asc')->get();

        // Group entries by YYYY-MM-DD
        $grouped = [];
        $categoryTotals = [];
        foreach ($monthExpenses as $exp) {
            $dateKey = $exp->date instanceof \Carbon\Carbon ? $exp->date->toDateString() : substr((string) $exp->date, 0, 10);
            $grouped[$dateKey][] = $exp;

            $catName = $exp->category?->name ?? 'Uncategorized';
            $categoryTotals[$catName] = round(($categoryTotals[$catName] ?? 0) + (float) $exp->amount, 2);
        }
        arsort($categoryTotals);

        $dailyBreakdown = [];
        $runningTotal = 0.0;
        $monthTotal = 0.0;
        $monthPaid = 0.0;
        $monthDue = 0.0;

        for ($day = 1; $day <= $daysInMonth; $day++) {
            $carbonDay = \Carbon\Carbon::create($year, $month, $day);
            $dateKey = $carbonDay->toDateString();
            $dayEntries = $grouped[$dateKey] ?? [];

            $dayTotal = 0.0;
            $dayPaid = 0.0;
            $dayDue = 0.0;
            $dayQty = 0.0;

            foreach ($dayEntries as $e) {
                $amt = (float) $e->amount;
                $paid = $e->paid_amount !== null ? (float) $e->paid_amount : $amt;
                $due = max(0.0, round($amt - $paid, 2));

                $dayTotal += $amt;
                $dayPaid += $paid;
                $dayDue += $due;
                $dayQty += (float) ($e->quantity ?? 1);
            }

            $dayTotal = round($dayTotal, 2);
            $dayPaid = round($dayPaid, 2);
            $dayDue = round($dayDue, 2);
            $runningTotal = round($runningTotal + $dayTotal, 2);

            $monthTotal = round($monthTotal + $dayTotal, 2);
            $monthPaid = round($monthPaid + $dayPaid, 2);
            $monthDue = round($monthDue + $dayDue, 2);

            $dailyBreakdown[] = [
                'date'           => $dateKey,
                'day_number'     => $day,
                'day_name'       => $carbonDay->format('D'),
                'is_today'       => $dateKey === $todayStr,
                'entry_count'    => count($dayEntries),
                'total_quantity' => round($dayQty, 2),
                'total_amount'   => $dayTotal,
                'paid_amount'    => $dayPaid,
                'due_amount'     => $dayDue,
                'running_total'  => $runningTotal,
                'entries'        => $dayEntries,
            ];
        }

        // Today's global totals (regardless of selected month)
        $todayExpenses = Expense::whereDate('date', $todayStr)->get();
        $todayTotal = round((float) $todayExpenses->sum('amount'), 2);
        $todayCount = $todayExpenses->count();

        $categoryBreakdown = [];
        foreach ($categoryTotals as $name => $total) {
            $categoryBreakdown[] = ['name' => $name, 'total' => $total];
        }

        return response()->json([
            'success' => true,
            'data'    => [
                'year'               => $year,
                'month'              => $month,
                'days_in_month'      => $daysInMonth,
                'summary'            => [
                    'today_total'        => $todayTotal,
                    'today_count'        => $todayCount,
                    'month_total'        => $monthTotal,
                    'month_paid'         => $monthPaid,
                    'month_due'          => $monthDue,
                    'entry_count'        => $monthExpenses->count(),
                    'category_breakdown' => $categoryBreakdown,
                ],
                'daily_breakdown'    => $dailyBreakdown,
            ],
        ]);
    }

    private function postExpenseJournal(Expense $expense, int $userId): void
    {
        try {
            $accountingService = app(\App\Services\AccountingService::class);
            $expAccId = $accountingService->getAccountIdByCode('5040');
            $method = strtolower((string) ($expense->payment_method ?? 'cash'));
            $cashCode = in_array($method, ['bank_transfer', 'card']) ? '1020' : '1010';
            $cashAccId = $accountingService->getAccountIdByCode($cashCode);

            $total = round((float) $expense->amount, 2);
            $paid = $expense->paid_amount !== null ? round((float) $expense->paid_amount, 2) : $total;
            $paid = max(0.0, min($paid, $total));
            $due = round(max(0.0, $total - $paid), 2);

            if ($total <= 0) {
                return;
            }

            $label = $expense->title ?: "Expense #{$expense->id}";
            $lines = [
                ['account_id' => $expAccId, 'debit' => $total, 'credit' => 0.0, 'memo' => "Expense: {$label}"],
            ];
            if ($paid > 0) {
                $lines[] = ['account_id' => $cashAccId, 'debit' => 0.0, 'credit' => $paid, 'memo' => "Paid ({$method}) for {$label}"];
            }
            if ($due > 0) {
                $apAccId = $accountingService->getAccountIdByCode('2010');
                $lines[] = ['account_id' => $apAccId, 'debit' => 0.0, 'credit' => $due, 'memo' => "Payable due for {$label}"];
            }

            $entryDate = $expense->date instanceof \Carbon\Carbon
                ? $expense->date->toDateString()
                : substr((string) $expense->date, 0, 10);

            $accountingService->postEntry(
                entryDate: $entryDate,
                lines: $lines,
                referenceType: Expense::class,
                referenceId: $expense->id,
                notes: "Daily Expense: {$label}",
                createdBy: $userId
            );
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("Ledger error for expense #{$expense->id}: {$e->getMessage()}");
        }
    }

    private function removeExpenseJournals(Expense $expense): void
    {
        try {
            if (\Illuminate\Support\Facades\Schema::hasTable('journal_entries')) {
                $ids = \Illuminate\Support\Facades\DB::table('journal_entries')
                    ->where('reference_type', Expense::class)
                    ->where('reference_id', $expense->id)
                    ->pluck('id');
                if ($ids->isNotEmpty()) {
                    if (\Illuminate\Support\Facades\Schema::hasTable('journal_entry_lines')) {
                        \Illuminate\Support\Facades\DB::table('journal_entry_lines')->whereIn('journal_entry_id', $ids)->delete();
                    }
                    \Illuminate\Support\Facades\DB::table('journal_entries')->whereIn('id', $ids)->delete();
                }
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("Failed to clear journal entries for expense #{$expense->id}: {$e->getMessage()}");
        }
    }

    public function storeExpense(Request $request): JsonResponse
    {
        $this->ensureStarterExpenseCategories();

        $data = $request->validate([
            'expense_category_id' => 'nullable|exists:expense_categories,id',
            'category_name'       => 'nullable|string|max:255',
            'title'               => 'nullable|string|max:255',
            'quantity'            => 'nullable|numeric|min:0.01',
            'unit_rate'           => 'nullable|numeric|min:0',
            'amount'              => 'nullable|numeric|min:0',
            'paid_amount'         => 'nullable|numeric|min:0',
            'payment_method'      => 'nullable|string|max:50',
            'vendor_name'         => 'nullable|string|max:150',
            'reference_no'        => 'nullable|string|max:100',
            'date'                => 'required|date',
            'notes'               => 'nullable|string',
        ]);

        // Resolve or auto-create category universally
        if (! empty($data['category_name'])) {
            $category = ExpenseCategory::firstOrCreate(['name' => trim($data['category_name'])]);
            $data['expense_category_id'] = $category->id;
        } elseif (empty($data['expense_category_id'])) {
            $fallback = ExpenseCategory::firstOrCreate(['name' => 'Office & Miscellaneous']);
            $data['expense_category_id'] = $fallback->id;
        }
        unset($data['category_name']);

        $qty = isset($data['quantity']) && $data['quantity'] !== null ? (float) $data['quantity'] : 1.0;
        $rate = isset($data['unit_rate']) && $data['unit_rate'] !== null ? (float) $data['unit_rate'] : null;

        if (! isset($data['amount']) || $data['amount'] === null) {
            if ($rate !== null) {
                $data['amount'] = round($qty * $rate, 2);
            } else {
                return response()->json([
                    'success' => false,
                    'message' => 'Please enter an expense amount or quantity × unit rate.',
                ], 422);
            }
        }

        $totalAmount = round((float) $data['amount'], 2);
        $paidAmount = isset($data['paid_amount']) && $data['paid_amount'] !== null
            ? round(min($totalAmount, max(0.0, (float) $data['paid_amount'])), 2)
            : $totalAmount;

        $data['quantity'] = $qty;
        $data['unit_rate'] = $rate ?? ($qty > 0 ? round($totalAmount / $qty, 2) : $totalAmount);
        $data['amount'] = $totalAmount;
        $data['paid_amount'] = $paidAmount;
        $data['payment_method'] = ! empty($data['payment_method']) ? strtolower(trim($data['payment_method'])) : 'cash';
        $data['recorded_by'] = $request->user()->id;

        $expense = Expense::create($data);
        $this->postExpenseJournal($expense, $request->user()->id);

        return response()->json([
            'success' => true,
            'data'    => $expense->load(['category', 'user']),
        ], 201);
    }

    public function updateExpense(Request $request, Expense $expense): JsonResponse
    {
        $data = $request->validate([
            'expense_category_id' => 'nullable|exists:expense_categories,id',
            'category_name'       => 'nullable|string|max:255',
            'title'               => 'nullable|string|max:255',
            'quantity'            => 'nullable|numeric|min:0.01',
            'unit_rate'           => 'nullable|numeric|min:0',
            'amount'              => 'required|numeric|min:0',
            'paid_amount'         => 'nullable|numeric|min:0',
            'payment_method'      => 'nullable|string|max:50',
            'vendor_name'         => 'nullable|string|max:150',
            'reference_no'        => 'nullable|string|max:100',
            'date'                => 'required|date',
            'notes'               => 'nullable|string',
        ]);

        if (! empty($data['category_name'])) {
            $category = ExpenseCategory::firstOrCreate(['name' => trim($data['category_name'])]);
            $data['expense_category_id'] = $category->id;
        } elseif (empty($data['expense_category_id'])) {
            $data['expense_category_id'] = $expense->expense_category_id;
        }
        unset($data['category_name']);

        $totalAmount = round((float) $data['amount'], 2);
        $paidAmount = array_key_exists('paid_amount', $data) && $data['paid_amount'] !== null
            ? round(min($totalAmount, max(0.0, (float) $data['paid_amount'])), 2)
            : ($expense->paid_amount !== null ? min($totalAmount, (float) $expense->paid_amount) : $totalAmount);

        $data['amount'] = $totalAmount;
        $data['paid_amount'] = $paidAmount;
        if (isset($data['payment_method']) && $data['payment_method'] !== null) {
            $data['payment_method'] = strtolower(trim($data['payment_method']));
        }

        $expense->update($data);

        // Re-sync double-entry journal for updated expense
        $this->removeExpenseJournals($expense);
        $this->postExpenseJournal($expense->fresh(), $request->user()->id);

        return response()->json(['success' => true, 'data' => $expense->load(['category', 'user'])]);
    }

    public function destroyExpense(Expense $expense): JsonResponse
    {
        $this->removeExpenseJournals($expense);
        $expense->delete();
        return response()->json(['success' => true, 'message' => 'Expense deleted successfully']);
    }

    public function deleteExpenseCategory(ExpenseCategory $category): JsonResponse
    {
        $category->delete();
        return response()->json(['success' => true, 'message' => 'Category deleted successfully']);
    }

    public function getSupplierPayments(Request $request): JsonResponse
    {
        $query = SupplierPayment::with(['supplier', 'user']);

        if ($request->has('supplier_id')) {
            $query->where('supplier_id', $request->supplier_id);
        }

        $payments = $query->orderBy('paid_at', 'desc')->paginate(20);

        return response()->json([
            'success' => true,
            'data'    => $payments->items(),
            'meta'    => [
                'current_page' => $payments->currentPage(),
                'last_page'    => $payments->lastPage(),
                'total'        => $payments->total(),
            ]
        ]);
    }

    public function storeSupplierPayment(Request $request): JsonResponse
    {
        $data = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'amount'      => 'required|numeric|min:0',
            'method'      => 'required|string|max:255',
            'paid_at'     => 'required|date',
        ]);

        $data['recorded_by'] = $request->user()->id;
        $payment = SupplierPayment::create($data);

        // Post ledger entry: Debit AP (2010), Credit Cash/Bank (1010/1020)
        try {
            $accountingService = app(\App\Services\AccountingService::class);
            $apAccId = $accountingService->getAccountIdByCode('2010');
            $cashAccCode = in_array(strtolower($data['method']), ['bank_transfer', 'card']) ? '1020' : '1010';
            $cashAccId = $accountingService->getAccountIdByCode($cashAccCode);

            $accountingService->postEntry(
                entryDate: $data['paid_at'],
                lines: [
                    ['account_id' => $apAccId, 'debit' => $data['amount'], 'credit' => 0.0, 'memo' => "Payment to Supplier #{$data['supplier_id']}"],
                    ['account_id' => $cashAccId, 'debit' => 0.0, 'credit' => $data['amount'], 'memo' => "Cash outflow for Supplier payment"],
                ],
                referenceType: SupplierPayment::class,
                referenceId: $payment->id,
                notes: "Supplier Payment Disbursed",
                createdBy: $request->user()->id
            );
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("Ledger error for supplier payment #{$payment->id}: {$e->getMessage()}");
        }

        return response()->json(['success' => true, 'data' => $payment], 201);
    }

    public function getSummary(Request $request): JsonResponse
    {
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');

        // Sales Revenue (All active/delivered orders — excludes cancelled, returned, refunded)
        $ordersQuery = \App\Models\Order::where(function($q) {
            $q->whereNull('status')->orWhereNotIn('status', ['cancelled', 'returned', 'refunded']);
        });
        if ($startDate && $endDate) {
            $ordersQuery->whereBetween('created_at', [$startDate, $endDate]);
        }
        $totalRevenue = (float) $ordersQuery->sum('grand_total');

        // E-Commerce (Online) vs Offline (POS) Revenue Breakdown
        $onlineQuery = (clone $ordersQuery)->where(function($q) {
            $q->whereNull('channel')->orWhere('channel', '!=', 'pos');
        });
        $onlineRevenue = (float) $onlineQuery->sum('grand_total');
        $onlineCount = $onlineQuery->count();

        $posQuery = (clone $ordersQuery)->where('channel', 'pos');
        $posRevenue = (float) $posQuery->sum('grand_total');
        $posCount = $posQuery->count();

        // Paid Revenue vs Pending Receivables
        $paidRevenue = (float) (clone $ordersQuery)->where('payment_status', 'paid')->sum('grand_total');
        $pendingReceivables = (float) (clone $ordersQuery)->whereIn('payment_status', ['unpaid', 'partially_paid'])->sum('grand_total');

        // Payroll & Worker Daily Advances/Earnings
        $payrollPaid = 0.0;
        $payrollPending = 0.0;
        if (\Illuminate\Support\Facades\Schema::hasTable('worker_salary_records')) {
            $salaryDateCol = \Illuminate\Support\Facades\Schema::hasColumn('worker_salary_records', 'paid_at')
                ? 'paid_at'
                : 'created_at';
            $payrollPaidQuery = \App\Models\WorkerSalaryRecord::where('status', 'paid');
            $payrollPendingQuery = \App\Models\WorkerSalaryRecord::where('status', 'pending');
            if ($startDate && $endDate) {
                $payrollPaidQuery->whereBetween($salaryDateCol, [$startDate, $endDate]);
                $payrollPendingQuery->whereBetween('created_at', [$startDate, $endDate]);
            }
            $payrollPaid = (float) $payrollPaidQuery->sum('net_salary');
            $payrollPending = (float) $payrollPendingQuery->sum('net_salary');
        }

        if (\Illuminate\Support\Facades\Schema::hasTable('worker_daily_logs')) {
            $dailyLogQuery = \Illuminate\Support\Facades\DB::table('worker_daily_logs');
            if ($startDate && $endDate) {
                $dailyLogQuery->whereBetween('date', [substr($startDate, 0, 10), substr($endDate, 0, 10)]);
            }
            $maxExpr = 'CASE WHEN COALESCE(advance_taken, 0) > COALESCE(earned_amount, 0) THEN COALESCE(advance_taken, 0) ELSE COALESCE(earned_amount, 0) END';
            $dailyLogSum = (float) $dailyLogQuery->sum(\Illuminate\Support\Facades\DB::raw($maxExpr));
            $payrollPaid = max($payrollPaid, $dailyLogSum);
        }

        // Material Costs (Purchase Orders)
        $poQuery = \App\Models\MaterialPurchaseOrder::whereIn('status', ['received', 'partially_received', 'approved']);
        if ($startDate && $endDate) {
            $poQuery->whereBetween('created_at', [$startDate, $endDate]);
        }
        $materialCosts = (float) $poQuery->sum('total');

        // Supplier Cash Payments
        $supplierPaymentCosts = 0;
        if (\Illuminate\Support\Facades\Schema::hasTable('supplier_payments')) {
            $spQuery = SupplierPayment::query();
            if ($startDate && $endDate) {
                $spQuery->whereBetween('paid_at', [$startDate, $endDate]);
            }
            $supplierPaymentCosts = (float) $spQuery->sum('amount');
        }

        // Manual Operating Expenses (Total, Paid & Due)
        $expenseQuery = Expense::query();
        if ($startDate && $endDate) {
            $expenseQuery->whereDate('date', '>=', substr($startDate, 0, 10))
                         ->whereDate('date', '<=', substr($endDate, 0, 10));
        }
        $manualExpenses = round((float) (clone $expenseQuery)->sum('amount'), 2);
        $manualExpensesPaid = round((float) (clone $expenseQuery)->sum(\Illuminate\Support\Facades\DB::raw('COALESCE(paid_amount, amount)')), 2);
        $manualExpensesDue = round(max(0.0, $manualExpenses - $manualExpensesPaid), 2);

        // Cost of Goods Sold (COGS)
        $cogsQuery = \Illuminate\Support\Facades\DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->leftJoin('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
            ->leftJoin('products', 'product_variants.product_id', '=', 'products.id')
            ->whereNull('orders.deleted_at')
            ->whereNotIn('orders.status', ['cancelled', 'returned', 'refunded']);
        if ($startDate && $endDate) {
            $cogsQuery->whereBetween('orders.created_at', [$startDate, $endDate]);
        }
        $totalCogs = (float) $cogsQuery->sum(\Illuminate\Support\Facades\DB::raw('order_items.quantity * COALESCE(NULLIF(order_items.cost_at_sale, 0), NULLIF(product_variants.cost_price, 0), NULLIF(products.cost_price, 0), 0)'));

        $totalCosts = $payrollPaid + $materialCosts + $supplierPaymentCosts + $manualExpenses;
        $netProfit = round($totalRevenue - $totalCogs - $totalCosts, 2);

        return response()->json([
            'success' => true,
            'data' => [
                'total_revenue'      => $totalRevenue,
                'online_revenue'     => $onlineRevenue,
                'pos_revenue'        => $posRevenue,
                'online_order_count' => $onlineCount,
                'pos_order_count'    => $posCount,
                'paid_revenue'       => $paidRevenue,
                'pending_receivables'=> $pendingReceivables,
                'payroll_paid'       => $payrollPaid,
                'payroll_pending'    => $payrollPending,
                'material_costs'     => $materialCosts,
                'supplier_payments'  => $supplierPaymentCosts,
                'manual_expenses'      => $manualExpenses,
                'manual_expenses_paid' => $manualExpensesPaid,
                'manual_expenses_due'  => $manualExpensesDue,
                'total_cogs'         => $totalCogs,
                'total_costs'        => $totalCosts,
                'net_profit'         => $netProfit,
            ]
        ]);
    }

    public function getDailyLedger(Request $request): JsonResponse
    {
        $type = $request->query('type', 'earnings'); // 'earnings', 'ecommerce', 'pos', or 'expenses'

        if ($type === 'ecommerce') {
            $sales = \App\Models\Order::where('payment_status', 'paid')
                ->where(function($q) {
                    $q->whereNull('channel')->orWhere('channel', 'online');
                })
                ->select(
                    \Illuminate\Support\Facades\DB::raw('DATE(created_at) as date'),
                    \Illuminate\Support\Facades\DB::raw('COUNT(*) as total_orders'),
                    \Illuminate\Support\Facades\DB::raw('SUM(grand_total) as total_amount')
                )
                ->groupBy(\Illuminate\Support\Facades\DB::raw('DATE(created_at)'))
                ->orderBy('date', 'desc')
                ->paginate(20);

            return response()->json([
                'success' => true,
                'type' => 'ecommerce',
                'data' => $sales->items(),
                'meta' => [
                    'current_page' => $sales->currentPage(),
                    'last_page' => $sales->lastPage(),
                    'total' => $sales->total(),
                ]
            ]);
        } elseif ($type === 'pos') {
            $sales = \App\Models\Order::where('payment_status', 'paid')
                ->where('channel', 'pos')
                ->select(
                    \Illuminate\Support\Facades\DB::raw('DATE(created_at) as date'),
                    \Illuminate\Support\Facades\DB::raw('COUNT(*) as total_orders'),
                    \Illuminate\Support\Facades\DB::raw('SUM(grand_total) as total_amount')
                )
                ->groupBy(\Illuminate\Support\Facades\DB::raw('DATE(created_at)'))
                ->orderBy('date', 'desc')
                ->paginate(20);

            return response()->json([
                'success' => true,
                'type' => 'pos',
                'data' => $sales->items(),
                'meta' => [
                    'current_page' => $sales->currentPage(),
                    'last_page' => $sales->lastPage(),
                    'total' => $sales->total(),
                ]
            ]);
        } elseif ($type === 'earnings') {
            $earnings = \App\Models\Order::where('payment_status', 'paid')
                ->select(
                    \Illuminate\Support\Facades\DB::raw('DATE(created_at) as date'),
                    \Illuminate\Support\Facades\DB::raw('COUNT(*) as total_orders'),
                    \Illuminate\Support\Facades\DB::raw('SUM(grand_total) as total_amount')
                )
                ->groupBy(\Illuminate\Support\Facades\DB::raw('DATE(created_at)'))
                ->orderBy('date', 'desc')
                ->paginate(20);

            return response()->json([
                'success' => true,
                'type' => 'earnings',
                'data' => $earnings->items(),
                'meta' => [
                    'current_page' => $earnings->currentPage(),
                    'last_page' => $earnings->lastPage(),
                    'total' => $earnings->total(),
                ]
            ]);
        } else {
            // Expenses
            $expenses = Expense::with('category')
                ->select(
                    \Illuminate\Support\Facades\DB::raw('date as date'),
                    \Illuminate\Support\Facades\DB::raw('COUNT(*) as total_records'),
                    \Illuminate\Support\Facades\DB::raw('SUM(amount) as total_amount')
                )
                ->groupBy('date')
                ->orderBy('date', 'desc')
                ->paginate(20);

            return response()->json([
                'success' => true,
                'type' => 'expenses',
                'data' => $expenses->items(),
                'meta' => [
                    'current_page' => $expenses->currentPage(),
                    'last_page' => $expenses->lastPage(),
                    'total' => $expenses->total(),
                ]
            ]);
        }
    }
}

