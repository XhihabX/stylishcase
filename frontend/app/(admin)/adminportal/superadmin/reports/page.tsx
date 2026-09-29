"use client";

import { useSalesReport, useInventoryValuation, useProfitabilityReport } from "@/lib/hooks/useReports";
import { formatCurrency } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api/baseUrl";
import { BarChart3, TrendingUp, PackageSearch, Loader2, DollarSign, Download, ArrowUpRight } from "lucide-react";
import { useState, useEffect } from "react";

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState({
    start_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0]
  });
  
  const [activeTab, setActiveTab] = useState("sales");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam) {
      if (['sales', 'stock', 'profit', 'best_selling'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  const { data: sales, isLoading: salesLoading } = useSalesReport(dateRange);
  const { data: inventory, isLoading: invLoading } = useInventoryValuation();
  const { data: profitData, isLoading: profitLoading } = useProfitabilityReport(dateRange);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <BarChart3 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Reports & Executive Analytics
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Business intelligence, valuation, sales trends, and profitability metrics</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 bg-white/[0.04] border border-white/10 p-2 rounded-xl text-xs font-semibold">
          <input type="date" value={dateRange.start_date} onChange={e => setDateRange({...dateRange, start_date: e.target.value})} className="bg-transparent border-none text-xs px-2 py-1 outline-none text-white font-medium" />
          <span className="text-slate-400">to</span>
          <input type="date" value={dateRange.end_date} onChange={e => setDateRange({...dateRange, end_date: e.target.value})} className="bg-transparent border-none text-xs px-2 py-1 outline-none text-white font-medium" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3 overflow-x-auto scrollbar-none flex-nowrap">
        <button onClick={() => setActiveTab('sales')} className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'sales' ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30' : 'bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white border border-white/[0.06]'}`}>Sales Revenue Report 📊</button>
        <button onClick={() => setActiveTab('stock')} className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'stock' ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30' : 'bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white border border-white/[0.06]'}`}>Stock Valuation Report 📦</button>
        <button onClick={() => setActiveTab('profit')} className={`px-4 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 ${activeTab === 'profit' ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30' : 'bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white border border-white/[0.06]'}`}>Product Profitability 💰</button>
      </div>

      {activeTab === 'sales' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-xl p-6 relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-500"></div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground flex items-center gap-2"><TrendingUp className="h-5 w-5 text-emerald-500" /> Sales Revenue</h2>
              {salesLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Revenue ({dateRange.start_date} to {dateRange.end_date})</p>
              <p className="text-4xl font-bold text-foreground">{formatCurrency(sales?.summary?.total_revenue || 0)}</p>
              <p className="text-sm font-medium text-muted-foreground">from {sales?.summary?.total_orders || 0} orders</p>
            </div>
            
            {sales && sales.channels?.length > 0 && (
              <div className="mt-6 pt-6 border-t border-border/50">
                <h3 className="text-xs font-semibold uppercase text-muted-foreground mb-3">By Channel</h3>
                <div className="space-y-3">
                  {sales.channels.map((c: any) => (
                    <div key={c.channel} className="flex justify-between items-center text-sm">
                      <span className="capitalize text-foreground font-medium">{c.channel}</span>
                      <span className="font-semibold">{formatCurrency(c.revenue)} <span className="text-xs text-muted-foreground font-normal ml-1">({c.orders} orders)</span></span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'stock' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-xl p-6 relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-500"></div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground flex items-center gap-2"><PackageSearch className="h-5 w-5 text-blue-500" /> Inventory Valuation</h2>
              {invLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
            </div>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Total Estimated Stock Value (at Selling Price)</p>
              <p className="text-4xl font-bold text-foreground">{formatCurrency(inventory?.total_value || 0)}</p>
              <p className="text-sm font-medium text-muted-foreground">across {inventory?.total_items || 0} items currently in stock</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profit' && (
        <div className="space-y-6">
          {/* Summary KPIs (Single Row) */}
          <div className="flex flex-nowrap overflow-x-auto gap-4 scrollbar-none pb-1 snap-x snap-mandatory">
            <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] rounded-xl p-5 min-w-[200px] flex-1 shrink-0 snap-start">
              <p className="text-xs text-muted-foreground font-medium uppercase">Gross Revenue</p>
              <p className="text-2xl font-bold text-foreground mt-1">{formatCurrency(profitData?.summary?.total_revenue || 0)}</p>
            </div>
            <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] rounded-xl p-5 min-w-[200px] flex-1 shrink-0 snap-start">
              <p className="text-xs text-muted-foreground font-medium uppercase">Total COGS</p>
              <p className="text-2xl font-bold text-rose-400 mt-1">{formatCurrency(profitData?.summary?.total_cogs || 0)}</p>
            </div>
            <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] rounded-xl p-5 min-w-[200px] flex-1 shrink-0 snap-start">
              <p className="text-xs text-muted-foreground font-medium uppercase">Gross Profit</p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">{formatCurrency(profitData?.summary?.total_profit || 0)}</p>
            </div>
            <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] rounded-xl p-5 min-w-[200px] flex-1 shrink-0 snap-start">
              <p className="text-xs text-muted-foreground font-medium uppercase">Overall Margin</p>
              <p className="text-2xl font-bold text-blue-400 mt-1">{profitData?.summary?.overall_margin || 0}%</p>
            </div>
          </div>

          {/* Table & CSV export */}
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-400" /> Per-Product Profitability & Margin Breakdown
              </h2>
              <a
                href={`${getApiBaseUrl()}/reports/profitability?export=csv&start_date=${dateRange.start_date}&end_date=${dateRange.end_date}`}
                download
                className="px-3 py-1.5 rounded-lg bg-accent hover:bg-accent/80 text-xs font-semibold text-foreground flex items-center gap-1.5 border border-border self-start sm:self-auto"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </a>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-accent/20">
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">Product & SKU</th>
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
                      <td className="px-5 py-3 text-right font-medium text-foreground">{formatCurrency(row.gross_revenue)}</td>
                      <td className="px-5 py-3 text-right text-rose-400 font-medium">{formatCurrency(row.total_cogs)}</td>
                      <td className="px-5 py-3 text-right font-bold text-emerald-400">{formatCurrency(row.gross_profit)}</td>
                      <td className="px-5 py-3 text-right">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold ${row.margin_pct >= 30 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : row.margin_pct >= 15 ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'}`}>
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
