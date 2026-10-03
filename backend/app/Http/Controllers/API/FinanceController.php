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
    public function getExpenseCategories(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data'    => ExpenseCategory::orderBy('name')->get()
        ]);
    }

    public function createExpenseCategory(Request $request): JsonResponse
    {
        $data = $request->validate(['name' => 'required|string|max:255']);
        $category = ExpenseCategory::create($data);
        return response()->json(['success' => true, 'data' => $category], 201);
    }

    public function getExpenses(Request $request): JsonResponse
    {
        $query = Expense::with(['category', 'user']);

        if ($request->has('category_id')) {
            $query->where('expense_category_id', $request->category_id);
        }
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('date', [$request->start_date, $request->end_date]);
        }

        $expenses = $query->orderBy('date', 'desc')->paginate(20);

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

    public function storeExpense(Request $request): JsonResponse
    {
        $data = $request->validate([
            'expense_category_id' => 'required|exists:expense_categories,id',
            'amount'              => 'required|numeric|min:0',
            'date'                => 'required|date',
            'notes'               => 'nullable|string',
        ]);

        $data['recorded_by'] = $request->user()->id;
        $expense = Expense::create($data);

        // Post ledger entry: Debit Operating Expense (5040), Credit Cash on Hand (1010)
        try {
            $accountingService = app(\App\Services\AccountingService::class);
            $expAccId = $accountingService->getAccountIdByCode('5040');
            $cashAccId = $accountingService->getAccountIdByCode('1010');

            $accountingService->postEntry(
                entryDate: $data['date'],
                lines: [
                    ['account_id' => $expAccId, 'debit' => $data['amount'], 'credit' => 0.0, 'memo' => "Manual expense #{$expense->id}"],
                    ['account_id' => $cashAccId, 'debit' => 0.0, 'credit' => $data['amount'], 'memo' => "Cash payment for expense #{$expense->id}"],
                ],
                referenceType: Expense::class,
                referenceId: $expense->id,
                notes: "Manual Expense Recorded",
                createdBy: $request->user()->id
            );
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("Ledger error for expense #{$expense->id}: {$e->getMessage()}");
        }

        return response()->json(['success' => true, 'data' => $expense], 201);
    }

    public function updateExpense(Request $request, Expense $expense): JsonResponse
    {
        $data = $request->validate([
            'expense_category_id' => 'required|exists:expense_categories,id',
            'amount'              => 'required|numeric|min:0',
            'date'                => 'required|date',
            'notes'               => 'nullable|string',
        ]);

        $expense->update($data);

        return response()->json(['success' => true, 'data' => $expense->load(['category', 'user'])]);
    }

    public function destroyExpense(Expense $expense): JsonResponse
    {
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

        $data['user_id'] = $request->user()->id;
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

        // Sales Revenue (All non-cancelled orders matching Dashboard logic)
        $ordersQuery = \App\Models\Order::where(function($q) {
            $q->whereNull('status')->orWhere('status', '!=', 'cancelled');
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
        $payrollPaidQuery = \App\Models\WorkerSalaryRecord::where('status', 'paid');
        $payrollPendingQuery = \App\Models\WorkerSalaryRecord::where('status', 'pending');
        if ($startDate && $endDate) {
            $payrollPaidQuery->whereBetween('disbursed_at', [$startDate, $endDate]);
            $payrollPendingQuery->whereBetween('created_at', [$startDate, $endDate]);
        }
        $payrollPaid = (float) $payrollPaidQuery->sum('net_salary');
        $payrollPending = (float) $payrollPendingQuery->sum('net_salary');

        if (\Illuminate\Support\Facades\Schema::hasTable('worker_daily_logs')) {
            $dailyLogQuery = \Illuminate\Support\Facades\DB::table('worker_daily_logs');
            if ($startDate && $endDate) {
                $dailyLogQuery->whereBetween('date', [substr($startDate, 0, 10), substr($endDate, 0, 10)]);
            }
            $dailyLogSum = (float) $dailyLogQuery->sum(\Illuminate\Support\Facades\DB::raw('GREATEST(COALESCE(advance_taken, 0), COALESCE(earned_amount, 0))'));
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

        // Manual Operating Expenses
        $expenseQuery = Expense::query();
        if ($startDate && $endDate) {
            $expenseQuery->whereBetween('date', [substr($startDate, 0, 10), substr($endDate, 0, 10)]);
        }
        $manualExpenses = (float) $expenseQuery->sum('amount');

        // Cost of Goods Sold (COGS)
        $cogsQuery = \Illuminate\Support\Facades\DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->leftJoin('product_variants', 'order_items.product_variant_id', '=', 'product_variants.id')
            ->leftJoin('products', 'product_variants.product_id', '=', 'products.id')
            ->where('orders.status', '!=', 'cancelled');
        if ($startDate && $endDate) {
            $cogsQuery->whereBetween('orders.created_at', [$startDate, $endDate]);
        }
        $totalCogs = (float) $cogsQuery->sum(\Illuminate\Support\Facades\DB::raw('order_items.quantity * COALESCE(order_items.cost_at_sale, product_variants.cost_price, products.cost_price, 0)'));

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
                'manual_expenses'    => $manualExpenses,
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

