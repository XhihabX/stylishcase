"use client";

import { useState, useEffect, useCallback } from "react";
import { useAttendance, useBulkMarkAttendance } from "@/lib/hooks/useWorkers";
import type { AttendanceRecord } from "@/lib/api/workers";
import { formatCurrency } from "@/lib/utils";
import { ChevronLeft, Save, Loader2, CheckCircle2, XCircle, Clock, BriefcaseMedical, Scissors, Calculator } from "lucide-react";
import Link from "next/link";

const STATUS_OPTIONS = [
  { value: "present",  label: "Present",  icon: CheckCircle2,     color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" },
  { value: "half_day", label: "Half Day", icon: Clock,            color: "text-amber-400   border-amber-500/30   bg-amber-500/10" },
  { value: "absent",   label: "Absent",   icon: XCircle,          color: "text-red-400     border-red-500/30     bg-red-500/10" },
  { value: "on_leave", label: "Leave",    icon: BriefcaseMedical, color: "text-blue-400    border-blue-500/30    bg-blue-500/10" },
] as const;

export default function AttendancePage() {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);

  // Attendance & Piece-rate state
  const [localStatuses, setLocalStatuses] = useState<Record<number, string>>({});
  const [pieceData, setPieceData] = useState<Record<number, { item_name: string; piece_count: string; piece_rate: string }>>({});
  const [saved, setSaved] = useState(false);

  const { data: roster, isLoading } = useAttendance(date, undefined);
  const bulkMark = useBulkMarkAttendance();

  // Pre-fill with existing statuses & piece data when data loads
  useEffect(() => {
    if (roster) {
      const initStatus: Record<number, string> = {};
      const initPieces: Record<number, { item_name: string; piece_count: string; piece_rate: string }> = {};

      roster.forEach(r => {
        initStatus[r.worker_id] = r.status || "present";
        initPieces[r.worker_id] = {
          item_name: r.item_name || "Panjabi",
          piece_count: r.piece_count ? String(r.piece_count) : "",
          piece_rate: r.piece_rate ? String(r.piece_rate) : (r.daily_rate ? String(r.daily_rate) : "150"),
        };
      });

      setLocalStatuses(initStatus);
      setPieceData(initPieces);
      setSaved(false);
    }
  }, [roster]);

  const setStatus = useCallback((workerId: number, status: string) => {
    setLocalStatuses(s => ({ ...s, [workerId]: status }));
    setSaved(false);
  }, []);

  const updatePieceRow = (workerId: number, field: "item_name" | "piece_count" | "piece_rate", val: string) => {
    setPieceData(prev => ({
      ...prev,
      [workerId]: {
        ...(prev[workerId] || { item_name: "Panjabi", piece_count: "", piece_rate: "150" }),
        [field]: val,
      },
    }));
    setSaved(false);
  };

  const markAllStatus = (status: string) => {
    if (!roster) return;
    const all: Record<number, string> = {};
    roster.forEach(r => { all[r.worker_id] = status; });
    setLocalStatuses(all);
    setSaved(false);
  };

  const handleSave = async () => {
    if (!roster?.length) return;
    const records = roster.map(r => {
      const p = pieceData[r.worker_id] || { item_name: "Panjabi", piece_count: "0", piece_rate: "0" };
      const count = Number(p.piece_count || 0);
      const rate = Number(p.piece_rate || 0);

      return {
        worker_id: r.worker_id,
        status: localStatuses[r.worker_id] || "present",
        item_name: p.item_name || "Panjabi",
        piece_count: count,
        piece_rate: rate,
        total_earned: count * rate,
      };
    });

    await bulkMark.mutateAsync({
      date,
      location_id: 1, // default location
      records: records as any,
    });
    setSaved(true);
  };

  const presentCount  = Object.values(localStatuses).filter(s => s === "present").length;
  const pieceWorkersCount = roster?.filter(r => r.salary_type === "per_piece").length || 0;
  const inputStyle = "rounded-lg border border-border/80 bg-background/80 px-2.5 py-1 text-xs text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <Link href="/adminportal/superadmin/workers/" className="rounded-xl p-2 bg-accent/30 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Scissors className="h-6 w-6 text-indigo-400" /> Attendance & Garment Production Log
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Dual-Mode Excel Grid — Daily Attendance & Panjabi / Garment Piece Production</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400 font-medium">Select Date:</span>
          <input
            type="date"
            value={date}
            max={today}
            onChange={e => setDate(e.target.value)}
            className="rounded-xl border border-border bg-input px-3.5 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 font-bold"
          />
        </div>
      </div>

      {/* Summary Pills */}
      <div className="admin-glass-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap text-xs font-bold">
          <div className="rounded-lg px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {presentCount} Present
          </div>
          <div className="rounded-lg px-3 py-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            {pieceWorkersCount} Piece-Rate Tailors
          </div>
        </div>

        {/* Quick mark all for attendance workers */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Mark all attendance:</span>
          {["present", "absent"].map(s => (
            <button key={s} onClick={() => markAllStatus(s)} className="rounded-lg border border-border/80 bg-accent/40 px-3 py-1 text-xs font-semibold text-foreground hover:bg-accent capitalize">
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Dual Excel Data Grid */}
      <div className="admin-glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" /></div>
        ) : !roster?.length ? (
          <div className="p-12 text-center text-sm text-muted-foreground">No active workers found in directory.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  <th className="px-4 py-3 min-w-[180px]">Worker Name</th>
                  <th className="px-4 py-3 min-w-[120px]">Salary Mode</th>
                  <th className="px-4 py-3 min-w-[140px]">Garment / Item Name</th>
                  <th className="px-4 py-3 min-w-[110px] text-center">Piece Count</th>
                  <th className="px-4 py-3 min-w-[130px] text-right">Rate per Piece (BDT)</th>
                  <th className="px-4 py-3 min-w-[130px] text-right">Total Earned (BDT)</th>
                  <th className="px-4 py-3 min-w-[180px] text-center">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40 font-medium">
                {roster.map((r: AttendanceRecord) => {
                  const isPieceRate = r.salary_type === "per_piece";
                  const currentStatus = localStatuses[r.worker_id] || "present";
                  const p = pieceData[r.worker_id] || { item_name: "Panjabi", piece_count: "", piece_rate: "150" };

                  const countVal = Number(p.piece_count || 0);
                  const rateVal = Number(p.piece_rate || 0);
                  const totalEarnedVal = countVal * rateVal;

                  return (
                    <tr key={r.worker_id} className="hover:bg-accent/20 transition-colors">
                      {/* Worker Name */}
                      <td className="px-4 py-3 font-semibold text-foreground">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-violet-500/30 flex items-center justify-center font-bold text-violet-400 text-xs shrink-0">
                            {r.worker_name[0]?.toUpperCase()}
                          </div>
                          <div>
                            <p>{r.worker_name}</p>
                            {r.category && <p className="text-[10px] text-muted-foreground">{r.category}</p>}
                          </div>
                        </div>
                      </td>

                      {/* Salary Mode Badge */}
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          isPieceRate
                            ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        }`}>
                          {isPieceRate ? "Tailor (Piece Rate)" : "Daily Rate Staff"}
                        </span>
                      </td>

                      {/* Garment Item Name Input */}
                      <td className="px-4 py-3">
                        {isPieceRate ? (
                          <input
                            type="text"
                            value={p.item_name}
                            placeholder="e.g. Panjabi"
                            onChange={e => updatePieceRow(r.worker_id, "item_name", e.target.value)}
                            className={`${inputStyle} w-32`}
                          />
                        ) : (
                          <span className="text-muted-foreground text-[10px]">N/A (Daily Rate)</span>
                        )}
                      </td>

                      {/* Piece Count Input */}
                      <td className="px-4 py-3 text-center">
                        {isPieceRate ? (
                          <input
                            type="number"
                            step="1"
                            placeholder="0"
                            value={p.piece_count}
                            onChange={e => updatePieceRow(r.worker_id, "piece_count", e.target.value)}
                            className={`${inputStyle} w-20 text-center font-bold font-mono text-indigo-400`}
                          />
                        ) : (
                          <span className="text-muted-foreground text-[10px]">-</span>
                        )}
                      </td>

                      {/* Rate per Piece Input */}
                      <td className="px-4 py-3 text-right">
                        {isPieceRate ? (
                          <input
                            type="number"
                            step="1"
                            placeholder="Rate e.g. 150"
                            value={p.piece_rate}
                            onChange={e => updatePieceRow(r.worker_id, "piece_rate", e.target.value)}
                            className={`${inputStyle} w-24 text-right font-mono`}
                          />
                        ) : (
                          <span className="text-muted-foreground text-[10px]">N/A</span>
                        )}
                      </td>

                      {/* Total Earned Dynamic Calculation */}
                      <td className="px-4 py-3 text-right font-black text-emerald-400 font-mono text-xs">
                        {isPieceRate ? (
                          formatCurrency(totalEarnedVal)
                        ) : (
                          <span className="text-muted-foreground font-normal text-[11px]">
                            {currentStatus === "present" ? formatCurrency(r.daily_rate || 0) : currentStatus === "half_day" ? formatCurrency((r.daily_rate || 0) / 2) : "0.00 BDT"}
                          </span>
                        )}
                      </td>

                      {/* Attendance Buttons */}
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {STATUS_OPTIONS.map(opt => {
                            const isSelected = currentStatus === opt.value;
                            return (
                              <button
                                key={opt.value}
                                onClick={() => setStatus(r.worker_id, opt.value)}
                                className={`flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-all ${
                                  isSelected ? opt.color : "border-border/60 text-muted-foreground hover:bg-accent"
                                }`}
                              >
                                <opt.icon className="h-3 w-3" />
                                <span className="hidden sm:inline">{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bottom Save Bar */}
      <div className="admin-glass-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
          <Calculator className="w-4 h-4 text-indigo-400" />
          <span>Ready to submit production & attendance records for {date}</span>
        </div>
        <button
          onClick={handleSave}
          disabled={bulkMark.isPending}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500 transition-all disabled:opacity-60"
        >
          {bulkMark.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : saved ? (
            <><CheckCircle2 className="h-4 w-4 text-emerald-300" /> Production Log Saved!</>
          ) : (
            <><Save className="h-4 w-4" /> Save Production & Attendance</>
          )}
        </button>
      </div>
    </div>
  );
}
