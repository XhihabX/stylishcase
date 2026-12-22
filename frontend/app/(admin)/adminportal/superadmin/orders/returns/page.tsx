"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminClient } from "@/lib/api/adminClient";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, RotateCcw, CheckCircle, PackageCheck, DollarSign, Loader2, XCircle, Search } from "lucide-react";

export default function AdminReturnsPage() {
  const { hasPermission } = useAuth();
  const { toast, confirm: confirmAction } = useAdminFeedback();
  const queryClient = useQueryClient();
  const [selectedReturn, setSelectedReturn] = useState<any>(null);
  const [actionModal, setActionModal] = useState<"receive" | "refund" | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  const [refundAmount, setRefundAmount] = useState("");
  const [refundMethod, setRefundMethod] = useState("cash");

  const { data: returnsData, isLoading } = useQuery<any>({
    queryKey: ["admin-returns", statusFilter, search],
    queryFn: async () => {
      const { data } = await adminClient.get("/returns", {
        params: { status: statusFilter || undefined, search: search || undefined, per_page: 50 },
      });
      return data;
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (returnId: number) => {
      await adminClient.post(`/returns/${returnId}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-returns"] });
      toast.success("Return request approved successfully!");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to approve return request.");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ returnId, reason }: { returnId: number; reason?: string }) => {
      await adminClient.post(`/returns/${returnId}/reject`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-returns"] });
      toast.success("Return request rejected.");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to reject return request.");
    },
  });

  const receiveMutation = useMutation({
    mutationFn: async ({ returnId, items }: { returnId: number, items: any[] }) => {
      await adminClient.post(`/returns/${returnId}/receive`, { items });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-returns"] });
      setActionModal(null);
      toast.success("Returned items received and restocked!");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to mark return as received.");
    },
  });

  const refundMutation = useMutation({
    mutationFn: async ({ returnId, refund_amount, refund_method }: { returnId: number, refund_amount: number, refund_method: string }) => {
      await adminClient.post(`/returns/${returnId}/refund`, { refund_amount, refund_method });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-returns"] });
      setActionModal(null);
      toast.success("Refund disbursed successfully!");
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to disburse refund.");
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "requested": return <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold border border-amber-500/30">Requested</span>;
      case "approved":  return <span className="px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold border border-blue-500/30">Approved</span>;
      case "received":  return <span className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-bold border border-purple-500/30">Received</span>;
      case "refunded":  return <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">Refunded</span>;
      case "rejected":  return <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-400 text-xs font-bold border border-rose-500/30">Rejected</span>;
      default:          return <span className="px-2.5 py-1 rounded-full bg-slate-500/20 text-slate-400 text-xs font-bold border border-slate-500/30">{status}</span>;
    }
  };

  const returns = returnsData?.data || [];

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link href="/adminportal/superadmin/orders/" className="p-2 rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 hover:text-white transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <RotateCcw className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Order Returns & Refunds Ledger
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">
              Manage customer return requests, warehouse inspection intake, and refund disbursements
            </p>
          </div>
        </div>
      </div>

      {/* Uniform 2-Column Mobile / 4-Column Desktop KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] sm:text-xs font-bold text-muted-foreground uppercase tracking-wider truncate">Total Returns</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-foreground font-mono tracking-tight">{returns.length}</div>
            <span className="text-[10.5px] text-muted-foreground font-medium block mt-0.5 truncate">Total return logs</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] sm:text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider truncate">Pending</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/30 flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight">
              {returns.filter((r: any) => r.status === "requested").length}
            </div>
            <span className="text-[10.5px] text-muted-foreground font-medium block mt-0.5 truncate">Awaiting review</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] sm:text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider truncate">Received</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-purple-500/10 text-purple-500 border border-purple-500/30 flex items-center justify-center shrink-0">
              <PackageCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-purple-600 dark:text-purple-400 font-mono tracking-tight">
              {returns.filter((r: any) => r.status === "received").length}
            </div>
            <span className="text-[10.5px] text-muted-foreground font-medium block mt-0.5 truncate">Inspected in stock</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider truncate">Refunded</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight truncate">
              {formatCurrency(returns.reduce((acc: number, r: any) => acc + (Number(r.refund_amount) || 0), 0))}
            </div>
            <span className="text-[10.5px] text-muted-foreground font-medium block mt-0.5 truncate">Total disbursed</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="admin-glass-card p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {[
            { k: "", l: "All" },
            { k: "requested", l: "Requested" },
            { k: "approved", l: "Approved" },
            { k: "received", l: "Received" },
            { k: "refunded", l: "Refunded" },
            { k: "rejected", l: "Rejected" },
          ].map((tab) => (
            <button
              key={tab.k || "all"}
              type="button"
              onClick={() => setStatusFilter(tab.k)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                statusFilter === tab.k
                  ? "bg-primary text-primary-foreground"
                  : "bg-accent/50 text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.l}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, phone..."
            className="admin-input w-full pl-9 py-1.5 text-xs"
          />
        </div>
      </div>

      <div className="bg-card border border-border shadow-sm rounded-2xl overflow-hidden">
        {/* Mobile Return Cards */}
        <div className="md:hidden divide-y divide-border/60">
          {isLoading ? (
            <div className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-primary" /></div>
          ) : !returns.length ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No return requests found.</div>
          ) : (
            returns.map((ret: any) => (
              <div key={ret.id} className="p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-extrabold text-foreground">
                      #{ret.order?.order_number || ret.order_id} · Return #{ret.id}
                    </p>
                    <p className="text-xs font-semibold text-foreground mt-0.5 truncate">
                      {ret.customer?.name || ret.order?.guest_name || "Guest Customer"}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{new Date(ret.requested_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    {getStatusBadge(ret.status)}
                    <p className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      {ret.refund_amount > 0 ? formatCurrency(ret.refund_amount) : "—"}
                    </p>
                  </div>
                </div>
                {ret.reason && (
                  <p className="text-xs text-muted-foreground bg-muted/30 rounded-lg px-2.5 py-1.5 border border-border/50">
                    {ret.reason}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {ret.status === "requested" && (hasPermission("returns.approve") || hasPermission("orders.manage")) && (
                    <>
                      <button
                        type="button"
                        onClick={() => approveMutation.mutate(ret.id)}
                        disabled={approveMutation.isPending}
                        className="flex-1 h-10 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <CheckCircle className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await confirmAction({
                            title: "Reject Return Request",
                            message: `Reject return #${ret.id} for order #${ret.order?.order_number || ret.order_id}?`,
                            confirmText: "Reject Return",
                            destructive: true,
                          });
                          if (ok) rejectMutation.mutate({ returnId: ret.id });
                        }}
                        disabled={rejectMutation.isPending}
                        className="flex-1 h-10 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {ret.status === "approved" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReturn(ret);
                        setActionModal("receive");
                      }}
                      className="flex-1 h-10 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <PackageCheck className="h-3.5 w-3.5" /> Receive &amp; Restock
                    </button>
                  )}
                  {(ret.status === "received" || ret.status === "approved") && ret.status !== "refunded" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReturn(ret);
                        setRefundAmount(ret.order?.grand_total || "0");
                        setActionModal("refund");
                      }}
                      className="flex-1 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <DollarSign className="h-3.5 w-3.5" /> Disburse Refund
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-accent/20">
                <th className="px-5 py-3.5 font-medium text-muted-foreground">Return ID / Date</th>
                <th className="px-5 py-3.5 font-medium text-muted-foreground">Order #</th>
                <th className="px-5 py-3.5 font-medium text-muted-foreground">Customer</th>
                <th className="px-5 py-3.5 font-medium text-muted-foreground">Reason</th>
                <th className="px-5 py-3.5 font-medium text-muted-foreground">Status</th>
                <th className="px-5 py-3.5 font-medium text-muted-foreground text-right">Refund Amount</th>
                <th className="px-5 py-3.5 font-medium text-muted-foreground text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr><td colSpan={7} className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-primary" /></td></tr>
              ) : !returns.length ? (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No return requests found.</td></tr>
              ) : (
                returns.map((ret: any) => (
                  <tr key={ret.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-5 py-3 font-medium text-foreground">
                      <div>#{ret.id}</div>
                      <div className="text-xs text-muted-foreground">{new Date(ret.requested_at).toLocaleDateString()}</div>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-foreground">#{ret.order?.order_number || ret.order_id}</td>
                    <td className="px-5 py-3 font-medium text-foreground">{ret.customer?.name || ret.order?.guest_name || "Guest Customer"}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground max-w-xs truncate">{ret.reason}</td>
                    <td className="px-5 py-3">{getStatusBadge(ret.status)}</td>
                    <td className="px-5 py-3 text-right font-bold text-emerald-400">{ret.refund_amount > 0 ? formatCurrency(ret.refund_amount) : "—"}</td>
                    <td className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {ret.status === "requested" && (hasPermission("returns.approve") || hasPermission("orders.manage")) && (
                          <>
                            <button
                              onClick={() => approveMutation.mutate(ret.id)}
                              disabled={approveMutation.isPending}
                              className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 text-xs font-bold flex items-center gap-1 border border-blue-500/30 cursor-pointer"
                            >
                              <CheckCircle className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              onClick={async () => {
                                const ok = await confirmAction({
                                  title: "Reject Return Request",
                                  message: `Reject return #${ret.id} for order #${ret.order?.order_number || ret.order_id}?`,
                                  confirmText: "Reject Return",
                                  destructive: true,
                                });
                                if (ok) rejectMutation.mutate({ returnId: ret.id });
                              }}
                              disabled={rejectMutation.isPending}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 text-xs font-bold flex items-center gap-1 border border-rose-500/30 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </button>
                          </>
                        )}
                        {ret.status === "approved" && (
                          <button
                            onClick={() => {
                              setSelectedReturn(ret);
                              setActionModal("receive");
                            }}
                            className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 text-xs font-bold flex items-center gap-1 border border-purple-500/30"
                          >
                            <PackageCheck className="h-3.5 w-3.5" /> Receive & Restock
                          </button>
                        )}
                        {(ret.status === "received" || ret.status === "approved") && ret.status !== "refunded" && (
                          <button
                            onClick={() => {
                              setSelectedReturn(ret);
                              setRefundAmount(ret.order?.grand_total || "0");
                              setActionModal("refund");
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 text-xs font-bold flex items-center gap-1 border border-emerald-500/30"
                          >
                            <DollarSign className="h-3.5 w-3.5" /> Disburse Refund
                          </button>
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

      {/* Action Modals */}
      {actionModal === "receive" && selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-black/80 backdrop-blur-3xl border border-white/10 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-foreground">Receive & Inspect Returned Items</h3>
            <p className="text-xs text-muted-foreground">Select condition for each returned item to restock sellable goods into inventory.</p>

            <div className="space-y-3 max-h-60 overflow-y-auto">
              {selectedReturn.items?.map((it: any) => (
                <div key={it.id} className="p-3 bg-slate-900/60 rounded-xl border border-border flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-foreground">{it.order_item?.name_snapshot || "Product Item"}</p>
                    <p className="text-muted-foreground">Qty: {it.quantity}</p>
                  </div>
                  <select
                    defaultValue={it.condition}
                    id={`cond-${it.id}`}
                    className="rounded-lg bg-input border border-border px-2 py-1 text-xs text-foreground"
                  >
                    <option value="sellable">Sellable (Restock)</option>
                    <option value="damaged">Damaged (Scrap)</option>
                  </select>
                </div>
              ))}
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setActionModal(null)} className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-accent">Cancel</button>
              <button
                onClick={() => {
                  const itemsPayload = selectedReturn.items.map((it: any) => {
                    const select = document.getElementById(`cond-${it.id}`) as HTMLSelectElement;
                    return {
                      id: it.id,
                      condition: select?.value || "sellable",
                    };
                  });
                  receiveMutation.mutate({ returnId: selectedReturn.id, items: itemsPayload });
                }}
                disabled={receiveMutation.isPending}
                className="px-4 py-2 rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700"
              >
                {receiveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm & Restock"}
              </button>
            </div>
          </div>
        </div>
      )}

      {actionModal === "refund" && selectedReturn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-black/80 backdrop-blur-3xl border border-white/10 rounded-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-foreground">Disburse Customer Refund</h3>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Refund Amount (৳)</label>
                <input
                  type="number"
                  step="0.01"
                  value={refundAmount}
                  onChange={e => setRefundAmount(e.target.value)}
                  className="w-full rounded-lg bg-input border border-border px-3 py-2 text-sm text-foreground"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground font-medium">Payment Method</label>
                <select
                  value={refundMethod}
                  onChange={e => setRefundMethod(e.target.value)}
                  className="w-full rounded-lg bg-input border border-border px-3 py-2 text-sm text-foreground"
                >
                  <option value="cash">Cash</option>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2">
              <button onClick={() => setActionModal(null)} className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-accent">Cancel</button>
              <button
                onClick={() => {
                  refundMutation.mutate({
                    returnId: selectedReturn.id,
                    refund_amount: Number(refundAmount),
                    refund_method: refundMethod,
                  });
                }}
                disabled={refundMutation.isPending || !refundAmount}
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
              >
                {refundMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Process Refund"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
