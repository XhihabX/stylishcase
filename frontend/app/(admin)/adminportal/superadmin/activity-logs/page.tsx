"use client";

import { useState } from "react";
import { useActivityLogs } from "@/lib/hooks/useActivityLogs";
import { Loader2, Activity, Filter, RotateCcw, Calendar, User, Layers } from "lucide-react";
import { format } from "date-fns";

export default function ActivityLogsPage() {
  const [page, setPage] = useState(1);
  const [logName, setLogName] = useState("");
  const [causerId, setCauserId] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const { data, isLoading } = useActivityLogs({
    page,
    log_name: logName || undefined,
    causer_id: causerId || undefined,
    from: fromDate || undefined,
    to: toDate || undefined,
  });

  const handleResetFilters = () => {
    setLogName("");
    setCauserId("");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  const isFiltered = Boolean(logName || causerId || fromDate || toDate);

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Activity className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              System Audit & Activity Logs
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Immutable audit trail of critical admin operations, staff actions, and security events</p>
          </div>
        </div>
      </div>

      <div className="admin-glass-card p-5 space-y-6">
        {/* ── Filter Controls ── */}
        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.06] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-indigo-400" /> Filter Audit Logs
            </h3>
            {isFiltered && (
              <button
                onClick={handleResetFilters}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors font-medium"
              >
                <RotateCcw className="h-3 w-3" /> Reset Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Module Filter */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1.5 flex items-center gap-1">
                <Layers className="h-3 w-3 text-indigo-400" /> Module
              </label>
              <select
                className="admin-input w-full py-2 text-xs"
                value={logName}
                onChange={(e) => { setLogName(e.target.value); setPage(1); }}
              >
                <option value="">All Modules</option>
                <option value="default">System / Auth</option>
                <option value="User">Users & Staff</option>
                <option value="Product">Products & Catalog</option>
                <option value="Order">Orders & Checkout</option>
                <option value="shipments">Shipments & Logistics</option>
                <option value="Material">Inventory Materials</option>
                <option value="Page">CMS Pages</option>
              </select>
            </div>

            {/* User / Performer Filter */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1.5 flex items-center gap-1">
                <User className="h-3 w-3 text-indigo-400" /> Performer User
              </label>
              <select
                className="admin-input w-full py-2 text-xs"
                value={causerId}
                onChange={(e) => { setCauserId(e.target.value); setPage(1); }}
              >
                <option value="">All Performers / System</option>
                {data?.users?.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Date From */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1.5 flex items-center gap-1">
                <Calendar className="h-3 w-3 text-indigo-400" /> From Date
              </label>
              <input
                type="date"
                className="admin-input w-full py-2 text-xs"
                value={fromDate}
                onChange={(e) => { setFromDate(e.target.value); setPage(1); }}
              />
            </div>

            {/* Date To */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1.5 flex items-center gap-1">
                <Calendar className="h-3 w-3 text-indigo-400" /> To Date
              </label>
              <input
                type="date"
                className="admin-input w-full py-2 text-xs"
                value={toDate}
                onChange={(e) => { setToDate(e.target.value); setPage(1); }}
              />
            </div>
          </div>
        </div>

        {/* ── Activity Table ── */}
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-indigo-400" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-sm text-left">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">User / Performer</th>
                  <th className="px-5 py-3.5">Module</th>
                  <th className="px-5 py-3.5">Action Executed</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((log) => (
                  <tr key={log.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5 font-medium whitespace-nowrap text-xs text-slate-300">
                      {format(new Date(log.created_at), "dd MMM yyyy, HH:mm")}
                    </td>
                    <td className="px-5 py-3.5">
                      {log.causer ? (
                        <div>
                          <div className="font-semibold text-xs text-white">{log.causer.name}</div>
                          <div className="text-[11px] text-slate-400">{log.causer.email}</div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic">System / Automated</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="px-2.5 py-1 bg-indigo-500/15 border border-indigo-500/30 rounded-md text-[11px] font-bold text-indigo-300">
                        {log.log_name}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-200 font-medium">
                      {log.description}
                    </td>
                  </tr>
                ))}
                {(!data?.data || data.data.length === 0) && (
                  <tr>
                    <td colSpan={4} className="px-5 py-12 text-center text-slate-400">
                      <Activity className="h-8 w-8 mx-auto mb-3 opacity-30 text-indigo-400" />
                      <p className="text-sm font-semibold">No activity logs found</p>
                      <p className="text-xs text-slate-500 mt-1">Try resetting or broadening your filter criteria</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Pagination ── */}
        {data && data.meta.last_page > 1 && (
          <div className="flex justify-between items-center pt-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 border border-white/10 rounded-lg text-xs font-semibold hover:bg-white/5 disabled:opacity-40 transition-colors text-slate-300"
            >
              Previous
            </button>
            <span className="text-xs text-slate-400 font-medium">
              Page {page} of {data.meta.last_page} ({data.meta.total} total logs)
            </span>
            <button
              disabled={page === data.meta.last_page}
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 border border-white/10 rounded-lg text-xs font-semibold hover:bg-white/5 disabled:opacity-40 transition-colors text-slate-300"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
