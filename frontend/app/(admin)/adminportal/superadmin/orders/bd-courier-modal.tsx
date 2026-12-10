"use client";

import { useState, useEffect } from "react";
import { X, ShieldCheck, ShieldAlert, ShieldX, Truck, RefreshCw, AlertTriangle, Copy, Check, Info, Loader2 } from "lucide-react";
import { apiClient } from "@/lib/api/client";

export interface BdCourierModalProps {
  phone: string | null;
  orderNumber?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function BdCourierModal({ phone, orderNumber, isOpen, onClose }: BdCourierModalProps) {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && phone) {
      fetchCourierData(phone);
    }
  }, [isOpen, phone]);

  const fetchCourierData = async (targetPhone: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.post("/orders/courier-check", { phone: targetPhone });
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to fetch courier history");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPhone = () => {
    if (phone) {
      navigator.clipboard.writeText(phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  const payload = data?.data ? data : data?.sample_demo ? data.sample_demo : null;
  const isConfigured = data?.configured !== false;
  const riskLevel = (payload?.risk_level || payload?.risk_verdict?.level || "safe").toLowerCase();
  const successRatio = Number(payload?.success_ratio ?? payload?.data?.summary?.success_ratio ?? 0);
  const verdict = payload?.risk_verdict;
  const courierData = payload?.data || {};
  const fraudCount = Number(payload?.fraud_report_count ?? 0);

  // Minimal Risk Badge Colors
  const getRiskBadge = (level: string, ratio: number) => {
    if (level === "safe" || ratio >= 85) {
      return {
        bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        label: `🟢 Safe — OK to Ship (${ratio}% Success)`,
        icon: ShieldCheck,
      };
    } else if (level === "low" || level === "medium" || (ratio >= 60 && ratio < 85)) {
      return {
        bg: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        label: `🟡 Medium Risk — Confirm Phone (${ratio}% Success)`,
        icon: AlertTriangle,
      };
    } else {
      return {
        bg: "bg-red-500/10 text-red-400 border-red-500/20",
        label: `🔴 High Risk — Deposit Required (${ratio}% Success)`,
        icon: ShieldX,
      };
    }
  };

  const riskBadge = getRiskBadge(riskLevel, successRatio);
  const RiskIcon = riskBadge.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-950 shadow-2xl">
        
        {/* Minimal Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.02] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Truck className="h-4 w-4 text-indigo-400" />
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Courier History
              {orderNumber && <span className="text-xs text-slate-400 font-mono">({orderNumber})</span>}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 space-y-4 text-xs">

          {/* Customer Phone Bar */}
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-slate-400">Customer Phone:</span>
            <div className="flex items-center gap-1.5 font-mono text-indigo-300 font-bold">
              <span>{phone || "N/A"}</span>
              {phone && (
                <button onClick={handleCopyPhone} className="text-slate-400 hover:text-white p-0.5">
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              )}
            </div>
          </div>

          {/* API Key Notice if unconfigured */}
          {!isConfigured && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-[11px] text-amber-300 flex items-start gap-2">
              <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-400" />
              <span>BD Courier API key missing in <code className="font-mono bg-black/40 px-1 rounded">.env</code>. Showing preview:</span>
            </div>
          )}

          {loading ? (
            <div className="py-10 text-center space-y-2 text-slate-400">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-400 mx-auto" />
              <p className="text-[11px]">Fetching courier history...</p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-red-300 flex items-center justify-between">
              <span>{error}</span>
              <button onClick={() => phone && fetchCourierData(phone)} className="text-white font-bold underline">Retry</button>
            </div>
          ) : payload ? (
            <>
              {/* Minimal Risk Badge */}
              <div className={`p-3 rounded-xl border font-bold flex items-center justify-between ${riskBadge.bg}`}>
                <div className="flex items-center gap-2">
                  <RiskIcon className="w-4 h-4" />
                  <span>{riskBadge.label}</span>
                </div>
                {fraudCount > 0 && <span className="text-[10px] bg-red-500/20 px-1.5 py-0.5 rounded text-red-300">{fraudCount} Fraud</span>}
              </div>

              {/* Minimal KPI Strip */}
              {courierData?.summary && (
                <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                  <div className="p-2 rounded-lg bg-white/[0.02] border border-white/5">
                    <span className="text-slate-400 block text-[10px]">Total</span>
                    <strong className="text-white text-xs font-mono">{courierData.summary.total_parcel ?? 0}</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <span className="text-emerald-400 block text-[10px]">Delivered</span>
                    <strong className="text-emerald-300 text-xs font-mono">{courierData.summary.success_parcel ?? 0}</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                    <span className="text-red-400 block text-[10px]">Returned</span>
                    <strong className="text-red-300 text-xs font-mono">{courierData.summary.cancelled_parcel ?? 0}</strong>
                  </div>
                  <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                    <span className="text-indigo-400 block text-[10px]">Ratio</span>
                    <strong className="text-indigo-300 text-xs font-mono">{courierData.summary.success_ratio ?? 0}%</strong>
                  </div>
                </div>
              )}

              {/* Minimal Courier List Table */}
              <div className="rounded-xl border border-white/10 overflow-x-auto bg-black/40">
                <table className="w-full min-w-[340px] text-left text-[11px]">
                  <thead className="bg-white/[0.03] text-slate-400 border-b border-white/10 uppercase text-[9px] tracking-wider">
                    <tr>
                      <th className="py-2 px-3">Courier</th>
                      <th className="py-2 px-2 text-center">Total</th>
                      <th className="py-2 px-2 text-center">Delivered</th>
                      <th className="py-2 px-2 text-center">Returned</th>
                      <th className="py-2 px-3 text-right">Success</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {Object.entries(courierData).map(([key, item]: [string, any]) => {
                      const total = Number(item.total_parcel ?? 0);
                      const delivered = Number(item.success_parcel ?? 0);
                      const cancelled = Number(item.cancelled_parcel ?? 0);
                      const ratio = item.success_ratio !== undefined ? Number(item.success_ratio) : (total > 0 ? Math.round((delivered / total) * 100) : 0);
                      const isSummary = key === "summary";

                      return (
                        <tr key={key} className={isSummary ? "bg-indigo-950/20 font-bold" : "hover:bg-white/[0.02]"}>
                          <td className="py-2 px-3 font-sans capitalize text-white">
                            {key === "summary" ? "All Summary" : key}
                          </td>
                          <td className="py-2 px-2 text-center text-slate-300">{total}</td>
                          <td className="py-2 px-2 text-center text-emerald-400">{delivered}</td>
                          <td className="py-2 px-2 text-center text-red-400">{cancelled}</td>
                          <td className="py-2 px-3 text-right font-bold">
                            <span className={ratio >= 85 ? "text-emerald-400" : ratio >= 60 ? "text-amber-400" : "text-red-400"}>
                              {ratio}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="py-6 text-center text-slate-400">No courier history data found.</div>
          )}

        </div>

        {/* Minimal Footer */}
        <div className="flex items-center justify-between border-t border-white/10 bg-white/[0.02] px-5 py-3 text-[11px]">
          <button
            onClick={() => phone && fetchCourierData(phone)}
            className="text-slate-400 hover:text-white flex items-center gap-1 font-medium"
          >
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>

          <button
            onClick={onClose}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 font-bold text-white transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
