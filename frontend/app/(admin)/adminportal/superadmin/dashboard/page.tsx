"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { useAuth } from "@/lib/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import {
  ShieldCheck, AlertTriangle, ShoppingCart, Truck, Package, Layers,
  Users, DollarSign, Tag, Settings, BarChart3, Clock, CheckCircle2,
  XCircle, PauseCircle, ChevronRight, User, Factory, Boxes, Warehouse,
  FileText, Activity, Globe, Lock, ArrowUpRight, ArrowDownRight, RefreshCcw,
  Calendar, TrendingUp, Wallet, ShoppingBag, Eye, Award, Sparkles, Filter, Store
} from "lucide-react";

const DEFAULT_SUMMARY = {
  finance: { revenue_today: 0, revenue_month: 0, revenue_filtered: 0, profit: 0, expenses: 0, total_due: 0, material_costs: 0 },
  sales: { online_revenue: 0, pos_revenue: 0, total_orders: 0, orders_today: 0, pipeline: { pending: 0, processing: 0, on_hold: 0, shipped: 0, delivered: 0, cancelled: 0 } },
  inventory: { total_products: 0, active_products: 0, finished_stock: 0, unresolved_alerts_count: 0, low_stock_alerts: [] },
  shipments: { stuck_alerts_count: 0, failed_bookings_count: 0, unresolved_shipment_alerts: 0 },
  operations: { raw_material_stock: 0, pending_pos: 0, total_suppliers: 0, active_work_orders: 0, units_in_progress: 0, today_production_units: 0, period_production_units: 0 },
  hr: { total_workers: 0, present_today: 0, absent_today: 0, pending_payroll: 0 },
  crm: { total_customers: 0 },
  marketing: { active_coupons: 0 },
  system: { total_users: 0 },
};

