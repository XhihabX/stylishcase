"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { resolveSteadfastParcelStatus, formatSyncTimeAgo } from "@/lib/utils/steadfastStatus";
import {
  Truck,
  Search,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  Filter,
  Loader2,
  DollarSign,
  Wallet,
} from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { formatCurrency } from "@/lib/utils";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";

export default function AdminShipmentsPage() {
  const { toast } = useAdminFeedback();
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [issuesOnly, setIssuesOnly] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [refreshingId, setRefreshingId] = useState<number | null>(null);

  const { data: balanceData } = useQuery({
    queryKey: ["admin-steadfast-balance"],
    queryFn: async () => {
      const res = await apiClient.get("/shipments/finance/balance");
      return res.data.data;
    },
    refetchInterval: 30000,
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-shipments", statusFilter, search, issuesOnly, page],
    queryFn: async () => {
      const res = await apiClient.get("/shipments", {
        params: {
          status: statusFilter || undefined,
          search: search || undefined,
          issues_only: issuesOnly ? "true" : undefined,
          page,
          per_page: 20,
        },
      });
      return res.data;
    },
    refetchInterval: 30000,
  });

  const shipments = data?.data || [];
  const meta = data?.meta || {};
  const summary = meta?.summary || {};
  const issuesFeed = meta?.issues_feed || [];

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isBulkBooking, setIsBulkBooking] = useState<boolean>(false);
  const [isBulkRefreshing, setIsBulkRefreshing] = useState<boolean>(false);
  const [isSyncingAll, setIsSyncingAll] = useState<boolean>(false);
  const [printShipment, setPrintShipment] = useState<any | null>(null);

  // Automatic background Steadfast live status sync (throttled to 2m server-side)
  useEffect(() => {
    let active = true;
    const runAutoSync = async () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      try {
        const res = await apiClient.post("/shipments/sync-active");
        if (active && Number(res.data?.data?.updated_count || 0) > 0) {
          refetch();
        }
      } catch {
        // Silent background sync — never interrupt admin workflow
      }
    };
    runAutoSync();
    const interval = setInterval(runAutoSync, 180000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [refetch]);

  const handleSyncAllSteadfast = async () => {
    setIsSyncingAll(true);
    try {
      const res = await apiClient.post("/shipments/sync-active?force=1");
      toast.success(res.data?.message || "Steadfast parcel statuses synced!");
      await refetch();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to sync Steadfast statuses.");
    } finally {
      setIsSyncingAll(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === shipments.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(shipments.map((s: any) => s.id));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkBookSteadfast = async () => {
    if (selectedIds.length === 0) return;
    const orderIds = shipments
      .filter((s: any) => selectedIds.includes(s.id) && s.order_id)
      .map((s: any) => s.order_id);

    if (orderIds.length === 0) return;
    setIsBulkBooking(true);
    try {
      const res = await apiClient.post("/shipments/bulk-book-steadfast", {
        order_ids: orderIds,
      });
      toast.success(res.data.message || "Bulk Steadfast booking completed!");
      setSelectedIds([]);
      refetch();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to bulk book shipments.");
    } finally {
      setIsBulkBooking(false);
    }
  };

  const handleBulkRefreshStatus = async () => {
    if (selectedIds.length === 0) return;
    const orderIds = shipments
      .filter((s: any) => selectedIds.includes(s.id) && s.order_id)
      .map((s: any) => s.order_id);

    if (orderIds.length === 0) return;
    setIsBulkRefreshing(true);
    try {
      const res = await apiClient.post("/shipments/bulk-refresh-status", {
        order_ids: orderIds,
      });
      toast.success(res.data.message || "Bulk status refresh completed!");
      setSelectedIds([]);
      refetch();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to bulk refresh statuses.");
    } finally {
      setIsBulkRefreshing(false);
    }
  };

  const handleRefreshSingle = async (shipmentId: number) => {
    setRefreshingId(shipmentId);
    try {
      await apiClient.post(`/shipments/${shipmentId}/refresh`);
      toast.success("Shipment status refreshed successfully!");
      refetch();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to refresh status.");
    } finally {
      setRefreshingId(null);
    }
  };

  const getStatusBadge = (shipment: any) => {
    const info = resolveSteadfastParcelStatus(shipment);
    const syncAgo = formatSyncTimeAgo(shipment?.last_synced_at);
    return (
      <div className="inline-flex flex-col items-end md:items-start gap-0.5">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${info.badgeClass}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${info.dotClass}`} />
          {info.label}
        </span>
        {syncAgo && (
          <span className="text-[10px] text-muted-foreground font-mono">
            Synced {syncAgo}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Truck className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Shipments & Consignments Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">
              SaaS-Grade Courier Fulfillment, Steadfast API Direct Sync & Automated COD Ledger
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/adminportal/superadmin/shipments/remittances"
            className="admin-btn-secondary"
          >
            <Wallet className="h-4 w-4 text-cyan-400" /> Remittances & Ledger
          </Link>
          <Link
            href="/adminportal/superadmin/shipments/failed"
            className="admin-btn-secondary"
          >
            <AlertTriangle className="h-4 w-4 text-rose-400" /> Failed Bookings Queue
          </Link>
          <button
            onClick={handleSyncAllSteadfast}
            disabled={isSyncingAll}
            className="admin-btn-primary disabled:opacity-60"
          >
            {isSyncingAll ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            {isSyncingAll ? "Syncing Steadfast..." : "Sync All Statuses"}
          </button>
        </div>
      </div>

      {/* Executive Shipments KPI Strip (Responsive Grid) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider truncate">Courier Wallet</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono tracking-tight truncate">
              {formatCurrency(balanceData?.steadfast_balance || 0)}
            </div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Steadfast live account balance</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider truncate">In Transit</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-cyan-500/10 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-cyan-600 dark:text-cyan-400 font-mono tracking-tight truncate">
              {summary.in_transit || 0}
            </div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Active courier parcels</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider truncate">Delivered Parcels</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight truncate">
              {summary.delivered_count || 0}
            </div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Successfully completed</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider truncate">COD Collection</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight truncate">
              {formatCurrency(summary.total_cod || 0)}
            </div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Pending courier remittance</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs, Search Bar & High-Density Toolbar */}
      <div className="admin-glass-card p-4 space-y-4">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative w-full lg:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tracking code, CID, recipient, phone..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="admin-input w-full pl-10 pr-4"
            />
          </div>
        </div>

        {/* Status Filter Tabs & Bulk Actions Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/[0.08]">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none">
            {[
              { key: "", label: "All Shipments" },
              { key: "pending", label: "Pending" },
              { key: "in_transit", label: "In Transit" },
              { key: "delivered", label: "Delivered" },
              { key: "returned", label: "Returned/Failed" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => { setStatusFilter(tab.key); setPage(1); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  statusFilter === tab.key
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md border border-indigo-400/30"
                    : "bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white border border-white/[0.06]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Bulk Selection Actions */}
          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-3 py-2 rounded-xl w-full sm:w-auto">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-300">{selectedIds.length} selected</span>
              <button
                disabled={isBulkBooking}
                onClick={handleBulkBookSteadfast}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 disabled:opacity-50"
              >
                {isBulkBooking ? <Loader2 className="w-3 h-3 animate-spin" /> : <Truck className="w-3 h-3" />} Bulk Book Courier
              </button>
              <button
                disabled={isBulkRefreshing}
                onClick={handleBulkRefreshStatus}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 disabled:opacity-50"
              >
                {isBulkRefreshing ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />} Bulk Refresh Status
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Shipments — Mobile Cards (< md) + Desktop Table (md+) */}
      <div className="admin-glass-card overflow-hidden">
        {/* Mobile Cards View */}
        <div className="md:hidden divide-y divide-border/50">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="p-4 space-y-2">
                <div className="h-4 w-1/2 rounded bg-muted/40 animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-muted/30 animate-pulse" />
              </div>
            ))
          ) : shipments.length === 0 ? (
            <div className="px-5 py-14 text-center text-muted-foreground">
              <Truck className="h-10 w-10 text-indigo-400/30 mx-auto mb-2.5" />
              <p className="text-foreground font-semibold text-sm">No shipments matching criteria found.</p>
            </div>
          ) : (
            shipments.map((s: any) => {
              const isSelected = selectedIds.includes(s.id);
              const trackingCode = s.tracking_code || s.tracking_number;
              const trackingUrl = trackingCode ? `https://steadfast.com.bd/t/${trackingCode}` : null;

              return (
                <div key={s.id} className={`p-3 space-y-2 ${isSelected ? "bg-indigo-500/10" : ""}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(s.id)}
                        className="mt-0.5 rounded border-border text-primary h-4 w-4 cursor-pointer shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="font-mono font-extrabold text-cyan-400 text-xs block truncate">
                          {trackingCode || "Unbooked"}
                        </span>
                        <span className="text-[10.5px] text-muted-foreground block">
                          Order: {s.order?.order_number || `#${s.order_id}`}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-black text-[13px] text-foreground">
                        {formatCurrency(s.cod_amount ?? s.order?.grand_total ?? 0)}
                      </p>
                      <div className="mt-0.5">{getStatusBadge(s)}</div>
                    </div>
                  </div>

                  <div className="text-xs bg-accent/25 rounded-lg px-2.5 py-1.5 border border-border/50 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-[12px] text-foreground truncate">
                        {s.recipient_name || s.order?.guest_name || "Customer"}
                      </p>
                      {(s.recipient_phone || s.order?.guest_phone) && (
                        <a
                          href={`tel:${s.recipient_phone || s.order?.guest_phone}`}
                          className="font-mono text-[10.5px] text-primary hover:underline"
                        >
                          {s.recipient_phone || s.order?.guest_phone}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPrintShipment(s)}
                      className="flex-1 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 text-[11px] font-bold"
                    >
                      Print Label
                    </button>
                    {trackingUrl && (
                      <a
                        href={trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-1.5 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 text-[11px] font-bold text-center inline-flex items-center justify-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> Track
                      </a>
                    )}
                    <button
                      type="button"
                      disabled={refreshingId === s.id}
                      onClick={() => handleRefreshSingle(s.id)}
                      className="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-400 border border-cyan-500/30"
                      title="Sync Live Courier Status"
                    >
                      {refreshingId === s.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-3 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.length > 0 && selectedIds.length === shipments.length}
                    onChange={toggleSelectAll}
                    className="rounded border-white/20 bg-black/40"
                  />
                </th>
                <th className="px-4 py-3 min-w-[140px]">Tracking & CID</th>
                <th className="px-4 py-3 min-w-[130px]">Order #</th>
                <th className="px-4 py-3 min-w-[180px]">Recipient Details</th>
                <th className="px-4 py-3 min-w-[120px] text-right">COD Amount</th>
                <th className="px-4 py-3 min-w-[120px]">Delivery Status</th>
                <th className="px-4 py-3 min-w-[140px] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {isLoading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4 py-4"><div className="h-6 rounded bg-muted/40 animate-pulse" /></td></tr>
                ))
              ) : shipments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center text-muted-foreground">
                    <Truck className="h-10 w-10 text-indigo-400/30 mx-auto mb-3" />
                    <p className="text-slate-300 font-semibold">No shipments matching criteria found.</p>
                  </td>
                </tr>
              ) : (
                shipments.map((s: any) => {
                  const isSelected = selectedIds.includes(s.id);
                  const trackingCode = s.tracking_code || s.tracking_number;
                  const trackingUrl = trackingCode ? `https://steadfast.com.bd/t/${trackingCode}` : null;

                  return (
                    <tr key={s.id} className={`hover:bg-accent/20 transition-colors ${isSelected ? "bg-indigo-500/10" : ""}`}>
                      {/* Checkbox */}
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(s.id)}
                          className="rounded border-white/20 bg-black/40"
                        />
                      </td>

                      {/* Tracking & Identifiers */}
                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          <span className="font-mono font-extrabold text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 text-xs inline-block">
                            {trackingCode || "Unbooked"}
                          </span>
                          {s.consignment_id && (
                            <p className="text-[10px] text-slate-400 font-mono">CID: {s.consignment_id}</p>
                          )}
                          <p className="text-[10px] text-indigo-400 uppercase font-bold tracking-wider">{s.courier || "Steadfast"}</p>
                        </div>
                      </td>

                      {/* Order Details */}
                      <td className="px-4 py-3">
                        <Link
                          href={`/adminportal/superadmin/orders/${s.order_id}`}
                          className="font-bold text-white text-xs hover:text-indigo-400 transition-colors flex items-center gap-1"
                        >
                          {s.order?.order_number || `Order #${s.order_id}`}
                          <ExternalLink className="h-3 w-3 text-slate-400" />
                        </Link>
                        <p className="text-[11px] text-slate-400">{s.order?.customer?.name || "Customer"}</p>
                      </td>

                      {/* Recipient Info */}
                      <td className="px-4 py-3">
                        <p className="font-bold text-white text-xs">{s.recipient_name || "N/A"}</p>
                        <p className="text-[11px] text-slate-400 font-mono">{s.recipient_phone}</p>
                        <p className="text-[10px] text-slate-400 line-clamp-1 max-w-[220px]">{s.recipient_address}</p>
                      </td>

                      {/* COD & Fee */}
                      <td className="px-4 py-3 text-right">
                        <p className="font-extrabold text-emerald-400 font-mono text-xs">{formatCurrency(s.cod_amount || 0)}</p>
                        <p className="text-[10px] text-slate-400 font-mono">Fee: {formatCurrency(s.delivery_fee || 0)}</p>
                      </td>

                      {/* Courier Status */}
                      <td className="px-4 py-3">
                        {getStatusBadge(s)}
                      </td>

                      {/* Row Actions */}
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        {trackingUrl && (
                          <a
                            href={trackingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-1 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 hover:bg-indigo-500/20 text-xs font-bold inline-flex items-center gap-1"
                            title="Open Steadfast Live Tracking Portal"
                          >
                            <ExternalLink className="w-3 h-3" /> Track
                          </a>
                        )}
                        <button
                          onClick={() => setPrintShipment(s)}
                          className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20 text-xs font-bold inline-flex items-center gap-1"
                          title="Print Courier Shipping Label / Sticker"
                        >
                          Label
                        </button>
                        <button
                          disabled={refreshingId === s.id}
                          onClick={() => handleRefreshSingle(s.id)}
                          className="p-1 rounded text-cyan-400 hover:bg-cyan-500/10 inline-flex items-center"
                          title="Sync Live Courier Status"
                        >
                          {refreshingId === s.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {meta && Number(meta.last_page || 1) > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/[0.08]">
            <p className="text-xs text-muted-foreground">
              Page {meta.current_page || page} of {meta.last_page} ({meta.total || shipments.length} shipments)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-accent disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= Number(meta.last_page || 1)}
                onClick={() => setPage((p) => Math.min(Number(meta.last_page || 1), p + 1))}
                className="px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-accent disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── PRINT SHIPPING LABEL STICKER MODAL ── */}
      {printShipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-white text-black p-6 rounded-2xl max-w-sm w-full shadow-2xl space-y-4 border border-slate-300 font-sans">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-indigo-600" />
                <span className="font-black text-sm uppercase tracking-wider">Steadfast Courier</span>
              </div>
              <button onClick={() => setPrintShipment(null)} className="text-slate-400 hover:text-black text-xs font-bold">✕ Close</button>
            </div>

            {/* Sticker Format */}
            <div id="printable-area" className="border-2 border-dashed border-slate-300 p-4 rounded-xl space-y-3 bg-slate-50">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Consignment Code</p>
                  <p className="font-mono font-black text-base text-indigo-700">{printShipment.tracking_code || printShipment.tracking_number || "UNBOOKED"}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase font-bold text-slate-500">Order #</p>
                  <p className="font-bold text-xs">{printShipment.order?.order_number || `#${printShipment.order_id}`}</p>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-2 space-y-1">
                <p className="text-[10px] uppercase font-bold text-slate-500">Recipient Details</p>
                <p className="font-black text-sm">{printShipment.recipient_name}</p>
                <p className="font-mono text-xs font-bold text-slate-800">{printShipment.recipient_phone}</p>
                <p className="text-xs text-slate-600 line-clamp-2">{printShipment.recipient_address}</p>
              </div>

              <div className="border-t border-slate-200 pt-2 flex justify-between items-center">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">COD Collection</p>
                  <p className="font-black text-emerald-700 text-base">{formatCurrency(printShipment.cod_amount || 0)}</p>
                </div>
                <div className="px-2 py-1 bg-slate-200 rounded text-[10px] font-bold uppercase">
                  {printShipment.courier || "Steadfast"}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
              >
                🖨️ Print Label Sticker
              </button>
              <button
                onClick={() => setPrintShipment(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
