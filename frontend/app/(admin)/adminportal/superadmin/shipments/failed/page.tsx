"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  ChevronLeft,
  Loader2,
  Search,
  Clock,
  XCircle,
  Truck,
  ShieldCheck,
} from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";

export default function AdminFailedBookingsPage() {
  const { toast, confirm: confirmAction } = useAdminFeedback();
  const [filter, setFilter] = useState<string>("unresolved");
  const [page, setPage] = useState<number>(1);
  const [actionId, setActionId] = useState<number | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-failed-bookings", filter, page],
    queryFn: async () => {
      const res = await apiClient.get("/shipments/failed-bookings", {
        params: { filter, page, per_page: 20 },
      });
      return res.data;
    },
    refetchInterval: 20000,
  });

  const failedBookings = data?.data || [];
  const meta = data?.meta || {};

  const handleRetry = async (id: number) => {
    setActionId(id);
    try {
      const res = await apiClient.post(`/shipments/failed-bookings/${id}/retry`);
      toast.success(res.data.message || "Booking retried successfully!");
      refetch();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to retry booking.");
    } finally {
      setActionId(null);
    }
  };

  const handleResolve = async (id: number) => {
    const ok = await confirmAction({
      title: "Resolve Failed Booking",
      message: "Are you sure you want to mark this failed booking as resolved manually?",
      confirmText: "Mark Resolved",
    });
    if (!ok) return;
    setActionId(id);
    try {
      const res = await apiClient.post(`/shipments/failed-bookings/${id}/resolve`);
      toast.success(res.data.message || "Marked issue as resolved!");
      refetch();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to resolve issue.");
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/adminportal/superadmin/shipments/"
            className="rounded-xl p-2 text-muted-foreground hover:bg-accent border border-border transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Failed Bookings Queue</h1>
              {meta.unresolved_count > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse">
                  {meta.unresolved_count} Unresolved
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Review and retry failed courier dispatch attempts, address issues, or mark resolved manually.
            </p>
          </div>
        </div>

        <button
          onClick={() => refetch()}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-bold text-foreground transition-all flex items-center gap-2"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Queue
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-black/40 p-2 rounded-2xl border border-white/[0.08] w-full sm:w-auto overflow-x-auto scrollbar-none flex-nowrap">
        {[
          { key: "unresolved", label: `Unresolved Issues (${meta.unresolved_count || 0})` },
          { key: "resolved", label: `Resolved (${meta.resolved_count || 0})` },
          { key: "all", label: "All Logged Attempts" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => { setFilter(tab.key); setPage(1); }}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${
              filter === tab.key
                ? "bg-rose-600 text-white shadow-md shadow-rose-600/20"
                : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Queue Table */}
      <div className="bg-card border border-border shadow-sm rounded-2xl overflow-hidden">
        {/* Mobile Failed Booking Cards */}
        <div className="md:hidden divide-y divide-border/60">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-4"><div className="h-14 rounded-xl bg-muted/40 animate-pulse" /></div>
            ))
          ) : failedBookings.length === 0 ? (
            <div className="p-10 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-500/40 mx-auto mb-2" />
              <p className="text-sm font-semibold text-foreground">No failed booking logs.</p>
            </div>
          ) : (
            failedBookings.map((fb: any) => (
              <div key={fb.id} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <Link
                    href={`/adminportal/superadmin/orders/${fb.order_id}`}
                    className="font-bold text-sm text-foreground hover:text-primary"
                  >
                    {fb.order?.order_number || `Order #${fb.order_id}`}
                  </Link>
                  <span className="text-[10.5px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                    {fb.courier || "Steadfast"}
                  </span>
                </div>
                <p className="text-xs text-rose-600 dark:text-rose-300 bg-rose-500/10 rounded-lg p-2 border border-rose-500/20">
                  {fb.error_message || "Courier API booking error"}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  {!fb.resolved_at && (
                    <button
                      type="button"
                      onClick={() => handleRetry(fb.id)}
                      disabled={actionId === fb.id}
                      className="flex-1 h-10 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {actionId === fb.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                      Retry Booking
                    </button>
                  )}
                  <Link
                    href={`/adminportal/superadmin/orders/${fb.order_id}`}
                    className="h-10 px-3.5 rounded-xl bg-accent text-foreground border border-border text-xs font-bold flex items-center justify-center"
                  >
                    View Order
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-accent/20 text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                <th className="px-5 py-4">Order & Customer</th>
                <th className="px-5 py-4">Courier</th>
                <th className="px-5 py-4">Error Message / Reason</th>
                <th className="px-5 py-4">Attempted At</th>
                <th className="px-5 py-4">Resolution Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-5 py-4"><div className="h-10 rounded-xl bg-muted/30 animate-pulse" /></td></tr>
                ))
              ) : failedBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <CheckCircle2 className="h-12 w-12 text-emerald-400/40 mx-auto mb-3" />
                    <p className="text-foreground font-semibold">No failed booking logs matching current filter.</p>
                    <p className="text-xs text-muted-foreground mt-1">All Steadfast orders were dispatched cleanly!</p>
                  </td>
                </tr>
              ) : (
                failedBookings.map((fb: any) => (
                  <tr key={fb.id} className="hover:bg-accent/20 transition-colors">
                    {/* Order & Customer */}
                    <td className="px-5 py-4">
                      <Link
                        href={`/adminportal/superadmin/orders/${fb.order_id}`}
                        className="font-bold text-foreground text-sm hover:text-primary hover:underline flex items-center gap-1"
                      >
                        {fb.order?.order_number || `Order #${fb.order_id}`}
                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                      </Link>
                      <p className="text-xs text-muted-foreground">{fb.order?.customer?.name || fb.order?.guest_name || "Guest"}</p>
                      <p className="text-[11px] text-muted-foreground">{fb.order?.customer?.phone || fb.order?.guest_phone}</p>
                    </td>

                    {/* Courier */}
                    <td className="px-5 py-4">
                      <span className="uppercase text-xs font-extrabold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
                        {fb.courier}
                      </span>
                    </td>

                    {/* Error Message */}
                    <td className="px-5 py-4 max-w-xs">
                      <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-mono break-words">
                        {fb.error_message}
                      </div>
                    </td>

                    {/* Attempted At */}
                    <td className="px-5 py-4">
                      <p className="text-xs font-mono text-foreground">{fb.attempted_at ? new Date(fb.attempted_at).toLocaleTimeString() : 'N/A'}</p>
                      <p className="text-[10px] text-muted-foreground">{fb.attempted_at ? new Date(fb.attempted_at).toLocaleDateString() : ''}</p>
                    </td>

                    {/* Resolution Status */}
                    <td className="px-5 py-4">
                      {fb.resolved_at ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 className="h-3 w-3" /> Resolved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-rose-500/10 text-rose-400 border border-rose-500/30 animate-pulse">
                          <AlertTriangle className="h-3 w-3" /> Unresolved
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!fb.resolved_at && (
                          <>
                            <button
                              disabled={actionId === fb.id}
                              onClick={() => handleRetry(fb.id)}
                              className="px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 transition-all flex items-center gap-1.5 shadow-md disabled:opacity-50"
                            >
                              {actionId === fb.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                              Retry
                            </button>
                            <button
                              disabled={actionId === fb.id}
                              onClick={() => handleResolve(fb.id)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/40 text-xs font-extrabold border border-emerald-500/30 transition-all flex items-center gap-1.5 disabled:opacity-50"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" /> Mark Resolved
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
