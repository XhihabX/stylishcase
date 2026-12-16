"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminClient } from "@/lib/api/adminClient";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { Star, CheckCircle2, XCircle, Loader2, MessageSquare, RefreshCw } from "lucide-react";

const STATUS_TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "", label: "All Reviews" },
];

export default function AdminReviewsModerationPage() {
  const { toast } = useAdminFeedback();
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, refetch } = useQuery<any>({
    queryKey: ["admin-reviews", statusFilter, page],
    queryFn: async () => {
      const res = await adminClient.get("/reviews", {
        params: { status: statusFilter || undefined, page, per_page: 20 },
      });
      return res.data;
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "approved" | "rejected" | "pending" }) => {
      await adminClient.put(`/reviews/${id}/status`, { status });
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["admin-reviews"] });
      toast.success(`Review marked as ${vars.status}.`);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to update review status.");
    },
  });

  const reviews: any[] = Array.isArray(data?.data) ? data.data : [];
  const meta = data?.meta || {};

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-12">
      {/* Header */}
      <div className="admin-glass-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 border border-amber-400/30 flex items-center justify-center shadow-lg shrink-0">
            <Star className="h-5 w-5 text-white fill-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Customer Reviews Moderation
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Approve or reject verified customer product reviews before they appear on the storefront
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="admin-btn-secondary self-start sm:self-auto"
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Status Filter Tabs */}
      <div className="bg-card border border-border/80 p-2 rounded-2xl flex items-center gap-2 overflow-x-auto scrollbar-none shadow-sm">
        {STATUS_TABS.map((t) => {
          const active = statusFilter === t.key;
          return (
            <button
              key={t.key || "all"}
              type="button"
              onClick={() => {
                setStatusFilter(t.key);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Reviews List */}
      <div className="admin-glass-card overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center p-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground space-y-2">
            <MessageSquare className="h-10 w-10 mx-auto opacity-30" />
            <p className="text-sm font-semibold text-foreground">No reviews found in this tab.</p>
            <p className="text-xs">Customer reviews submitted on product pages will appear here for approval.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {reviews.map((rev: any) => (
              <div
                key={rev.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-accent/20 transition-colors"
              >
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= Number(rev.rating || 5) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-foreground">
                      {rev.customer?.name || "Verified Buyer"}
                    </span>
                    <span className="text-[11px] text-muted-foreground">·</span>
                    <span className="text-xs font-semibold text-primary truncate">
                      {rev.product?.name || `Product #${rev.product_id}`}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        rev.status === "approved"
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : rev.status === "rejected"
                          ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                          : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      }`}
                    >
                      {rev.status}
                    </span>
                  </div>

                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                    {rev.comment || "No comment text provided."}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Submitted {rev.created_at ? new Date(rev.created_at).toLocaleString() : "—"}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {rev.status !== "approved" && (
                    <button
                      type="button"
                      disabled={updateStatus.isPending}
                      onClick={() => updateStatus.mutate({ id: rev.id, status: "approved" })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  )}
                  {rev.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={updateStatus.isPending}
                      onClick={() => updateStatus.mutate({ id: rev.id, status: "rejected" })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600/15 hover:bg-rose-600/25 border border-rose-500/30 text-rose-400 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {meta.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-border/60 text-xs">
            <span className="text-muted-foreground">
              Page {meta.current_page} of {meta.last_page} ({meta.total} total)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg bg-accent text-foreground disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page >= meta.last_page}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg bg-accent text-foreground disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