const PERIOD_OPTIONS = [
  { value: "today", label: "Today" },
  { value: "7_days", label: "7 Days" },
  { value: "30_days", label: "30 Days" },
  { value: "1_month", label: "1 Month" },
  { value: "3_months", label: "3 Months" },
  { value: "6_months", label: "6 Months" },
  { value: "1_year", label: "12 Months / 1 Year" },
  { value: "2_years", label: "2 Years" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<string>("today");
  const [channelFilter, setChannelFilter] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [tableTab, setTableTab] = useState<"orders" | "work_orders">("orders");
  const [showQuickExpenseModal, setShowQuickExpenseModal] = useState<boolean>(false);
  const [expenseAmount, setExpenseAmount] = useState<string>("");
  const [expenseCategory, setExpenseCategory] = useState<string>("Utility / Bills");
  const [expenseNote, setExpenseNote] = useState<string>("");
  const [isSubmittingExpense, setIsSubmittingExpense] = useState<boolean>(false);

  const { data: summary, isLoading, refetch, isFetching, isError, error } = useQuery<any>({
    queryKey: ["dashboard-summary", period, startDate, endDate, channelFilter],
    queryFn: async () => {
      let url = `/dashboard/summary?period=${period}`;
      if (startDate && endDate) {
        url += `&start_date=${startDate}&end_date=${endDate}`;
      }
      if (channelFilter) {
        url += `&channel=${channelFilter}`;
      }
      const { data } = await apiClient.get(url);
      return data.data;
    },
    refetchInterval: 60000,
    placeholderData: (previousData: any) => previousData,
  });

  const { data: recentOrdersData } = useQuery<any>({
    queryKey: ["dashboard-recent-orders"],
    queryFn: async () => {
      const { data } = await apiClient.get("/orders?per_page=5");
      return data.data?.data || data.data || [];
    },
  });

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseAmount || parseFloat(expenseAmount) <= 0) return;
    setIsSubmittingExpense(true);
    try {
      await apiClient.post("/finance/expenses", {
        amount: parseFloat(expenseAmount),
        category: expenseCategory,
        notes: expenseNote,
        expense_date: new Date().toISOString().split("T")[0],
      });
      alert("Expense recorded successfully!");
      setShowQuickExpenseModal(false);
      setExpenseAmount("");
      setExpenseNote("");
      refetch();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to record expense.");
    } finally {
      setIsSubmittingExpense(false);
    }
  };

  if (isLoading && !summary) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center flex-col gap-4">
        <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-xs text-muted-foreground font-semibold">Loading WowDash Executive Control Center...</p>
      </div>
    );
  }

  const s = summary || DEFAULT_SUMMARY;

  const totalCriticalAlerts =
    (s?.inventory?.unresolved_alerts_count || 0) +
    (s?.shipments?.unresolved_shipment_alerts || 0) +
    (s?.hr?.pending_payroll > 0 ? 1 : 0);

  // Live KPI & Margin Calculations
  const revenueVal = Number(
    (s?.finance?.revenue_filtered && Number(s?.finance?.revenue_filtered) > 0)
      ? s.finance.revenue_filtered
      : (s?.finance?.revenue_month && Number(s?.finance?.revenue_month) > 0)
      ? s.finance.revenue_month
      : (s?.finance?.monthly_revenue && Number(s?.finance?.monthly_revenue) > 0)
      ? s.finance.monthly_revenue
      : (s?.sales?.total_revenue && Number(s?.sales?.total_revenue) > 0)
      ? s.sales.total_revenue
      : (s?.sales?.pos_revenue && Number(s?.sales?.pos_revenue) > 0)
      ? s.sales.pos_revenue
      : (s?.sales?.online_revenue && Number(s?.sales?.online_revenue) > 0)
      ? s.sales.online_revenue
      : 0
  );
  const profitVal = Number(s?.finance?.profit ?? 0);
  const expenseVal = Number(s?.finance?.expenses ?? 0);
  const payrollVal = Number(s?.hr?.pending_payroll ?? 0);
  const marginPct = revenueVal > 0 ? Math.round((profitVal / revenueVal) * 100) : 0;
  const expensePct = revenueVal > 0 ? Math.round((expenseVal / revenueVal) * 100) : 0;
  const dailyAvgSales = Number(s?.finance?.daily_avg_revenue ?? (revenueVal > 0 ? Math.round(revenueVal / 30) : 0));

  // Dynamic 12-Month Sales Trend Data Points
  const rawTrend = Array.isArray(s?.sales_trend) && s.sales_trend.length > 0 ? s.sales_trend : [];
  const defaultMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const salesTrend: Array<{ month: string; revenue: number }> = defaultMonths.map((m, idx) => {
    const found = rawTrend.find((t: any) => t.month === m) || rawTrend[idx];
    return {
      month: m,
      revenue: Number(found?.revenue ?? 0),
    };
  });

  const maxRevenue = Math.max(...salesTrend.map((t) => t.revenue), 1000);
  const chartPoints = salesTrend.map((t, idx) => {
    const x = Math.round(30 + (idx / 11) * 540);
    const normalizedY = t.revenue > 0 ? t.revenue / maxRevenue : 0;
    const y = Math.round(175 - normalizedY * 140);
    return { x, y, ...t };
  });

  const linePath = chartPoints.reduce((acc, pt, idx, arr) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[idx - 1];
    const cp1x = Math.round(prev.x + (pt.x - prev.x) / 2);
    const cp1y = prev.y;
    const cp2x = Math.round(prev.x + (pt.x - prev.x) / 2);
    const cp2y = pt.y;
    return `${acc} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${pt.x} ${pt.y}`;
  }, "");

  const areaPath = `${linePath} L ${chartPoints[chartPoints.length - 1].x} 190 L ${chartPoints[0].x} 190 Z`;

  // Key Metrics & Distributions
  const totalOrdersCount = Number(
    (s?.sales?.total_orders && Number(s?.sales?.total_orders) > 0)
      ? s.sales.total_orders
      : ((s?.sales?.pos_order_count || 0) + (s?.sales?.online_order_count || 0) > 0)
      ? (s?.sales?.pos_order_count || 0) + (s?.sales?.online_order_count || 0)
      : 0
  );
  const deliveredCount = Number(
    (s?.sales?.delivered_orders && Number(s?.sales?.delivered_orders) > 0)
      ? s.sales.delivered_orders
      : (s?.sales?.pipeline?.delivered && Number(s?.sales?.pipeline?.delivered) > 0)
      ? s.sales.pipeline.delivered
      : (s?.sales?.pos_order_count && Number(s?.sales?.pos_order_count) > 0)
      ? s.sales.pos_order_count
      : 0
  );
  const processingCount = Number(s?.sales?.pipeline?.processing ?? 0);
  const pendingCount = Number(s?.sales?.pipeline?.pending ?? 0);
  const shippedCount = Number(s?.sales?.pipeline?.shipped ?? 0);
  const cancelledCount = Number(s?.sales?.pipeline?.cancelled ?? 0);
  const inFulfillmentCount = pendingCount + processingCount + shippedCount;

  const deliveredPct = totalOrdersCount > 0 ? Math.round((deliveredCount / totalOrdersCount) * 100) : 0;
  const processingPct = totalOrdersCount > 0 ? Math.round((processingCount / totalOrdersCount) * 100) : 0;
  const pendingPct = totalOrdersCount > 0 ? Math.round((pendingCount / totalOrdersCount) * 100) : 0;
  const cancelledPct = totalOrdersCount > 0 ? Math.round((cancelledCount / totalOrdersCount) * 100) : 0;

  const aovVal = Number(s?.sales?.aov ?? (totalOrdersCount > 0 ? Math.round(revenueVal / totalOrdersCount) : 0));
  const finishedStockVal = Number(s?.inventory?.finished_stock ?? 0);
  const activeProductsVal = Number(s?.inventory?.active_products ?? s?.inventory?.total_products ?? 0);

  const profitRatio = revenueVal > 0 ? Math.max(0, Math.min(100, Math.round((profitVal / revenueVal) * 100))) : 0;
  const combinedExpenses = expenseVal + payrollVal;
  const expenseRatio = revenueVal > 0 ? Math.max(0, Math.min(100, Math.round((combinedExpenses / revenueVal) * 100))) : 0;

  // Dynamic Category Distribution
  const categoryDist: Array<{ name: string; count: number; percentage: number }> = Array.isArray(s?.category_distribution)
    ? s.category_distribution
    : [];

  const CATEGORY_COLORS = [
    "bg-indigo-500",
    "bg-emerald-500",
    "bg-amber-500",
    "bg-rose-500",
    "bg-sky-500",
    "bg-purple-500",
  ];

  return (
    <div className="text-foreground pb-12 space-y-6 w-full max-w-[1700px] mx-auto px-2 sm:px-4 lg:px-6 font-sans">
      
      {/* ── ⚠️ TELEMETRY CONNECTION & AUTH ERROR BANNER ── */}
      {isError && (
        <div className="bg-rose-50 dark:bg-rose-950/80 border-2 border-rose-500/60 p-4 sm:p-5 rounded-2xl shadow-md text-rose-950 dark:text-rose-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/30 flex items-center justify-center shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight text-rose-900 dark:text-rose-200">
                Dashboard Telemetry Connection Alert
              </h3>
              <p className="text-xs text-rose-700 dark:text-rose-300 mt-1 font-medium">
                {(error as any)?.response?.status === 401
                  ? "Your admin session token has expired or is invalid. Please re-authenticate to view live metrics."
                  : (error as any)?.message || "Failed to reach live backend telemetry service. Displaying last cached metrics."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end shrink-0">
            {(error as any)?.response?.status === 401 && (
              <Link
                href="/adminportal/superadmin/login/"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-xs"
              >
                Re-Authenticate Login
              </Link>
            )}
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 hover:bg-rose-100 dark:hover:bg-slate-800 text-rose-800 dark:text-rose-200 text-xs font-bold flex items-center gap-2 transition-all shadow-xs"
            >
              <RefreshCcw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-rose-500" : ""}`} />
              <span>Retry Connection</span>
            </button>
          </div>
        </div>
      )}

      {/* ── TOP EXECUTIVE HEADER BAR & PERIOD FILTER ── */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white dark:bg-[#0f172a] border border-slate-300 dark:border-slate-700/80 p-5 sm:p-6 rounded-2xl shadow-xs">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="hover:text-foreground transition-colors">Admin Control Center</span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Executive Overview
            </span>
          </nav>
          <div className="flex items-baseline flex-wrap gap-3">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Dashboard
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Telemetry
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time online commerce velocity, courier fulfillment, and manufacturing performance
          </p>
        </div>

        {/* Redesigned Responsive Time-Range & Custom Date Filter Control */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-2xs overflow-x-auto max-w-full">
            <Calendar className="w-3.5 h-3.5 text-indigo-500 ml-2 shrink-0 hidden sm:inline" />
            {[
              { id: "today", label: "Today" },
              { id: "7_days", label: "7D" },
              { id: "30_days", label: "30D" },
              { id: "1_month", label: "1M" },
              { id: "custom", label: "Custom" },
            ].map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  setPeriod(preset.id);
                  if (preset.id !== "custom") {
                    setStartDate("");
                    setEndDate("");
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  period === preset.id
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700/50"
                }`}
              >
                {preset.label}
              </button>
            ))}
          {/* Conditional Styled Custom Date Range Picker Bar */}
          {period === "custom" && (
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/90 px-3 py-1.5 rounded-xl border border-indigo-500/40 shadow-xs animate-in fade-in slide-in-from-top-1 duration-200 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">From:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">To:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md px-2 py-1 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              {(startDate || endDate) && (
                <button
                  onClick={() => {
                    setStartDate("");
                    setEndDate("");
                    setPeriod("today");
                  }}
                  className="text-[10px] text-rose-500 font-bold px-2 py-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 transition-colors"
                  title="Reset Date Range"
                >
                  Reset
                </button>
              )}
            </div>
          )}
        </div>

        {/* Channel Selector */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80 shadow-2xs">
          {[
            { id: "", label: "All" },
            { id: "online", label: "E-Com" },
            { id: "pos", label: "POS" },
          ].map((channel) => (
            <button
              key={channel.id}
              onClick={() => setChannelFilter(channel.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                channelFilter === channel.id
                  ? "bg-[#6366F1] text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700/50"
              }`}
            >
              {channel.label}
            </button>
          ))}
        </div>

          <Link
            href="/adminportal/superadmin/pos/"
            className="px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-xs active:scale-95"
            title="Launch POS Counter Terminal"
          >
            <Store className="w-4 h-4 text-white" />
            <span className="hidden sm:inline">POS Terminal</span>
          </Link>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-2 transition-all shadow-xs active:scale-95"
            title="Refresh Live Metrics"
          >
            <RefreshCcw className={`w-4 h-4 ${isFetching ? "animate-spin text-indigo-500" : "text-slate-500 dark:text-slate-400"}`} />
            <span className="hidden sm:inline">Sync</span>
          </button>
        </div>
      </div>

      {/* ── 🌟 SECTION PANELS & STRICT 4-IN-A-ROW KPI TILES ── */}
      <style>{`
        .dashboard-section-panel {
          background-color: #f1f5f9;
          border: 1.5px solid #cbd5e1;
          border-radius: 1.25rem;
          padding: 1.35rem 1.5rem 1.5rem;
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
          transition: all 0.2s ease-in-out;
        }
        .dark .dashboard-section-panel, [data-theme="dark"] .dashboard-section-panel {
          background-color: #0b1329;
          border: 1.5px solid #334155;
          box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.4);
        }
        .dashboard-kpi-grid {
          display: grid !important;
          grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
          gap: 1.15rem !important;
        }
        @media (max-width: 991px) {
          .dashboard-kpi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 1rem !important;
          }
        }
        @media (max-width: 540px) {
          .dashboard-kpi-grid {
            grid-template-columns: repeat(1, minmax(0, 1fr)) !important;
            gap: 0.875rem !important;
          }
        }
        .saas-kpi-card {
          background-color: #ffffff;
          border: 1.5px solid #cbd5e1;
          border-radius: 1rem;
          padding: 1.25rem;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
        }
        .dark .saas-kpi-card, [data-theme="dark"] .saas-kpi-card {
          background-color: #152238;
          border: 1.5px solid #3b4d6b;
          box-shadow: 0 2px 6px 0 rgba(0, 0, 0, 0.35);
        }
        .saas-kpi-card:hover {
          border-color: #6366f1;
          transform: translateY(-2px);
          box-shadow: 0 8px 16px -4px rgba(99, 102, 241, 0.15);
        }
        .dark .saas-kpi-card:hover {
          border-color: #818cf8;
          box-shadow: 0 8px 18px -4px rgba(0, 0, 0, 0.6);
        }
      `}</style>

      {/* ── 📦 SECTION 1: ORDERS & DELIVERIES (STRICTLY 4 IN A ROW) ── */}
      <section className="dashboard-section-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-300 dark:border-slate-700/90">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center justify-center shrink-0 shadow-xs">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Orders & Deliveries
                </h2>
                <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-0.5 rounded-full border border-indigo-200/80 dark:border-indigo-800/60 uppercase tracking-wider">
                  Storefront Commerce
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Order volume, fulfillment velocity, and logistics delivery tracking
              </p>
            </div>
          </div>
          <Link
            href="/adminportal/superadmin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline transition-colors shrink-0"
          >
            View All Orders <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="dashboard-kpi-grid w-full">
          {/* Card 1: Total Sales */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Sales</span>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/50 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {formatCurrency(revenueVal)}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50">
                  <TrendingUp className="w-3 h-3" /> Live Paid
                </span>
                <span className="text-muted-foreground font-medium truncate">{totalOrdersCount} orders placed</span>
              </div>
            </div>
          </div>

          {/* Card 2: Total Orders */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Orders</span>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/50 flex items-center justify-center shrink-0">
                <ShoppingCart className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {totalOrdersCount} <span className="text-xs text-muted-foreground font-normal">Orders</span>
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/50">
                  +{s?.sales?.orders_today || 0} today
                </span>
                <span className="text-muted-foreground font-medium truncate">{pendingCount} pending</span>
              </div>
            </div>
          </div>

          {/* Card 3: Delivered Orders */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Delivered Orders</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {deliveredCount} <span className="text-xs text-muted-foreground font-normal">Delivered</span>
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50">
                  {deliveredPct}% Rate
                </span>
                <span className="text-muted-foreground font-medium truncate">{cancelledCount} cancelled</span>
              </div>
            </div>
          </div>

          {/* Card 4: In Fulfillment */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">In Fulfillment</span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200/70 dark:border-amber-800/50 flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {inFulfillmentCount} <span className="text-xs text-muted-foreground font-normal">Active</span>
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/50">
                  {shippedCount} In Transit
                </span>
                <span className="text-muted-foreground font-medium truncate">{processingCount} Processing</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 🏭 SECTION 2: OPERATIONS & INVENTORY (STRICTLY 4 IN A ROW) ── */}
      <section className="dashboard-section-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-300 dark:border-slate-700/90">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-center shrink-0 shadow-xs">
              <Boxes className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Operations & Inventory
                </h2>
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 rounded-full border border-emerald-200/80 dark:border-emerald-800/60 uppercase tracking-wider">
                  Factory & Stock
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Operating margins, expenses, finished stock on hand, and order value benchmarks
              </p>
            </div>
          </div>
          <Link
            href="/adminportal/superadmin/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline transition-colors shrink-0"
          >
            View Catalog Stock <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="dashboard-kpi-grid w-full">
          {/* Card 1: Net Operating Profit */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Net Profit</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight">
                {formatCurrency(profitVal)}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50">
                  <Sparkles className="w-3 h-3" /> {marginPct}% Margin
                </span>
                <span className="text-muted-foreground font-medium truncate">Revenue - Costs</span>
              </div>
            </div>
          </div>

          {/* Card 2: Operating Expenses */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Expenses</span>
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-800/50 flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400 font-mono tracking-tight">
                {formatCurrency(expenseVal)}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/50">
                  <ArrowDownRight className="w-3 h-3" /> {expensePct}% of Rev
                </span>
                <span className="text-muted-foreground font-medium truncate">Operating Costs</span>
              </div>
            </div>
          </div>

          {/* Card 3: Finished Goods Inventory */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Finished Inventory</span>
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200/70 dark:border-sky-800/50 flex items-center justify-center shrink-0">
                <Boxes className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {finishedStockVal} <span className="text-xs text-muted-foreground font-normal">Units</span>
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/50">
                  {activeProductsVal} Active Items
                </span>
                <span className="text-muted-foreground font-medium truncate">Ready to Dispatch</span>
              </div>
            </div>
          </div>

          {/* Card 4: Average Order Value (AOV) */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Average Order Value</span>
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 border border-violet-200/70 dark:border-violet-800/50 flex items-center justify-center shrink-0">
                <Layers className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {formatCurrency(aovVal)}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/50">
                  AOV Benchmark
                </span>
                <span className="text-muted-foreground font-medium truncate">{totalOrdersCount} Total Orders</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 🏷️ SECTION 3: CATALOG & PRODUCT INTELLIGENCE (PRODUCT PAGE KPI) ── */}
      <section className="dashboard-section-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-300 dark:border-slate-700/90">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border border-purple-200/80 dark:border-purple-800/60 flex items-center justify-center shrink-0 shadow-xs">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Product &amp; Catalog Health
                </h2>
                <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/50 px-2.5 py-0.5 rounded-full border border-purple-200/80 dark:border-purple-800/60 uppercase tracking-wider">
                  Product Page KPI
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Active apparel catalog items, stock availability status, and category taxonomy distribution
              </p>
            </div>
          </div>
          <Link
            href="/adminportal/superadmin/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline transition-colors shrink-0"
          >
            Manage All Products <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="dashboard-kpi-grid w-full">
          {/* Tile 1: Total Catalog Products */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Catalog Products</span>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/50 flex items-center justify-center shrink-0">
                <Package className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {s?.inventory?.total_products ?? activeProductsVal ?? 0}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/50">
                  Total Items
                </span>
                <span className="text-muted-foreground font-medium truncate">Apparel Master Items</span>
              </div>
            </div>
          </div>

          {/* Tile 2: Active Published Products */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Active Published</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight">
                {s?.inventory?.active_products ?? activeProductsVal ?? 0}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50">
                  Live Status
                </span>
                <span className="text-muted-foreground font-medium truncate">Visible on Storefront</span>
              </div>
            </div>
          </div>

          {/* Tile 3: Out-of-Stock Alerts */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Out of Stock Alerts</span>
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-800/50 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-rose-600 dark:text-rose-400 font-mono tracking-tight">
                {s?.inventory?.out_of_stock_products ?? s?.inventory?.unresolved_alerts_count ?? 0}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/50">
                  Needs Restock
                </span>
                <span className="text-muted-foreground font-medium truncate">Zero Stock Variants</span>
              </div>
            </div>
          </div>

          {/* Tile 4: Product Categories */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Product Categories</span>
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 border border-violet-200/70 dark:border-violet-800/50 flex items-center justify-center shrink-0">
                <Tag className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {s?.inventory?.total_categories ?? categoryDist.length ?? 0}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/50">
                  Taxonomy
                </span>
                <span className="text-muted-foreground font-medium truncate">Active Categories</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 🏬 SECTION 4: OMNICHANNEL REVENUE & POS INTELLIGENCE ── */}
      <section className="dashboard-section-panel space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-300 dark:border-slate-700/90">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-200/80 dark:border-teal-800/60 flex items-center justify-center shrink-0 shadow-xs">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Omnichannel Sales &amp; POS Intelligence
                </h2>
                <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 px-2.5 py-0.5 rounded-full border border-teal-200/80 dark:border-teal-800/60 uppercase tracking-wider">
                  Offline vs Online
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Real-time breakdown between E-Commerce website orders and offline POS retail counter transactions
              </p>
            </div>
          </div>
          <Link
            href="/adminportal/superadmin/finance"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline transition-colors shrink-0"
          >
            View Finance Ledger <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="dashboard-kpi-grid w-full">
          {/* Tile 1: E-Commerce Online Revenue */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">E-Commerce Web Sales</span>
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 border border-sky-200/70 dark:border-sky-800/50 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {formatCurrency(s?.sales?.online_revenue || 0)}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/50">
                  {s?.sales?.online_order_count || 0} Web Orders
                </span>
                <span className="text-muted-foreground font-medium truncate">Online Storefront</span>
              </div>
            </div>
          </div>

          {/* Tile 2: Offline POS Counter Sales */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Offline POS Counter Sales</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight">
                {formatCurrency(s?.sales?.pos_revenue || 0)}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50">
                  {s?.sales?.pos_order_count || 0} POS Receipts
                </span>
                <span className="text-muted-foreground font-medium truncate">Retail Stores</span>
              </div>
            </div>
          </div>

          {/* Tile 3: Total Consolidated Sales */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Combined Sales</span>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/50 flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                {formatCurrency((s?.sales?.online_revenue || 0) + (s?.sales?.pos_revenue || 0))}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/50">
                  Omnichannel Total
                </span>
                <span className="text-muted-foreground font-medium truncate">{totalOrdersCount} Total Transactions</span>
              </div>
            </div>
          </div>

          {/* Tile 4: POS Offline Revenue Ratio */}
          <div className="saas-kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Offline POS Revenue Mix</span>
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border border-purple-200/70 dark:border-purple-800/50 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400 font-mono tracking-tight">
                {((s?.sales?.online_revenue || 0) + (s?.sales?.pos_revenue || 0)) > 0
                  ? Math.round(((s?.sales?.pos_revenue || 0) / ((s?.sales?.online_revenue || 0) + (s?.sales?.pos_revenue || 0))) * 100)
                  : 0}%
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-bold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/50">
                  POS vs Web Ratio
                </span>
                <span className="text-muted-foreground font-medium truncate">Counter Retail Share</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 🔴 CRITICAL SYSTEM ALERTS BANNER ── */}
      {totalCriticalAlerts > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Action Required ({totalCriticalAlerts} System Alerts)
              </h2>
              <div className="flex items-center gap-4 flex-wrap mt-0.5 text-xs text-amber-800 dark:text-amber-200 font-medium">
                {(s?.inventory?.unresolved_alerts_count || 0) > 0 && (
                  <span>⚠️ <strong>{s.inventory.unresolved_alerts_count}</strong> Raw Material Low Stock Alerts</span>
                )}
                {(s?.shipments?.unresolved_shipment_alerts || 0) > 0 && (
                  <span>🚚 <strong>{s.shipments.unresolved_shipment_alerts}</strong> Stuck Courier Parcels / Failed Bookings</span>
                )}
                {(s?.hr?.pending_payroll || 0) > 0 && (
                  <span>💰 <strong>{formatCurrency(s.hr.pending_payroll)}</strong> Unapproved Pending Payroll</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/adminportal/superadmin/raw-materials" className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-neutral-900 font-bold text-xs hover:bg-amber-400 transition-colors shadow-xs">
              Review Inventory Alerts →
            </Link>
            <Link href="/adminportal/superadmin/shipments/failed" className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-border text-foreground font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              Fix Shipments →
            </Link>
          </div>
        </div>
      )}

      {/* ── 📈 SPLIT 2-COLUMN SECTION: SALES TREND & CATEGORY DISTRIBUTION ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 cols on lg, 8 cols on xl): Sales Statistic Trend */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white dark:bg-[#0f172a] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3 flex-wrap gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Sales & Revenue Trend</h2>
              <p className="text-xs text-muted-foreground">Historical revenue curve with dynamic daily average benchmark</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/50">
                <TrendingUp className="w-3.5 h-3.5" /> {formatCurrency(dailyAvgSales)} / Day Avg
              </span>
            </div>
          </div>

          {/* SVG Smooth Wave Chart */}
          <div className="relative pt-2">
            <div className="h-56 w-full flex items-end justify-between gap-1 relative overflow-hidden px-2">
              {/* Horizontal Grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 border-b border-border">
                <div className="border-b border-dashed border-muted-foreground w-full" />
                <div className="border-b border-dashed border-muted-foreground w-full" />
                <div className="border-b border-dashed border-muted-foreground w-full" />
                <div className="border-b border-dashed border-muted-foreground w-full" />
              </div>

              {/* Dynamic Wave SVG Area & Line Path */}
              <svg className="absolute inset-0 w-full h-56 overflow-visible" preserveAspectRatio="none" viewBox="0 0 600 200">
                <defs>
                  <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d={areaPath}
                  fill="url(#salesGradient)"
                />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {chartPoints.map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.revenue > 0 ? "4" : "2"}
                    className={`${pt.revenue > 0 ? "fill-indigo-600 stroke-white dark:stroke-slate-900 stroke-2" : "fill-indigo-400/30"} hover:r-5 transition-all cursor-pointer`}
                  >
                    <title>{`${pt.month}: ${formatCurrency(pt.revenue)}`}</title>
                  </circle>
                ))}
              </svg>
            </div>

            {/* X-Axis Month Labels */}
            <div className="flex justify-between text-[11px] text-muted-foreground font-bold pt-3 px-2 border-t border-border/60">
              {salesTrend.map((m, i) => (
                <span key={i} className="text-center">{m.month}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols on lg, 4 cols on xl): Category & Pipeline Analytics */}
        <div className="lg:col-span-5 xl:col-span-4 bg-white dark:bg-[#0f172a] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 rounded-2xl shadow-xs space-y-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Category & Pipeline Share</h2>
            <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 font-mono bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-0.5 rounded-full border border-indigo-200/70 dark:border-indigo-800/50">Live Analytics</span>
          </div>

          {/* SECTION 1: Product Category Distribution */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-foreground flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-indigo-500" /> Category Catalog Breakdown
              </span>
              <span className="text-[10px] font-bold text-muted-foreground">{categoryDist.length} Categories</span>
            </div>

            <div className="space-y-2.5 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-700/50">
              {categoryDist.length > 0 ? (
                categoryDist.slice(0, 5).map((cat, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-foreground truncate">{cat.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">{cat.count} items</span>
                        <span className="font-mono font-bold text-foreground">{cat.percentage}%</span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        style={{ width: `${cat.percentage}%` }}
                        className={`h-full ${CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} transition-all`}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-3 text-center text-xs text-muted-foreground font-medium">
                  No categorized inventory products found.
                </div>
              )}
            </div>
          </div>

          {/* SECTION 2: Order Fulfillment Pipeline */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-foreground flex items-center gap-1.5">
                <ShoppingCart className="w-3.5 h-3.5 text-indigo-500" /> Order Fulfillment Pipeline
              </span>
              <span className="text-[10px] font-bold text-muted-foreground">{totalOrdersCount} Total Orders</span>
            </div>

            <div className="space-y-2 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-700/50 text-[11px]">
              {/* Stacked Progress Bar */}
              <div className="h-3 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex shadow-inner">
                {totalOrdersCount > 0 ? (
                  <>
                    <div style={{ width: `${deliveredPct}%` }} className="bg-emerald-500 h-full transition-all" title={`Delivered: ${deliveredCount}`} />
                    <div style={{ width: `${processingPct}%` }} className="bg-indigo-500 h-full transition-all" title={`Processing: ${processingCount}`} />
                    <div style={{ width: `${pendingPct}%` }} className="bg-amber-500 h-full transition-all" title={`Pending: ${pendingCount}`} />
                    <div style={{ width: `${cancelledPct}%` }} className="bg-rose-500 h-full transition-all" title={`Cancelled: ${cancelledCount}`} />
                  </>
                ) : (
                  <div className="w-full bg-muted/40 h-full text-center text-[9px] text-muted-foreground font-semibold flex items-center justify-center">
                    No orders recorded yet
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1 text-[10px] font-bold">
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">● {deliveredCount} Delivered</span>
                <span className="text-indigo-600 dark:text-indigo-400 flex items-center gap-1">● {processingCount} Processing</span>
                <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1">● {pendingCount} Pending</span>
                <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">● {cancelledCount} Cancelled</span>
              </div>
            </div>
          </div>

          {/* SECTION 3: Cost & Margin Split */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-foreground flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-indigo-500" /> Operating Margin Ratio
              </span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 font-mono">{marginPct}% Net Margin</span>
            </div>

            <div className="space-y-2 bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-700/50 text-xs">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Net Profit</span>
                  <span className="font-mono font-bold">{formatCurrency(profitVal)}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div style={{ width: `${profitRatio}%` }} className="h-full bg-emerald-500 transition-all" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="font-bold text-rose-500">Operating Expenses & Payroll</span>
                  <span className="font-mono font-bold">{formatCurrency(combinedExpenses)}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div style={{ width: `${expenseRatio}%` }} className="h-full bg-rose-500 transition-all" />
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* ── 📋 WOWDASH RECENT ACTIVITY TABLE & TOP PERFORMERS SIDEBAR ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Recent Orders & Activity Table (8 Cols on xl, 7 Cols on lg) */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white dark:bg-[#0f172a] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3 flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTableTab("orders")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  tableTab === "orders"
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                Recent Orders ({recentOrdersData?.length || 0})
              </button>
              <button
                onClick={() => setTableTab("work_orders")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  tableTab === "work_orders"
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                Factory Production ({s?.operations?.active_work_orders || 0})
              </button>
            </div>

            <Link href="/adminportal/superadmin/orders" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Table Data */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] text-left text-xs">
              <thead>
                <tr className="border-b border-border/60 text-muted-foreground font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3">Customer / Details</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 font-medium">
                {recentOrdersData && recentOrdersData.length > 0 ? (
                  recentOrdersData.map((ord: any) => (
                    <tr key={ord.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold flex items-center justify-center text-xs shrink-0 border border-slate-200 dark:border-slate-700">
                            {ord.customer_name ? ord.customer_name.charAt(0).toUpperCase() : "C"}
                          </div>
                          <div>
                            <span className="font-bold text-foreground block">{ord.customer_name || "Guest Customer"}</span>
                            <span className="text-[10px] text-muted-foreground font-mono">#{ord.order_number || ord.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-muted-foreground font-mono">
                        {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : "Today"}
                      </td>
                      <td className="py-3 px-3 font-bold font-mono text-foreground">
                        {formatCurrency(ord.grand_total || 0)}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          ord.status === "completed" || ord.status === "delivered"
                            ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            : ord.status === "processing"
                            ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                            : ord.status === "pending"
                            ? "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                            : "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                        }`}>
                          {ord.status || "Pending"}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Link href={`/adminportal/superadmin/orders/${ord.id}`} className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-foreground inline-flex items-center">
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground text-xs">
                      No recent transactions available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Performers / Best Sellers Leaderboard (4 Cols on xl, 5 Cols on lg) */}
        <div className="lg:col-span-5 xl:col-span-4 bg-white dark:bg-[#0f172a] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 rounded-2xl shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-amber-500" /> Stock & Top Performers
            </h2>
            <Link href="/adminportal/superadmin/products" className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
              View All &gt;
            </Link>
          </div>

          {/* Leaderboard Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-xs shrink-0 border border-indigo-200/70 dark:border-indigo-800/50">
                  👗
                </div>
                <div>
                  <span className="font-bold text-foreground text-xs block">Finished Apparel Stock</span>
                  <span className="text-[10px] text-muted-foreground">{s?.inventory?.active_products || 0} active catalog items</span>
                </div>
              </div>
              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 text-xs">
                {s?.inventory?.finished_stock || 0} pcs
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 font-bold flex items-center justify-center text-xs shrink-0 border border-sky-200/70 dark:border-sky-800/50">
                  🧵
                </div>
                <div>
                  <span className="font-bold text-foreground text-xs block">Raw Fabric Inventory</span>
                  <span className="text-[10px] text-muted-foreground">{s?.operations?.total_suppliers || 0} verified suppliers</span>
                </div>
              </div>
              <span className="font-mono font-bold text-sky-600 dark:text-sky-400 text-xs">
                {s?.operations?.raw_material_stock || 0} units
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center text-xs shrink-0 border border-emerald-200/70 dark:border-emerald-800/50">
                  ✂️
                </div>
                <div>
                  <span className="font-bold text-foreground text-xs block">Tailor Staff Attendance</span>
                  <span className="text-[10px] text-muted-foreground">{s?.hr?.total_workers || 0} total active workers</span>
                </div>
              </div>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-xs">
                {s?.hr?.present_today || 0} Present
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* ── 💸 QUICK OPERATING EXPENSE MODAL ── */}

      {/* ── 💸 QUICK OPERATING EXPENSE MODAL ── */}
      {showQuickExpenseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-card p-6 max-w-md w-full border border-rose-500/30 rounded-2xl space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="font-extrabold text-foreground text-base flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-rose-600 dark:text-rose-400" /> Record Operating Expense
              </h3>
              <button
                onClick={() => setShowQuickExpenseModal(false)}
                className="text-muted-foreground hover:text-foreground text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleRecordExpense} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-foreground block mb-1">Expense Amount (৳)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 2500"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  className="w-full bg-accent/30 border border-border p-2.5 rounded-xl font-mono text-lg font-black text-rose-600 dark:text-rose-400 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-foreground block mb-1">Category</label>
                <select
                  value={expenseCategory}
                  onChange={(e) => setExpenseCategory(e.target.value)}
                  className="w-full bg-accent/30 border border-border p-2.5 rounded-xl text-foreground text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="Utility / Bills">Utility / Electricity Bills</option>
                  <option value="Rent">Factory / Store Rent</option>
                  <option value="Packaging / Supplies">Packaging / Shipping Supplies</option>
                  <option value="Maintenance / Repairs">Equipment Maintenance</option>
                  <option value="Miscellaneous">Miscellaneous</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-foreground block mb-1">Notes / Reason</label>
                <input
                  type="text"
                  placeholder="e.g. August electricity bill payment"
                  value={expenseNote}
                  onChange={(e) => setExpenseNote(e.target.value)}
                  className="w-full bg-accent/30 border border-border p-2.5 rounded-xl text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowQuickExpenseModal(false)}
                  className="px-4 py-2 rounded-xl bg-accent hover:bg-accent/80 text-foreground text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingExpense}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-sm"
                >
                  {isSubmittingExpense ? "Saving..." : "Save Expense Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
