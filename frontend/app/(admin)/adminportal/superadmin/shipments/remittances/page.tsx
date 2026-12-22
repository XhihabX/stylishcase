"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Wallet,
  ArrowDownRight,
  RefreshCw,
  ChevronLeft,
  Loader2,
  DollarSign,
  Calendar,
  CheckCircle2,
  FileText,
  Landmark,
  Building2,
  Clock,
} from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { formatCurrency } from "@/lib/utils";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";

export default function AdminCourierRemittancesPage() {
  const { toast } = useAdminFeedback();
  const [page, setPage] = useState<number>(1);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-courier-remittances", page],
    queryFn: async () => {
      const res = await apiClient.get("/shipments/finance/remittances", {
        params: { page, per_page: 20 },
      });
      return res.data;
    },
    refetchInterval: 30000,
  });

  const remittances = data?.data || [];
  const meta = data?.meta || {};

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await apiClient.post("/shipments/finance/sync-remittances");
      toast.success(res.data.message || "Remittance sync completed!");
      refetch();
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to sync remittances.");
    } finally {
      setIsSyncing(false);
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
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Courier Receivable Ledger & Payouts</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Steadfast wallet balance, outstanding COD receivables, and automated double-entry ledger postings.
            </p>
          </div>
        </div>

        <button
          disabled={isSyncing}
          onClick={handleSync}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-extrabold transition-all flex items-center gap-2 shadow-md shadow-cyan-600/20 disabled:opacity-50"
        >
          {isSyncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Sync Steadfast Payouts
        </button>
      </div>

      {/* KPI Cards (Uniform Responsive Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {/* Outstanding Receivable */}
        <div className="bg-card border border-border p-4 sm:p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider truncate">Outstanding COD Receivable</p>
            <div className="h-8 w-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-foreground mt-2 font-mono">
            {formatCurrency(meta.outstanding_receivable || 0)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            Net COD money owed by Steadfast for delivered orders.
          </p>
        </div>

        {/* Live Steadfast Wallet Balance */}
        <div className="bg-card border border-cyan-500/30 p-4 sm:p-5 rounded-2xl relative overflow-hidden bg-gradient-to-br from-cyan-500/5 to-transparent shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-300 uppercase tracking-wider truncate">Live Steadfast Balance</p>
            <div className="h-8 w-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-500 shrink-0">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-cyan-600 dark:text-cyan-200 mt-2 font-mono">
            {formatCurrency(meta.steadfast_balance || 0)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            Current balance in Steadfast Portal ready for payout.
          </p>
        </div>

        {/* Total Remitted Payouts */}
        <div className="bg-card border border-border p-4 sm:p-5 rounded-2xl relative overflow-hidden shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider truncate">Total Remitted Payouts</p>
            <div className="h-8 w-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 shrink-0">
              <ArrowDownRight className="h-4 w-4" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-foreground mt-2 font-mono">
            {formatCurrency(meta.total_remitted || 0)}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">
            Total payouts settled into bank/cash accounts.
          </p>
        </div>
      </div>

      {/* Remittance History Table */}
      <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Building2 className="h-4 w-4 text-cyan-400" /> Remittance & Payout History
          </h2>
          <span className="text-xs text-muted-foreground font-mono">
            Account 1070 → Account 1020 Double-Entry Postings
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-accent/20 text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                <th className="px-5 py-4">Remittance Ref / Trx ID</th>
                <th className="px-5 py-4">Courier</th>
                <th className="px-5 py-4">Amount Payout</th>
                <th className="px-5 py-4">Payout Date</th>
                <th className="px-5 py-4">Journal Entry Ref</th>
                <th className="px-5 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-5 py-4"><div className="h-10 rounded-xl bg-muted/30 animate-pulse" /></td></tr>
                ))
              ) : remittances.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <Wallet className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-foreground font-semibold">No remittance payouts recorded yet.</p>
                    <p className="text-xs text-muted-foreground mt-1">Click "Sync Steadfast Payouts" to fetch recent remittance statements.</p>
                  </td>
                </tr>
              ) : (
                remittances.map((rem: any) => (
                  <tr key={rem.id} className="hover:bg-accent/20 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-bold text-foreground text-sm">{rem.reference || rem.remittance_id}</p>
                      <p className="text-[11px] text-muted-foreground font-mono">ID: {rem.remittance_id}</p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="uppercase text-xs font-extrabold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
                        {rem.courier}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-extrabold text-emerald-400 text-sm">
                        +{formatCurrency(rem.amount)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-xs font-mono text-foreground">{rem.remittance_date ? new Date(rem.remittance_date).toLocaleDateString() : 'N/A'}</p>
                      <p className="text-[10px] text-muted-foreground">{rem.remittance_date ? new Date(rem.remittance_date).toLocaleTimeString() : ''}</p>
                    </td>

                    <td className="px-5 py-4">
                      {rem.journal_entry ? (
                        <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-mono">
                          <FileText className="h-3.5 w-3.5 text-cyan-400" />
                          {rem.journal_entry.entry_number}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground italic">Posted</span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="h-3 w-3" /> Settled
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
  );
}
