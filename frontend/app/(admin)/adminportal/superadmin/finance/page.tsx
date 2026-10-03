"use client";

import { useState } from "react";
import {
  useExpenses,
  useCreateExpense,
  useExpenseCategories,
  useFinanceSummary,
  useDailyLedger,
} from "@/lib/hooks/useFinance";
import { formatCurrency } from "@/lib/utils";
import {
  Plus, Receipt, Loader2, Calendar, TrendingUp, DollarSign,
  Users, Package, Wallet, ArrowUpRight, ArrowDownRight, ChevronRight
} from "lucide-react";
import Link from "next/link";

export default function FinancePage() {
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"earnings" | "ecommerce" | "pos" | "expenses">("earnings");

  // Real-time Database P&L Summary Hook
  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = useFinanceSummary();

  const { data: expenses, isLoading: expensesLoading, refetch: refetchExpenses } = useExpenses({ page });
  const { data: categories } = useExpenseCategories();

  // Daily Aggregated Ledger Hook
  const { data: dailyLedgerData, isLoading: dailyLedgerLoading, refetch: refetchDailyLedger } = useDailyLedger({ type: activeTab, page });

  const createExpense = useCreateExpense();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    expense_category_id: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      await createExpense.mutateAsync({
        expense_category_id: Number(form.expense_category_id),
        amount: Number(form.amount),
        date: form.date,
        notes: form.notes,
      });
      setIsModalOpen(false);
      setForm({
        expense_category_id: "",
        amount: "",
        date: new Date().toISOString().split("T")[0],
        notes: "",
      });
      refetchSummary();
      refetchExpenses();
      refetchDailyLedger();
    } catch (e: any) {
      setFormError(
        e?.response?.data?.message || "Failed to add expense. Please try again."
      );
    }
  };

  const netProfit = summary?.net_profit ?? 0;
  const isNetProfitPositive = netProfit >= 0;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto min-w-0 pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Receipt className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Financial P&L Command Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">
              Real-time Profit & Loss Ledger: E-Commerce Storefront, Offline POS Showroom, Payroll, & Expenses
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setIsModalOpen(true)}
            className="admin-btn-primary flex items-center justify-center gap-2 shadow-lg shadow-primary/20 w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" /> + Add Operating Expense
          </button>
        </div>
      </div>

      {/* ── 📊 REAL LIVE DATABASE P&L SUMMARY CARDS ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3 lg:gap-4">
        {/* 1. Total Combined Sales Revenue */}
        <div className="admin-glass-card p-3 sm:p-3.5 lg:p-4 xl:p-5 border-emerald-500/20 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 truncate">Total Combined Revenue</p>
            <div className="p-1 sm:p-1.5 xl:p-2 rounded-lg sm:rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
              <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" />
            </div>
          </div>
          <h3 className="text-sm sm:text-base lg:text-lg xl:text-xl font-black text-white font-mono mt-1.5 sm:mt-2.5 truncate">
            {summaryLoading ? "..." : formatCurrency(summary?.total_revenue ?? 0)}
          </h3>
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-slate-400 mt-1">
            <span>Online: {formatCurrency(summary?.online_revenue ?? 0)}</span>
            <span>POS: {formatCurrency(summary?.pos_revenue ?? 0)}</span>
          </div>
        </div>

        {/* 2. Worker Payroll Expenses */}
        <div className="admin-glass-card p-3 sm:p-3.5 lg:p-4 xl:p-5 border-rose-500/20 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-rose-300 truncate">Payroll Disbursed</p>
            <div className="p-1 sm:p-1.5 xl:p-2 rounded-lg sm:rounded-xl bg-rose-500/10 text-rose-400 shrink-0">
              <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" />
            </div>
          </div>
          <h3 className="text-sm sm:text-base lg:text-lg xl:text-xl font-black text-rose-300 font-mono mt-1.5 sm:mt-2.5 truncate">
            {summaryLoading ? "..." : formatCurrency(summary?.payroll_paid ?? 0)}
          </h3>
          <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 truncate">Due: {formatCurrency(summary?.payroll_pending ?? 0)}</p>
        </div>

        {/* 3. Material Stock Expenses */}
        <div className="admin-glass-card p-3 sm:p-3.5 lg:p-4 xl:p-5 border-purple-500/20 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-purple-300 truncate">Raw Materials</p>
            <div className="p-1 sm:p-1.5 xl:p-2 rounded-lg sm:rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
              <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" />
            </div>
          </div>
          <h3 className="text-sm sm:text-base lg:text-lg xl:text-xl font-black text-purple-300 font-mono mt-1.5 sm:mt-2.5 truncate">
            {summaryLoading ? "..." : formatCurrency(summary?.material_costs ?? 0)}
          </h3>
          <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 truncate">Fabric stock & POs</p>
        </div>

        {/* 4. Operating Expenses */}
        <div className="admin-glass-card p-3 sm:p-3.5 lg:p-4 xl:p-5 border-amber-500/20 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-amber-300 truncate">Operating Expenses</p>
            <div className="p-1 sm:p-1.5 xl:p-2 rounded-lg sm:rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
              <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" />
            </div>
          </div>
          <h3 className="text-sm sm:text-base lg:text-lg xl:text-xl font-black text-amber-300 font-mono mt-1.5 sm:mt-2.5 truncate">
            {summaryLoading ? "..." : formatCurrency(summary?.manual_expenses ?? 0)}
          </h3>
          <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 truncate">Rent & shop bills</p>
        </div>

        {/* 5. Net Operating Profit */}
        <div className="admin-glass-card p-3 sm:p-3.5 lg:p-4 xl:p-5 border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 truncate">Net Profit</p>
            <div className={`p-1 sm:p-1.5 xl:p-2 rounded-lg sm:rounded-xl shrink-0 ${isNetProfitPositive ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"}`}>
              {isNetProfitPositive ? <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" /> : <ArrowDownRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" />}
            </div>
          </div>
          <h3 className={`text-sm sm:text-base lg:text-lg xl:text-xl font-black font-mono mt-1.5 sm:mt-2.5 truncate ${isNetProfitPositive ? "text-emerald-400" : "text-red-400"}`}>
            {summaryLoading ? "..." : formatCurrency(netProfit)}
          </h3>
          <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 truncate">Total Revenue − Expenses</p>
        </div>
      </div>

      {/* ── 📊 DUAL FINANCIAL LEDGER TAB BAR (EARNINGS, ECOMMERCE, POS, EXPENSES) ── */}
      <div className="bg-card border border-border/80 p-2 rounded-2xl flex items-center gap-2 overflow-x-auto scrollbar-none shadow-sm">
        <button
          onClick={() => { setActiveTab("earnings"); setPage(1); }}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === "earnings"
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 border border-emerald-400/30"
              : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground border border-border/50"
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Consolidated Sales ({summaryLoading ? "..." : formatCurrency(summary?.total_revenue ?? 0)})
        </button>
        <button
          onClick={() => { setActiveTab("ecommerce"); setPage(1); }}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === "ecommerce"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30"
              : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground border border-border/50"
          }`}
        >
          <TrendingUp className="w-4 h-4 text-indigo-300" /> E-Commerce Sales ({summaryLoading ? "..." : formatCurrency(summary?.online_revenue ?? 0)})
        </button>
        <button
          onClick={() => { setActiveTab("pos"); setPage(1); }}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === "pos"
              ? "bg-amber-600 text-white shadow-lg shadow-amber-500/25 border border-amber-400/30"
              : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground border border-border/50"
          }`}
        >
          <Wallet className="w-4 h-4 text-amber-300" /> Offline POS Sales ({summaryLoading ? "..." : formatCurrency(summary?.pos_revenue ?? 0)})
        </button>
        <button
          onClick={() => { setActiveTab("expenses"); setPage(1); }}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === "expenses"
              ? "bg-rose-600 text-white shadow-lg shadow-rose-500/25 border border-rose-400/30"
              : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground border border-border/50"
          }`}
        >
          <Wallet className="w-4 h-4" /> Operating Expenses ({summaryLoading ? "..." : formatCurrency(summary?.manual_expenses ?? 0)})
        </button>
      </div>

      {/* ── 📋 FINANCIAL LEDGER TABLE VIEW ── */}
      <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            {activeTab === "earnings" ? (
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            ) : (
              <Wallet className="h-4 w-4 text-rose-400" />
            )}
            {activeTab === "earnings" ? "Daily Sales Earnings Ledger" : "Operating Expense Ledger"}
          </h2>
          <span className="text-xs text-muted-foreground font-medium">
            {activeTab === "earnings"
              ? `Total Paid Sales: ${summaryLoading ? "..." : formatCurrency(summary?.total_revenue ?? 0)}`
              : `Operating Expenses: ${summaryLoading ? "..." : formatCurrency(summary?.manual_expenses ?? 0)}`}
          </span>
        </div>

        {dailyLedgerLoading || expensesLoading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : activeTab === "earnings" || activeTab === "ecommerce" || activeTab === "pos" ? (
          /* Earnings / Sales Tabs: Daily Sales Grouped per Date */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-muted-foreground uppercase bg-accent/30 border-b border-border">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-center">Total Paid Orders</th>
                  <th className="px-4 py-3 text-right">Daily Total Earnings</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {dailyLedgerData?.data?.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground font-medium">
                      No daily sales records available yet.
                    </td>
                  </tr>
                )}
                {dailyLedgerData?.data?.map((item: any, idx: number) => (
                  <tr key={idx} className="hover:bg-accent/20 transition-colors">
                    <td className="px-4 py-3 text-xs font-bold text-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                        {new Date(item.date).toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-foreground font-mono">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs">
                        {item.total_orders} Orders
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-black text-emerald-400 font-mono text-base">
                      {formatCurrency(item.total_amount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href="/adminportal/superadmin/orders" className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">
                        View Orders <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Expenses Tab: Daily Operating Expense Ledger */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-muted-foreground uppercase bg-accent/30 border-b border-border">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-4 py-3">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {expenses?.data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground font-medium">
                      No operating expenses recorded yet.
                    </td>
                  </tr>
                )}
                {expenses?.data.map((expense) => (
                  <tr key={expense.id} className="hover:bg-accent/20 transition-colors">
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-rose-400" />
                        {new Date(expense.date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-foreground">{expense.category?.name}</td>
                    <td className="px-4 py-3 text-right font-bold text-rose-400 font-mono">{formatCurrency(expense.amount)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">{expense.notes || "—"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{expense.user?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {((activeTab === "earnings" ? dailyLedgerData?.meta?.last_page : expenses?.meta?.last_page) ?? 1) > 1 && (
          <div className="flex justify-between items-center pt-4 border-t border-border/50 text-xs text-muted-foreground">
            <span>
              Showing page {activeTab === "earnings" ? dailyLedgerData?.meta?.current_page : expenses?.meta?.current_page} of {activeTab === "earnings" ? dailyLedgerData?.meta?.last_page : expenses?.meta?.last_page}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-border bg-input hover:bg-accent text-foreground disabled:opacity-40 font-medium"
              >
                Prev
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={page === ((activeTab === "earnings" ? dailyLedgerData?.meta?.last_page : expenses?.meta?.last_page) ?? 1)}
                className="px-3 py-1.5 rounded-lg border border-border bg-input hover:bg-accent text-foreground disabled:opacity-40 font-medium"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <Receipt className="h-5 w-5 text-primary" /> Add Operating Expense
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Category</label>
                <select
                  className="w-full rounded-xl border border-border bg-input px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                  value={form.expense_category_id}
                  onChange={(e) =>
                    setForm({ ...form, expense_category_id: e.target.value })
                  }
                  required
                >
                  <option value="">Select Category</option>
                  {categories?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Amount (৳ BDT)</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full rounded-xl border border-border bg-input px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50 font-bold"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Date</label>
                <input
                  type="date"
                  className="w-full rounded-xl border border-border bg-input px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Notes (Optional)</label>
                <textarea
                  className="w-full rounded-xl border border-border bg-input px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50 resize-y min-h-[80px]"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                ></textarea>
              </div>

              {formError && (
                <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3.5 text-xs text-destructive font-medium">
                  {formError}
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-border/50">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-xl border border-border px-4 py-2.5 text-xs font-medium hover:bg-accent transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createExpense.isPending}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90 transition-all disabled:opacity-50"
                >
                  {createExpense.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Save Expense"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
