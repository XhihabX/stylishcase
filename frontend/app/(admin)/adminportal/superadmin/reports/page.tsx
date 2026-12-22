"use client";

import { useSalesReport, useExpensesReport, useInventoryValuation, useProfitabilityReport } from "@/lib/hooks/useReports";
import { useExpenseCategories } from "@/lib/hooks/useFinance";
import { formatCurrency } from "@/lib/utils";
import {
  BarChart3,
  TrendingUp,
  PackageSearch,
  Loader2,
  DollarSign,
  Download,
  Receipt,
  Calendar,
  CreditCard,
  Wallet,
  PieChart,
  Printer,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";

const PAYMENT_METHODS = [
  { value: "", label: "All Payment Methods" },
  { value: "cash", label: "Cash" },
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "rocket", label: "Rocket" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "card", label: "Card" },
];

export default function ReportsPage() {
  const { toast } = useAdminFeedback();
  const todayStr = new Date().toISOString().split("T")[0];
  const monthStartStr = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0];

  const [dateRange, setDateRange] = useState({
    start_date: monthStartStr,
    end_date: todayStr,
  });

  const [activeTab, setActiveTab] = useState<"sales" | "expenses" | "stock" | "profit">("expenses");
  const [expCategoryId, setExpCategoryId] = useState<string>("");
  const [expMethod, setExpMethod] = useState<string>("");
  const [expStatus, setExpStatus] = useState<string>("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab");
    if (tabParam && ["sales", "expenses", "stock", "profit"].includes(tabParam)) {
      setActiveTab(tabParam as any);
    }
  }, []);

  const { data: expenseCategories = [] } = useExpenseCategories();
  const { data: sales, isLoading: salesLoading } = useSalesReport(dateRange);
  const { data: expenseReport, isLoading: expensesLoading } = useExpensesReport({
    ...dateRange,
    category_id: expCategoryId ? Number(expCategoryId) : undefined,
    payment_method: expMethod || undefined,
    status: expStatus || undefined,
  });
  const { data: inventory, isLoading: invLoading } = useInventoryValuation();
  const { data: profitData, isLoading: profitLoading } = useProfitabilityReport(dateRange);

  const applyPreset = (preset: "today" | "7d" | "month" | "30d") => {
    const now = new Date();
    const end = now.toISOString().split("T")[0];
    let start = end;
    if (preset === "7d") {
      start = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    } else if (preset === "month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];
    } else if (preset === "30d") {
      start = new Date(Date.now() - 29 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    }
    setDateRange({ start_date: start, end_date: end });
  };

  const exportExpensesCsv = () => {
    const rows = expenseReport?.entries || [];
    if (!rows.length) {
      toast.info("No expenses found in the selected date range.");
      return;
    }
    const headers = ["Date", "Category", "Description", "Qty", "Unit Rate", "Total Amount", "Paid", "Due", "Method", "Vendor", "Ref", "Notes", "Recorded By"];
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      headers.join(","),
      ...rows.map((r: any) =>
        [
          r.date,
          r.category_name,
          r.title,
          r.quantity,
          r.unit_rate,
          r.amount,
          r.paid_amount,
          r.due_amount,
          r.payment_method,
          r.vendor_name,
          r.reference_no,
          r.notes,
          r.recorded_by,
        ]
          .map(esc)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stylishcase-expenses-report-${dateRange.start_date}-to-${dateRange.end_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportProfitCsv = () => {
    const rows = profitData?.items || [];
    if (!rows.length) {
      toast.info("No profitability rows found in the selected date range.");
      return;
    }
    const headers = ["Product", "SKU", "Model", "Color", "Units Sold", "Revenue", "COGS", "Gross Profit", "Margin %"];
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      headers.join(","),
      ...rows.map((r: any) =>
        [r.product_name, r.sku, r.size, r.color, r.units_sold, r.gross_revenue, r.total_cogs, r.gross_profit, r.margin_pct]
          .map(esc)
          .join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stylishcase-profitability-${dateRange.start_date}-to-${dateRange.end_date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const expSummary = expenseReport?.summary;
  const expByCat = expenseReport?.by_category || [];
  const expByMethod = expenseReport?.by_payment_method || [];
  const expDaily = expenseReport?.daily || [];
  const expEntries = expenseReport?.entries || [];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-16">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
              Reports &amp; Executive Analytics
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 font-medium">
              Complete Expenses Report, Sales Revenue, Inventory Valuation &amp; Net Profitability
            </p>
          </div>
        </div>

        {/* Date Range Presets + Custom Picker */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 bg-card border border-border p-1 rounded-xl text-xs font-bold">
            <button type="button" onClick={() => applyPreset("today")} className="px-2.5 py-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer">Today</button>
            <button type="button" onClick={() => applyPreset("7d")} className="px-2.5 py-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer">7D</button>
            <button type="button" onClick={() => applyPreset("month")} className="px-2.5 py-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer">This Month</button>
            <button type="button" onClick={() => applyPreset("30d")} className="px-2.5 py-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground cursor-pointer">30D</button>
          </div>

          <div className="flex items-center gap-2 bg-card border border-border p-1.5 rounded-xl text-xs font-semibold">
            <input
              type="date"
              value={dateRange.start_date}
              onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
              className="bg-transparent border-none text-xs px-2 py-1 outline-none text-foreground font-mono"
            />
            <span className="text-muted-foreground">to</span>
            <input
              type="date"
              value={dateRange.end_date}
              onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
              className="bg-transparent border-none text-xs px-2 py-1 outline-none text-foreground font-mono"
            />
          </div>
        </div>
      </div>

      {/* ── Navigation Tabs ── */}
      <div className="flex items-center gap-2 border-b border-border pb-3 overflow-x-auto scrollbar-none flex-nowrap">
        <button
          onClick={() => setActiveTab("expenses")}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            activeTab === "expenses"
              ? "bg-rose-600 text-white shadow-lg shadow-rose-500/25 border border-rose-400/30"
              : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground border border-border"
          }`}
        >
          <Receipt className="h-3.5 w-3.5" /> Expenses Report
        </button>

        <button
          onClick={() => setActiveTab("sales")}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            activeTab === "sales"
              ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30"
              : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground border border-border"
          }`}
        >
          <TrendingUp className="h-3.5 w-3.5" /> Sales Revenue Report
        </button>

        <button
          onClick={() => setActiveTab("profit")}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            activeTab === "profit"
              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 border border-emerald-400/30"
              : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground border border-border"
          }`}
        >
          <DollarSign className="h-3.5 w-3.5" /> Profitability &amp; Net P&amp;L
        </button>

        <button
          onClick={() => setActiveTab("stock")}
          className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            activeTab === "stock"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25 border border-blue-400/30"
              : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground border border-border"
          }`}
        >
          <PackageSearch className="h-3.5 w-3.5" /> Stock Valuation
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 1: COMPLETE UNIVERSAL EXPENSES REPORT                               */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "expenses" && (
        <div className="space-y-6">
          {/* Filter Bar & Actions */}
          <div className="admin-glass-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={expCategoryId}
                onChange={(e) => setExpCategoryId(e.target.value)}
                className="admin-input py-1.5 text-xs"
              >
                <option value="">All Categories</option>
                {expenseCategories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <select
                value={expMethod}
                onChange={(e) => setExpMethod(e.target.value)}
                className="admin-input py-1.5 text-xs"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>

              <select
                value={expStatus}
                onChange={(e) => setExpStatus(e.target.value)}
                className="admin-input py-1.5 text-xs"
              >
                <option value="">All Payment Status</option>
                <option value="paid">Fully Paid</option>
                <option value="due">Has Due Balance</option>
              </select>

              {(expCategoryId || expMethod || expStatus) && (
                <button
                  type="button"
                  onClick={() => { setExpCategoryId(""); setExpMethod(""); setExpStatus(""); }}
                  className="text-xs font-bold text-rose-500 hover:underline px-2 cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href="/adminportal/superadmin/expenses/"
                className="admin-btn-secondary text-xs py-2 px-3 flex items-center gap-1.5"
              >
                <Calendar className="h-3.5 w-3.5 text-emerald-500" /> Log Daily Expense
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="admin-btn-secondary text-xs py-2 px-3 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" /> Print
              </button>
              <button
                type="button"
                onClick={exportExpensesCsv}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            </div>
          </div>

          {/* 4 Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="admin-glass-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Total Expenses</p>
                <p className="text-2xl font-black font-mono text-rose-500 mt-1">
                  {expensesLoading ? "..." : formatCurrency(expSummary?.total_amount ?? 0)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {expSummary?.entry_count ?? 0} records ({dateRange.start_date} → {dateRange.end_date})
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
                <Receipt className="h-5 w-5" />
              </div>
            </div>

            <div className="admin-glass-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Total Paid Out</p>
                <p className="text-2xl font-black font-mono text-emerald-500 mt-1">
                  {expensesLoading ? "..." : formatCurrency(expSummary?.total_paid ?? 0)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Actual cash &amp; bank outflow</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <CreditCard className="h-5 w-5" />
              </div>
            </div>

            <div className="admin-glass-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Unpaid / Due Balance</p>
                <p className={`text-2xl font-black font-mono mt-1 ${(expSummary?.total_due ?? 0) > 0 ? "text-amber-500" : "text-muted-foreground"}`}>
                  {expensesLoading ? "..." : formatCurrency(expSummary?.total_due ?? 0)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Pending payable balance</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                <Wallet className="h-5 w-5" />
              </div>
            </div>

            <div className="admin-glass-card p-5 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Daily Average Burn</p>
                <p className="text-2xl font-black font-mono text-indigo-500 mt-1">
                  {expensesLoading ? "..." : formatCurrency(expSummary?.daily_average ?? 0)}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Active on {expSummary?.days_with_expenses ?? 0} day(s)
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
                <PieChart className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Category Breakdown + Payment Method Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* By Category */}
            <div className="lg:col-span-7 admin-glass-card p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-border/60 pb-3">
                <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <PieChart className="h-4 w-4 text-rose-500" /> Breakdown by Expense Category
                </h2>
                <span className="text-xs text-muted-foreground">{expByCat.length} categories</span>
              </div>

              {expByCat.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-8">No category spending recorded in this period.</p>
              ) : (
                <div className="space-y-3.5">
                  {expByCat.map((cat: any) => (
                    <div key={cat.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-foreground">
                          {cat.name}{" "}
                          <span className="text-[11px] font-normal text-muted-foreground">({cat.entry_count} entries)</span>
                        </span>
                        <div className="flex items-center gap-3 font-mono">
                          {cat.total_due > 0 && (
                            <span className="text-[10px] font-bold text-amber-500">Due: {formatCurrency(cat.total_due)}</span>
                          )}
                          <span className="font-bold text-rose-500">{formatCurrency(cat.total_amount)}</span>
                          <span className="text-[11px] font-bold text-muted-foreground w-11 text-right">{cat.share_pct}%</span>
                        </div>
                      </div>
                      <div className="w-full h-2 rounded-full bg-accent overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(2, cat.share_pct))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* By Payment Method + Daily Totals */}
            <div className="lg:col-span-5 space-y-5">
              <div className="admin-glass-card p-5 space-y-3">
                <h2 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border/60 pb-2.5 flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-emerald-500" /> By Payment Method
                </h2>
                {expByMethod.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No payments recorded.</p>
                ) : (
                  <div className="space-y-2.5">
                    {expByMethod.map((m: any) => (
                      <div key={m.method} className="flex items-center justify-between p-2.5 rounded-xl bg-accent/30 border border-border/60 text-xs">
                        <div>
                          <span className="font-bold uppercase text-foreground">{m.method.replace("_", " ")}</span>
                          <span className="text-[11px] text-muted-foreground ml-2">({m.entry_count} txns)</span>
                        </div>
                        <div className="font-mono text-right">
                          <span className="font-black text-foreground">{formatCurrency(m.total_amount)}</span>
                          <span className="text-[10px] text-muted-foreground ml-2">{m.share_pct}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="admin-glass-card p-5 space-y-3">
                <h2 className="text-sm font-bold text-foreground uppercase tracking-wider border-b border-border/60 pb-2.5 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-indigo-500" /> Daily Totals ({expDaily.length} Active Days)
                </h2>
                {expDaily.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No daily expense activity.</p>
                ) : (
                  <div className="max-h-56 overflow-y-auto divide-y divide-border/50 text-xs">
                    {expDaily.map((d: any) => (
                      <div key={d.date} className="flex items-center justify-between py-2">
                        <span className="font-mono font-bold text-foreground">
                          {d.date} <span className="text-[10px] font-normal text-muted-foreground">({d.entry_count})</span>
                        </span>
                        <div className="font-mono flex items-center gap-3">
                          <span className="font-bold text-rose-500">{formatCurrency(d.total_amount)}</span>
                          {d.total_due > 0 && (
                            <span className="text-[10px] text-amber-500 font-bold">Due {formatCurrency(d.total_due)}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Complete Itemized Expense Report Table */}
          <div className="admin-glass-card overflow-hidden">
            <div className="p-4 border-b border-border/60 flex items-center justify-between">
              <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <Receipt className="h-4 w-4 text-rose-500" /> Itemized Expense Report ({expEntries.length} Entries)
              </h2>
              <span className="text-xs font-mono text-muted-foreground">
                Total: <strong className="text-rose-500">{formatCurrency(expSummary?.total_amount ?? 0)}</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-accent/30 text-[11px] font-bold uppercase text-muted-foreground">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Description / Vendor</th>
                    <th className="px-4 py-3 text-center">Qty × Rate</th>
                    <th className="px-4 py-3 text-center">Method</th>
                    <th className="px-4 py-3 text-right">Total (৳)</th>
                    <th className="px-4 py-3 text-right">Paid (৳)</th>
                    <th className="px-4 py-3 text-right">Due (৳)</th>
                    <th className="px-4 py-3">Recorded By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {expensesLoading ? (
                    <tr><td colSpan={9} className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-primary" /></td></tr>
                  ) : expEntries.length === 0 ? (
                    <tr><td colSpan={9} className="p-10 text-center text-muted-foreground">No expenses recorded for {dateRange.start_date} to {dateRange.end_date}.</td></tr>
                  ) : (
                    expEntries.map((row: any) => (
                      <tr key={row.id} className="hover:bg-accent/20 transition-colors">
                        <td className="px-4 py-2.5 font-mono font-semibold text-foreground whitespace-nowrap">{row.date}</td>
                        <td className="px-4 py-2.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                            {row.category_name}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <p className="font-bold text-foreground">{row.title}</p>
                          {(row.vendor_name || row.reference_no || (row.notes && row.notes !== row.title)) && (
                            <p className="text-[11px] text-muted-foreground">
                              {[row.vendor_name ? `Vendor: ${row.vendor_name}` : "", row.reference_no ? `Ref: ${row.reference_no}` : "", row.notes && row.notes !== row.title ? row.notes : ""].filter(Boolean).join(" · ")}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-center font-mono text-muted-foreground">
                          {row.quantity} × {formatCurrency(row.unit_rate)}
                        </td>
                        <td className="px-4 py-2.5 text-center uppercase text-[10px] font-bold text-muted-foreground">
                          {row.payment_method}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-rose-500">{formatCurrency(row.amount)}</td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-500">{formatCurrency(row.paid_amount)}</td>
                        <td className="px-4 py-2.5 text-right font-mono font-bold">
                          {row.due_amount > 0 ? (
                            <span className="text-amber-500">{formatCurrency(row.due_amount)}</span>
                          ) : (
                            <span className="text-emerald-500 text-[10px]">Paid</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">{row.recorded_by}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 2: SALES REVENUE REPORT                                             */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "sales" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="admin-glass-card rounded-xl p-6 relative overflow-hidden group">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground flex items-center gap-2"><TrendingUp className="h-5 w-5 text-emerald-500" /> Sales Revenue</h2>
              {salesLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Revenue ({dateRange.start_date} to {dateRange.end_date})</p>
              <p className="text-4xl font-bold text-foreground font-mono">{formatCurrency(sales?.summary?.total_revenue || 0)}</p>
              <p className="text-sm font-medium text-muted-foreground">from {sales?.summary?.total_orders || 0} paid orders</p>
            </div>

            {sales && sales.channels?.length > 0 && (
              <div className="mt-6 pt-6 border-t border-border/50">
                <h3 className="text-xs font-semibold uppercase text-muted-foreground mb-3">By Channel</h3>
                <div className="space-y-3">
                  {sales.channels.map((c: any) => (
                    <div key={c.channel || "online"} className="flex justify-between items-center text-sm">
                      <span className="capitalize text-foreground font-medium">{c.channel || "Online"}</span>
                      <span className="font-semibold font-mono">{formatCurrency(c.revenue)} <span className="text-xs text-muted-foreground font-normal ml-1">({c.orders} orders)</span></span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 3: STOCK VALUATION REPORT                                           */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "stock" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="admin-glass-card rounded-xl p-6 relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground flex items-center gap-2"><PackageSearch className="h-5 w-5 text-blue-500" /> Inventory Valuation</h2>
              {invLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Estimated Stock Value (at Selling Price)</p>
              <p className="text-4xl font-bold text-foreground font-mono">{formatCurrency(inventory?.total_value || 0)}</p>
              <p className="text-sm font-medium text-muted-foreground">across {inventory?.total_items || 0} items currently in stock</p>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 4: PRODUCT PROFITABILITY & TRUE NET PROFIT                          */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "profit" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            <div className="admin-glass-card rounded-xl p-3.5 sm:p-5 min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground font-medium uppercase truncate">Gross Revenue</p>
              <p className="text-lg sm:text-2xl font-bold font-mono text-foreground mt-1 truncate">{formatCurrency(profitData?.summary?.total_revenue || 0)}</p>
            </div>
            <div className="admin-glass-card rounded-xl p-3.5 sm:p-5 min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground font-medium uppercase truncate">Total COGS</p>
              <p className="text-lg sm:text-2xl font-bold font-mono text-rose-500 mt-1 truncate">{formatCurrency(profitData?.summary?.total_cogs || 0)}</p>
            </div>
            <div className="admin-glass-card rounded-xl p-3.5 sm:p-5 min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground font-medium uppercase truncate">Gross Profit</p>
              <p className="text-lg sm:text-2xl font-bold font-mono text-emerald-500 mt-1 truncate">{formatCurrency(profitData?.summary?.total_profit || 0)}</p>
              <p className="text-[10.5px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">Margin: {profitData?.summary?.overall_margin || 0}%</p>
            </div>
            <div className="admin-glass-card rounded-xl p-3.5 sm:p-5 min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground font-medium uppercase truncate">Operating Expenses</p>
              <p className="text-lg sm:text-2xl font-bold font-mono text-amber-500 mt-1 truncate">{formatCurrency(profitData?.summary?.operating_expenses || 0)}</p>
              <p className="text-[10.5px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">Daily logged expenses</p>
            </div>
            <div className="col-span-2 sm:col-span-1 admin-glass-card rounded-xl p-3.5 sm:p-5 border-emerald-500/30 min-w-0">
              <p className="text-[11px] sm:text-xs text-muted-foreground font-medium uppercase truncate">True Net Profit</p>
              <p className={`text-lg sm:text-2xl font-bold font-mono mt-1 truncate ${(profitData?.summary?.net_profit ?? 0) >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                {formatCurrency(profitData?.summary?.net_profit || 0)}
              </p>
              <p className="text-[10.5px] sm:text-[11px] text-muted-foreground mt-0.5 truncate">Net Margin: {profitData?.summary?.net_margin || 0}%</p>
            </div>
          </div>

          <div className="admin-glass-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-500" /> Per-Product Profitability &amp; Margin Breakdown
              </h2>
              <button
                type="button"
                onClick={exportProfitCsv}
                className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent/80 text-xs font-semibold text-foreground flex items-center gap-1.5 border border-border self-start sm:self-auto cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-accent/20">
                    <th className="px-5 py-3.5 font-medium text-muted-foreground">Product &amp; SKU</th>
                    <th className="px-5 py-3.5 font-medium text-muted-foreground text-center">Units Sold</th>
                    <th className="px-5 py-3.5 font-medium text-muted-foreground text-right">Revenue</th>
                    <th className="px-5 py-3.5 font-medium text-muted-foreground text-right">COGS</th>
                    <th className="px-5 py-3.5 font-medium text-muted-foreground text-right">Gross Profit</th>
                    <th className="px-5 py-3.5 font-medium text-muted-foreground text-right">Margin %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {profitLoading ? (
                    <tr><td colSpan={6} className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-primary" /></td></tr>
                  ) : !profitData?.items?.length ? (
                    <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No sales data found for selected period.</td></tr>
                  ) : (
                    profitData.items.map((row: any) => (
                      <tr key={row.variant_id} className="hover:bg-accent/30 transition-colors">
                        <td className="px-5 py-3">
                          <div className="font-semibold text-foreground">{row.product_name || "Variant"}</div>
                          <div className="text-xs text-muted-foreground font-mono">{row.sku} {row.size ? `(${row.size})` : ""}</div>
                        </td>
                        <td className="px-5 py-3 text-center font-semibold text-foreground">{row.units_sold}</td>
                        <td className="px-5 py-3 text-right font-mono font-medium text-foreground">{formatCurrency(row.gross_revenue)}</td>
                        <td className="px-5 py-3 text-right font-mono text-rose-500 font-medium">{formatCurrency(row.total_cogs)}</td>
                        <td className="px-5 py-3 text-right font-mono font-bold text-emerald-500">{formatCurrency(row.gross_profit)}</td>
                        <td className="px-5 py-3 text-right">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${row.margin_pct >= 30 ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30" : row.margin_pct >= 15 ? "bg-blue-500/20 text-blue-500 border border-blue-500/30" : "bg-rose-500/20 text-rose-500 border border-rose-500/30"}`}>
                            {row.margin_pct}%
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
