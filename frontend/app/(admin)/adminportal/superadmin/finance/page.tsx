"use client";

import { useState } from "react";
import {
  useExpenses,
  useCreateExpense,
  useUpdateExpense,
  useDeleteExpense,
  useExpenseCategories,
  useFinanceSummary,
  useDailyLedger,
} from "@/lib/hooks/useFinance";
import { formatCurrency } from "@/lib/utils";
import {
  Plus, Receipt, Loader2, Calendar, TrendingUp, DollarSign,
  Users, Package, Wallet, ArrowUpRight, ArrowDownRight, ChevronRight,
  Search, Filter, Edit2, Trash2, CheckCircle2, FileText, CreditCard, Sparkles
} from "lucide-react";
import Link from "next/link";
import { adminClient } from "@/lib/api/adminClient";

export default function FinancePage() {
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"earnings" | "ecommerce" | "pos" | "expenses">("earnings");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // Real-time Database P&L Summary Hook
  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = useFinanceSummary();

  const { data: expenses, isLoading: expensesLoading, refetch: refetchExpenses } = useExpenses({
    page,
    category_id: selectedCategory ? Number(selectedCategory) : undefined
  });
  const { data: categories, refetch: refetchCategories } = useExpenseCategories();

  // Daily Aggregated Ledger Hook
  const { data: dailyLedgerData, isLoading: dailyLedgerLoading, refetch: refetchDailyLedger } = useDailyLedger({ type: activeTab, page });

  const createExpense = useCreateExpense();
  const updateExpense = useUpdateExpense();
  const deleteExpense = useDeleteExpense();

  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCatName, setCustomCatName] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  const [form, setForm] = useState({
    title: "",
    expense_category_id: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    payment_method: "cash",
    reference_no: "",
    notes: "",
  });

  const openCreateModal = () => {
    setEditingExpenseId(null);
    setFormError(null);
    setIsCustomCategory(false);
    setCustomCatName("");
    setForm({
      title: "",
      expense_category_id: categories && categories.length > 0 ? String(categories[0].id) : "",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      payment_method: "cash",
      reference_no: "",
      notes: "",
    });
    setIsModalOpen(true);
  };

  const openEditModal = (expense: any) => {
    setEditingExpenseId(expense.id);
    setFormError(null);
    setIsCustomCategory(false);
    setCustomCatName("");

    let noteText = expense.notes || "";
    let extractedTitle = "";
    let extractedRef = "";

    const titleMatch = noteText.match(/^\[(.*?)\]/);
    if (titleMatch) {
      extractedTitle = titleMatch[1];
      noteText = noteText.replace(/^\[.*?\]\s*-\s*/, "");
    }

    const refMatch = noteText.match(/Ref:\s*([^\s-]+)/);
    if (refMatch) {
      extractedRef = refMatch[1];
      noteText = noteText.replace(/Ref:\s*[^\s-]+\s*-\s*/, "");
    }

    noteText = noteText.replace(/\s*-\s*Paid via .*$/i, "").trim();

    setForm({
      title: expense.title || extractedTitle,
      expense_category_id: String(expense.expense_category_id || ""),
      amount: String(expense.amount || ""),
      date: expense.date ? expense.date.split("T")[0] : new Date().toISOString().split("T")[0],
      payment_method: expense.payment_method || "cash",
      reference_no: expense.reference_no || extractedRef,
      notes: expense.title ? (expense.notes || "") : noteText,
    });
    setIsModalOpen(true);
  };

  const handleCreateCategory = async () => {
    if (!customCatName.trim()) return null;
    setIsCreatingCategory(true);
    try {
      const res = await adminClient.post("/finance/expense-categories", { name: customCatName.trim() });
      if (res.data?.data?.id) {
        refetchCategories();
        return String(res.data.data.id);
      }
    } catch (e: any) {
      alert("Failed to create category: " + (e?.response?.data?.message || e.message));
    } finally {
      setIsCreatingCategory(false);
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.amount || Number(form.amount) <= 0) {
      setFormError("Please enter a valid expense amount greater than 0.");
      return;
    }

    try {
      let catId = form.expense_category_id;
      if (isCustomCategory && customCatName.trim()) {
        const createdId = await handleCreateCategory();
        if (createdId) catId = createdId;
      }

      if (!catId && categories && categories.length > 0) {
        catId = String(categories[0].id);
      }

      const payload = {
        expense_category_id: !isCustomCategory && catId ? Number(catId) : null,
        category_name: isCustomCategory && customCatName.trim() ? customCatName.trim() : null,
        title: form.title?.trim() || null,
        amount: Number(form.amount),
        paid_amount: Number(form.amount),
        payment_method: form.payment_method || "cash",
        reference_no: form.reference_no?.trim() || null,
        date: form.date,
        notes: form.notes?.trim() || null,
      };

      if (editingExpenseId) {
        await updateExpense.mutateAsync({ id: editingExpenseId, payload });
      } else {
        await createExpense.mutateAsync(payload);
      }

      setIsModalOpen(false);
      refetchSummary();
      refetchExpenses();
      refetchDailyLedger();
    } catch (e: any) {
      setFormError(
        e?.response?.data?.message || "Failed to save expense entry. Please try again."
      );
    }
  };

  const handleDeleteExpense = async (id: number) => {
    if (confirm("Are you sure you want to delete this expense record? This action will update your P&L calculations immediately.")) {
      try {
        await deleteExpense.mutateAsync(id);
        refetchSummary();
        refetchExpenses();
        refetchDailyLedger();
      } catch (e: any) {
        alert("Failed to delete expense: " + (e?.response?.data?.message || e.message));
      }
    }
  };

  const netProfit = summary?.net_profit ?? 0;
  const isNetProfitPositive = netProfit >= 0;

  const filteredExpenses = (expenses?.data || []).filter((exp: any) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (exp.title && exp.title.toLowerCase().includes(q)) ||
      (exp.notes && exp.notes.toLowerCase().includes(q)) ||
      (exp.vendor_name && exp.vendor_name.toLowerCase().includes(q)) ||
      (exp.reference_no && exp.reference_no.toLowerCase().includes(q)) ||
      (exp.payment_method && exp.payment_method.toLowerCase().includes(q)) ||
      (exp.category?.name && exp.category.name.toLowerCase().includes(q)) ||
      (exp.user?.name && exp.user.name.toLowerCase().includes(q)) ||
      String(exp.amount).includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto min-w-0 pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Receipt className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              Financial P&amp;L Command Center
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 font-medium">
              Real-time Profit &amp; Loss Ledger: E-Commerce Storefront, Offline POS Showroom, Purchase Orders &amp; Daily Operating Expenses
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap w-full sm:w-auto">
          <Link
            href="/adminportal/superadmin/expenses/"
            className="admin-btn-secondary flex items-center justify-center gap-2 text-xs sm:text-sm py-2.5 px-4 font-bold"
          >
            <Calendar className="h-4 w-4 text-emerald-400" /> Daily Expense Ledger
          </Link>
          <button
            onClick={openCreateModal}
            className="admin-btn-primary flex items-center justify-center gap-2 shadow-lg shadow-primary/20 w-full sm:w-auto text-xs sm:text-sm py-2.5 px-4 font-bold"
          >
            <Plus className="h-4 w-4" /> Record Expense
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
          <h3 className="text-sm sm:text-base lg:text-lg xl:text-xl font-black text-foreground font-mono mt-1.5 sm:mt-2.5 truncate">
            {summaryLoading ? "..." : formatCurrency(summary?.total_revenue ?? 0)}
          </h3>
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-muted-foreground mt-1">
            <span>Online: {formatCurrency(summary?.online_revenue ?? 0)}</span>
            <span>POS: {formatCurrency(summary?.pos_revenue ?? 0)}</span>
          </div>
        </div>

        {/* 2. Product COGS */}
        <div className="admin-glass-card p-3 sm:p-3.5 lg:p-4 xl:p-5 border-rose-500/20 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-rose-300 truncate">Cost of Goods (COGS)</p>
            <div className="p-1 sm:p-1.5 xl:p-2 rounded-lg sm:rounded-xl bg-rose-500/10 text-rose-400 shrink-0">
              <DollarSign className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" />
            </div>
          </div>
          <h3 className="text-sm sm:text-base lg:text-lg xl:text-xl font-black text-rose-300 font-mono mt-1.5 sm:mt-2.5 truncate">
            {summaryLoading ? "..." : formatCurrency(summary?.total_cogs ?? 0)}
          </h3>
          <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 truncate">Sold Inventory Cost</p>
        </div>

        {/* 3. Purchase Orders & Supplier Payments */}
        <div className="admin-glass-card p-3 sm:p-3.5 lg:p-4 xl:p-5 border-purple-500/20 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-purple-300 truncate">Purchase Orders</p>
            <div className="p-1 sm:p-1.5 xl:p-2 rounded-lg sm:rounded-xl bg-purple-500/10 text-purple-400 shrink-0">
              <Package className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" />
            </div>
          </div>
          <h3 className="text-sm sm:text-base lg:text-lg xl:text-xl font-black text-purple-300 font-mono mt-1.5 sm:mt-2.5 truncate">
            {summaryLoading ? "..." : formatCurrency((summary?.material_costs ?? 0) + (summary?.supplier_payments ?? 0))}
          </h3>
          <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 truncate">Stock &amp; Supplier Restock</p>
        </div>

        {/* 4. Daily & Operating Expenses */}
        <div className="admin-glass-card p-3 sm:p-3.5 lg:p-4 xl:p-5 border-amber-500/20 flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-amber-300 truncate">Daily Expenses</p>
            <div className="p-1 sm:p-1.5 xl:p-2 rounded-lg sm:rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
              <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" />
            </div>
          </div>
          <h3 className="text-sm sm:text-base lg:text-lg xl:text-xl font-black text-amber-500 dark:text-amber-300 font-mono mt-1.5 sm:mt-2.5 truncate">
            {summaryLoading ? "..." : formatCurrency(summary?.manual_expenses ?? 0)}
          </h3>
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-muted-foreground mt-1">
            <span>Paid: {formatCurrency(summary?.manual_expenses_paid ?? summary?.manual_expenses ?? 0)}</span>
            <span className={(summary?.manual_expenses_due ?? 0) > 0 ? "text-amber-500 font-bold" : ""}>
              Due: {formatCurrency(summary?.manual_expenses_due ?? 0)}
            </span>
          </div>
        </div>

        {/* 5. Net Operating Profit */}
        <div className="admin-glass-card p-3 sm:p-3.5 lg:p-4 xl:p-5 border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-transparent flex flex-col justify-between min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 truncate">Net Operating Profit</p>
            <div className={`p-1 sm:p-1.5 xl:p-2 rounded-lg sm:rounded-xl shrink-0 ${isNetProfitPositive ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"}`}>
              {isNetProfitPositive ? <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" /> : <ArrowDownRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 xl:h-5 xl:w-5" />}
            </div>
          </div>
          <h3 className={`text-sm sm:text-base lg:text-lg xl:text-xl font-black font-mono mt-1.5 sm:mt-2.5 truncate ${isNetProfitPositive ? "text-emerald-400" : "text-red-400"}`}>
            {summaryLoading ? "..." : formatCurrency(netProfit)}
          </h3>
          <p className="text-[9px] sm:text-[10px] text-slate-400 mt-1 truncate">Total Revenue − Costs</p>
        </div>
      </div>

      {/* ── 📊 DUAL FINANCIAL LEDGER TAB BAR (EARNINGS, ECOMMERCE, POS, EXPENSES) ── */}
      <div className="bg-card border border-border/80 p-2 rounded-2xl flex items-center gap-2 overflow-x-auto scrollbar-none shadow-sm">
        <button
          onClick={() => { setActiveTab("earnings"); setPage(1); }}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === "earnings"
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 border border-emerald-400/30"
              : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground border border-border/50"
          }`}
        >
          <TrendingUp className="w-4 h-4" /> Consolidated Sales ({summaryLoading ? "..." : formatCurrency(summary?.total_revenue ?? 0)})
        </button>
        <button
          onClick={() => { setActiveTab("ecommerce"); setPage(1); }}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === "ecommerce"
              ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30"
              : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground border border-border/50"
          }`}
        >
          <TrendingUp className="w-4 h-4 text-indigo-300" /> E-Commerce Sales ({summaryLoading ? "..." : formatCurrency(summary?.online_revenue ?? 0)})
        </button>
        <button
          onClick={() => { setActiveTab("pos"); setPage(1); }}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === "pos"
              ? "bg-amber-600 text-white shadow-lg shadow-amber-500/25 border border-amber-400/30"
              : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground border border-border/50"
          }`}
        >
          <Wallet className="w-4 h-4 text-amber-300" /> Offline POS Sales ({summaryLoading ? "..." : formatCurrency(summary?.pos_revenue ?? 0)})
        </button>
        <button
          onClick={() => { setActiveTab("expenses"); setPage(1); }}
          className={`px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === "expenses"
              ? "bg-rose-600 text-white shadow-lg shadow-rose-500/25 border border-rose-400/30"
              : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground border border-border/50"
          }`}
        >
          <Receipt className="w-4 h-4" /> Operating Expenses ({summaryLoading ? "..." : formatCurrency(summary?.manual_expenses ?? 0)})
        </button>
      </div>

      {/* ── 📋 FINANCIAL LEDGER TABLE VIEW ── */}
      <div className="admin-glass-card rounded-2xl p-5 space-y-4">
        {/* Filter & Action Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-border/50">
          <div className="flex items-center gap-2">
            {activeTab === "expenses" ? (
              <Receipt className="h-5 w-5 text-rose-400" />
            ) : (
              <TrendingUp className="h-5 w-5 text-emerald-400" />
            )}
            <h2 className="text-base font-extrabold text-foreground">
              {activeTab === "expenses" ? "Operating Expense Ledger & Actions" : "Daily Sales Earnings Ledger"}
            </h2>
          </div>

          {activeTab === "expenses" && (
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search expense notes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-input/50 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
                className="py-2 px-3 text-xs rounded-xl border border-border bg-input/50 text-foreground outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">All Categories</option>
                {categories?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <button
                onClick={openCreateModal}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> + Log Expense
              </button>
            </div>
          )}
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
          /* Expenses Tab: Complete Universal Expense Ledger with Paid/Due & Full Edit/Delete CRUD */
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-muted-foreground uppercase bg-accent/30 border-b border-border">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Description / Vendor</th>
                  <th className="px-4 py-3 text-center">Method</th>
                  <th className="px-4 py-3 text-right">Total (৳)</th>
                  <th className="px-4 py-3 text-right">Paid (৳)</th>
                  <th className="px-4 py-3 text-right">Due (৳)</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filteredExpenses.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground font-medium">
                      No operating expenses match your filter criteria.
                    </td>
                  </tr>
                )}
                {filteredExpenses.map((expense: any) => {
                  const paid = expense.paid_amount !== null && expense.paid_amount !== undefined ? Number(expense.paid_amount) : Number(expense.amount || 0);
                  const due = expense.due_amount !== null && expense.due_amount !== undefined ? Number(expense.due_amount) : Math.max(0, Number(expense.amount || 0) - paid);
                  return (
                    <tr key={expense.id} className="hover:bg-accent/20 transition-colors">
                      <td className="px-4 py-3 text-xs text-muted-foreground font-mono font-semibold">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-rose-500" />
                          {expense.date ? expense.date.split("T")[0] : "—"}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-bold text-foreground">
                        <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-500 border border-rose-500/20 text-xs inline-block">
                          {expense.category?.name || "General Expense"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs max-w-xs">
                        <p className="font-bold text-foreground truncate">
                          {expense.title || expense.notes || "Daily Expense"}
                        </p>
                        {(expense.vendor_name || expense.reference_no || (expense.title && expense.notes) || (expense.quantity && Number(expense.quantity) > 1)) && (
                          <p className="text-[11px] text-muted-foreground truncate">
                            {[
                              expense.quantity && Number(expense.quantity) > 1 ? `Qty ${expense.quantity} × ${formatCurrency(expense.unit_rate || expense.amount)}` : "",
                              expense.vendor_name ? `Vendor: ${expense.vendor_name}` : "",
                              expense.reference_no ? `Ref: ${expense.reference_no}` : "",
                              expense.title && expense.notes ? expense.notes : "",
                            ].filter(Boolean).join(" · ")}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center text-[11px] font-bold uppercase text-muted-foreground">
                        {expense.payment_method || "cash"}
                      </td>
                      <td className="px-4 py-3 text-right font-black text-rose-500 font-mono text-sm">
                        {formatCurrency(expense.amount)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-500 font-mono text-xs">
                        {formatCurrency(paid)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold font-mono text-xs">
                        {due > 0 ? (
                          <span className="text-amber-500">{formatCurrency(due)}</span>
                        ) : (
                          <span className="text-emerald-500 text-[10px]">Settled</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(expense)}
                            className="p-1.5 rounded-lg border border-border hover:bg-accent text-indigo-500 hover:text-indigo-400 transition-all cursor-pointer"
                            title="Edit Expense Entry"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteExpense(expense.id)}
                            className="p-1.5 rounded-lg border border-border hover:bg-red-500/20 text-red-500 hover:text-red-400 transition-all cursor-pointer"
                            title="Delete Expense Entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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

      {/* ── ➕ REDESIGNED UNIVERSAL EXPENSE ENTRY / EDIT MODAL ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in overflow-y-auto">
          <div className="w-full max-w-xl bg-card border border-border shadow-2xl rounded-3xl overflow-hidden my-8">
            <div className="flex items-center justify-between p-5 sm:p-6 border-b border-border bg-accent/20">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <Receipt className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-foreground">
                    {editingExpenseId ? "Edit Operating Expense Entry" : "➕ Record Universal Operating Expense"}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Logged costs automatically deduct from Net Operating Profit across Dashboard and Finance
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
              {/* Title / Purpose */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-primary" /> Expense Title / Business Purpose *
                </label>
                <input
                  type="text"
                  placeholder="e.g., October Showroom Rent, Poly Bag Purchase, Transport Fare"
                  className="w-full rounded-xl border border-border bg-input/60 px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50 font-medium"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              {/* Category Select & Inline Create */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-foreground">Expense Category *</label>
                  <button
                    type="button"
                    onClick={() => setIsCustomCategory(!isCustomCategory)}
                    className="text-[11px] text-primary hover:underline font-bold"
                  >
                    {isCustomCategory ? "Select Existing Category" : "➕ Add Custom Category"}
                  </button>
                </div>

                {isCustomCategory ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter new expense category name..."
                      className="flex-1 rounded-xl border border-border bg-input/60 px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                      value={customCatName}
                      onChange={(e) => setCustomCatName(e.target.value)}
                      required
                    />
                  </div>
                ) : (
                  <select
                    className="w-full rounded-xl border border-border bg-input/60 px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                    value={form.expense_category_id}
                    onChange={(e) => setForm({ ...form, expense_category_id: e.target.value })}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Amount & Date Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-rose-400" /> Amount (৳ BDT) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full rounded-xl border border-rose-500/30 bg-rose-500/5 px-3.5 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-rose-500/50 font-black font-mono"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Entry Date *
                  </label>
                  <input
                    type="date"
                    className="w-full rounded-xl border border-border bg-input/60 px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50 font-medium"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Payment Method & Reference No Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-amber-400" /> Payment Method
                  </label>
                  <select
                    className="w-full rounded-xl border border-border bg-input/60 px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                    value={form.payment_method}
                    onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                  >
                    <option value="cash">Cash (Store Counter)</option>
                    <option value="bkash">bKash Mobile Wallet</option>
                    <option value="nagad">Nagad Mobile Wallet</option>
                    <option value="bank">Bank Wire Transfer</option>
                    <option value="card">Credit / Debit Card</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground">Voucher / Invoice Ref No.</label>
                  <input
                    type="text"
                    placeholder="e.g., INV-9901, VOUCH-08"
                    className="w-full rounded-xl border border-border bg-input/60 px-3.5 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50 font-mono"
                    value={form.reference_no}
                    onChange={(e) => setForm({ ...form, reference_no: e.target.value })}
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-foreground">Detailed Description / Notes</label>
                <textarea
                  placeholder="Provide additional details regarding vendor, bill breakdown, or receipts..."
                  className="w-full rounded-xl border border-border bg-input/60 px-3.5 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50 resize-y min-h-[70px]"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                ></textarea>
              </div>

              {/* Live Voucher Calculation Preview Card */}
              {Number(form.amount) > 0 && (
                <div className="rounded-2xl bg-gradient-to-r from-rose-500/10 via-purple-500/10 to-indigo-500/10 border border-rose-500/20 p-3.5 text-xs space-y-1">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-muted-foreground flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Voucher Summary Preview:
                    </span>
                    <span className="text-rose-400 font-mono text-sm font-black">
                      {formatCurrency(Number(form.amount))}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {form.title || "Operating Expense"} • {form.payment_method.toUpperCase()} • {form.date}
                  </p>
                </div>
              )}

              {formError && (
                <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3.5 text-xs text-destructive font-medium">
                  {formError}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-border/50">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createExpense.isPending || updateExpense.isPending || isCreatingCategory}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2.5 text-xs font-bold transition-all shadow-lg shadow-rose-600/25 disabled:opacity-50 cursor-pointer"
                >
                  {createExpense.isPending || updateExpense.isPending || isCreatingCategory ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      {editingExpenseId ? "Update Expense Record" : "Confirm & Save Expense"}
                    </>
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
