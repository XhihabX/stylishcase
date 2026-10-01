"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronLeft, Calendar, ChevronRight, Phone,
  Tag, MapPin, Package, DollarSign, Wallet, ArrowUpRight,
  Save, RotateCcw, Loader2
} from "lucide-react";
import { useWorkerMonthlyLedger, useUpdateWorkerMonthlyLedger } from "@/lib/hooks/useWorkers";
import { formatCurrency } from "@/lib/utils";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

interface SpreadsheetRow {
  date: string;
  day_number: number;
  units_completed: number;
  earned_amount: number;
  paid_amount: number;
  running_balance: number;
  isEdited?: boolean;
}

export default function WorkerDetailClientPage() {
  const params = useParams();
  const workerId = Number(params?.id || 1);

  const currentDate = new Date();
  const [year, setYear] = useState<number>(currentDate.getFullYear());
  const [month, setMonth] = useState<number>(currentDate.getMonth() + 1);

  const { data, isLoading } = useWorkerMonthlyLedger(workerId, year, month);
  const updateLedgerMutation = useUpdateWorkerMonthlyLedger();

  const [rows, setRows] = useState<SpreadsheetRow[]>([]);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);

  // Daily Entry Form State
  const todayStr = new Date().toISOString().split("T")[0];
  const [entryDate, setEntryDate] = useState<string>(todayStr);
  const [entryWorkType, setEntryWorkType] = useState<string>("pieces");
  const [entryPieces, setEntryPieces] = useState<string>("");
  const [entryAdvance, setEntryAdvance] = useState<string>("");
  const [isSubmittingEntry, setIsSubmittingEntry] = useState<boolean>(false);

  // Sync local spreadsheet rows whenever server data loads or month changes
  useEffect(() => {
    if (data?.daily_breakdown) {
      setRows(data.daily_breakdown.map((r: any) => ({ ...r, isEdited: false })));
      setIsDirty(false);
    }
  }, [data]);

  // Set default work type when worker data loads
  useEffect(() => {
    if (data?.worker?.salary_type) {
      setEntryWorkType(data.worker.salary_type === 'piece_rate' ? 'pieces' : 'days');
    }
  }, [data?.worker?.salary_type]);

  const handlePrevMonth = () => {
    if (isDirty && !confirm("You have unsaved spreadsheet changes. Switch month without saving?")) return;
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (isDirty && !confirm("You have unsaved spreadsheet changes. Switch month without saving?")) return;
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  // Live cell editing with chronological balance recalculations
  const handleCellChange = (
    date: string,
    field: "units_completed" | "earned_amount" | "paid_amount",
    valueStr: string
  ) => {
    const numVal = Math.max(0, parseFloat(valueStr) || 0);

    setRows((prevRows) => {
      let currentBal = 0;
      const monthStartBal = (data?.daily_breakdown?.[0]?.running_balance || 0)
        - (data?.daily_breakdown?.[0]?.earned_amount || 0)
        + (data?.daily_breakdown?.[0]?.paid_amount || 0);

      const updated = prevRows.map((r, index) => {
        let u = r.units_completed;
        let e = r.earned_amount;
        let p = r.paid_amount;
        let edited = r.isEdited || false;

        if (r.date === date) {
          if (field === "units_completed") u = Math.floor(numVal);
          if (field === "earned_amount") e = numVal;
          if (field === "paid_amount") p = numVal;
          edited = true;
        }

        if (index === 0) {
          currentBal = monthStartBal + e - p;
        } else {
          currentBal = currentBal + e - p;
        }

        return {
          ...r,
          units_completed: u,
          earned_amount: e,
          paid_amount: p,
          running_balance: Math.round(currentBal * 100) / 100,
          isEdited: edited,
        };
      });

      setIsDirty(true);
      return updated;
    });
  };

  const handleSaveSpreadsheet = async () => {
    if (!isDirty) return;
    try {
      const editedEntries = rows
        .filter((r) => r.isEdited || r.units_completed > 0 || r.earned_amount > 0 || r.paid_amount > 0)
        .map((r) => ({
          date: r.date,
          units_completed: r.units_completed,
          earned_amount: r.earned_amount,
          paid_amount: r.paid_amount,
        }));

      await updateLedgerMutation.mutateAsync({
        workerId,
        payload: { year, month, entries: editedEntries },
      });

      setIsDirty(false);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to save spreadsheet changes.");
    }
  };

  const handleResetSpreadsheet = () => {
    if (data?.daily_breakdown) {
      setRows(data.daily_breakdown.map((r) => ({ ...r, isEdited: false })));
      setIsDirty(false);
      setIsEditMode(false);
    }
  };

  const handleDailyEntrySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    
    setIsSubmittingEntry(true);
    try {
      const units = Math.max(0, parseFloat(entryPieces) || 0);
      const rate = Number(worker.daily_rate) || 0;
      const advance = Math.max(0, parseFloat(entryAdvance) || 0);
      
      const earned = entryWorkType === 'pieces' ? units * rate : (units > 0 ? units * rate : 0);

      const d = new Date(entryDate);
      await updateLedgerMutation.mutateAsync({
        workerId,
        payload: {
          year: d.getFullYear(),
          month: d.getMonth() + 1,
          entries: [
            {
              date: entryDate,
              work_type: entryWorkType,
              units_completed: units,
              earned_amount: earned,
              paid_amount: advance,
            }
          ]
        },
      });

      setEntryPieces("");
      setEntryAdvance("");
      alert("Daily entry successfully logged!");
      // The mutation onSuccess will refetch the query, which updates the ledger via the useEffect
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to log daily entry.");
    } finally {
      setIsSubmittingEntry(false);
    }
  };

  const worker = data?.worker;

  const liveTotalUnits = rows.reduce((acc, r) => acc + r.units_completed, 0);
  const liveTotalEarned = rows.reduce((acc, r) => acc + r.earned_amount, 0);
  const liveTotalPaid = rows.reduce((acc, r) => acc + r.paid_amount, 0);
  const liveNetBalance = rows.length > 0 ? rows[rows.length - 1].running_balance : (data?.current_outstanding_balance || 0);
  const editedCount = rows.filter((r) => r.isEdited).length;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Signature Admin Glass Header ── */}
      <div className="admin-glass-header flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/adminportal/superadmin/workers"
            className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-slate-300 hover:bg-white/[0.08] transition-colors shrink-0"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Calendar className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {worker?.name || `Worker #${workerId}`}
              </h1>
              {worker && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  {worker.salary_type === "per_piece" ? "Piece Rate" : worker.salary_type || "piece rate"}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-400 mt-1 font-medium flex-wrap">
              {worker?.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-slate-400" /> {worker.phone}
                </span>
              )}
              {worker?.category && (
                <span className="flex items-center gap-1">
                  <Tag className="h-3.5 w-3.5 text-purple-400" /> {worker.category.name}
                </span>
              )}
              {worker?.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-cyan-400" /> {worker.location.name}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Month Navigation Control & Spreadsheet Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-white/[0.03] border border-white/[0.08] rounded-xl p-1.5">
            <button
              onClick={handlePrevMonth}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="px-3 text-xs font-bold text-white font-mono min-w-[130px] text-center">
              {MONTH_NAMES[month - 1]} {year}
            </div>
            <button
              onClick={handleNextMonth}
              className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              title="Next Month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {isDirty && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetSpreadsheet}
                className="admin-btn-secondary"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
              <button
                onClick={handleSaveSpreadsheet}
                disabled={updateLedgerMutation.isPending}
                className="admin-btn-primary"
              >
                {updateLedgerMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Changes ({editedCount})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Signature Admin Glass KPI Cards (Live Recalculations — Single Row) ── */}
      <div className="flex flex-nowrap overflow-x-auto gap-4 scrollbar-none pb-1 snap-x snap-mandatory">
        {/* Total Units Completed */}
        <div className="admin-glass-card p-4 flex items-center justify-between min-w-[220px] flex-1 shrink-0 snap-start">
          <div>
            <p className="text-xs font-semibold text-slate-400">Month Units Completed</p>
            <p className="text-2xl font-black text-emerald-400 font-mono mt-1">
              +{liveTotalUnits}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Garments logged</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Package className="h-5 w-5" />
          </div>
        </div>

        {/* Month Gross Earned */}
        <div className="admin-glass-card p-4 flex items-center justify-between min-w-[220px] flex-1 shrink-0 snap-start">
          <div>
            <p className="text-xs font-semibold text-slate-400">Month Gross Earned</p>
            <p className="text-2xl font-black text-white font-mono mt-1">
              {formatCurrency(liveTotalEarned)}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Accrued tailor bill</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* Cash Advances Paid */}
        <div className="admin-glass-card p-4 flex items-center justify-between min-w-[220px] flex-1 shrink-0 snap-start">
          <div>
            <p className="text-xs font-semibold text-slate-400">Cash Advance Paid</p>
            <p className="text-2xl font-black text-amber-400 font-mono mt-1">
              {formatCurrency(liveTotalPaid)}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Settled payments</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <ArrowUpRight className="h-5 w-5" />
          </div>
        </div>

        {/* Net Outstanding Balance */}
        <div className="admin-glass-card p-4 flex items-center justify-between min-w-[220px] flex-1 shrink-0 snap-start">
          <div>
            <p className="text-xs font-semibold text-slate-400">Outstanding Balance</p>
            <p className={`text-2xl font-black font-mono mt-1 ${liveNetBalance >= 0 ? "text-cyan-400" : "text-rose-400"}`}>
              {formatCurrency(liveNetBalance)}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">Current running balance</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Wallet className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* ── Interactive Excel Spreadsheet Table Container ── */}
      <div className="admin-glass-card overflow-hidden">
        <div className="p-4 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-400" /> Monthly Ledger Spreadsheet
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">View daily units, earned bills, or advances inline</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsEditMode(!isEditMode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${isEditMode ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg' : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'}`}
            >
              {isEditMode ? "Exit Edit Mode" : "Edit Ledger"}
            </button>
            {isDirty && (
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2.5 py-1.5 rounded-lg border border-amber-500/20 animate-pulse">
                ● {editedCount} unsaved
              </span>
            )}
            <span className="text-xs font-mono font-bold text-slate-400 bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/10 hidden sm:block">
              {data?.days_in_month || 30} Days
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs whitespace-nowrap border-collapse">
            <thead>
              <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-3 border-r border-white/5">Day</th>
                <th className="px-4 py-3 border-r border-white/5">Date</th>
                <th className="px-4 py-3 text-center border-r border-white/5 min-w-[150px]">Units Completed</th>
                <th className="px-4 py-3 text-right border-r border-white/5 min-w-[170px]">Earned Bill (৳)</th>
                <th className="px-4 py-3 text-right border-r border-white/5 min-w-[170px]">Paid Advance (৳)</th>
                <th className="px-4 py-3 text-right">Running Balance (৳)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {isLoading ? (
                [...Array(10)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-5 py-3.5">
                      <div className="h-6 rounded bg-muted/40 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : !rows.length ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400 font-medium">
                    No ledger history recorded for {MONTH_NAMES[month - 1]} {year}.
                  </td>
                </tr>
              ) : (
                rows.map((row: SpreadsheetRow) => {
                  const hasActivity = row.units_completed > 0 || row.earned_amount > 0 || row.paid_amount > 0;
                  return (
                    <tr
                      key={row.date}
                      className={`transition-colors ${
                        row.isEdited
                          ? "bg-amber-500/[0.08] border-l-2 border-l-amber-400"
                          : hasActivity
                          ? "bg-indigo-500/[0.02] hover:bg-indigo-500/[0.06]"
                          : "hover:bg-accent/20"
                      }`}
                    >
                      {/* Day Number */}
                      <td className="px-4 py-2.5 font-mono font-bold text-xs text-slate-400 border-r border-white/5">
                        Day {row.day_number}
                        {row.isEdited && <span className="ml-1 text-[10px] text-amber-400 font-bold">*</span>}
                      </td>

                      {/* Date */}
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-300 border-r border-white/5">
                        {row.date}
                      </td>

                      {/* Signature Dark Glass Editable Units Cell */}
                      <td className="px-3 py-1.5 border-r border-white/5">
                        {isEditMode ? (
                          <input
                            type="number"
                            min="0"
                            value={row.units_completed || ""}
                            placeholder="0"
                            onChange={(e) => handleCellChange(row.date, "units_completed", e.target.value)}
                            className="w-full bg-black/40 border border-white/10 hover:border-emerald-500/50 focus:border-emerald-400 focus:bg-black/80 rounded-lg px-2.5 py-1.5 text-center font-mono font-bold text-xs text-emerald-400 focus:outline-none transition-all shadow-inner"
                          />
                        ) : (
                          <div className="px-2.5 py-1.5 text-center font-mono font-bold text-xs text-emerald-400">
                            {row.units_completed || 0}
                          </div>
                        )}
                      </td>

                      {/* Signature Dark Glass Editable Earned Bill Cell */}
                      <td className="px-3 py-1.5 border-r border-white/5">
                        {isEditMode ? (
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={row.earned_amount || ""}
                            placeholder="0.00"
                            onChange={(e) => handleCellChange(row.date, "earned_amount", e.target.value)}
                            className="w-full bg-black/40 border border-white/10 hover:border-white/30 focus:border-indigo-400 focus:bg-black/80 rounded-lg px-2.5 py-1.5 text-right font-mono font-bold text-xs text-white focus:outline-none transition-all shadow-inner"
                          />
                        ) : (
                          <div className="px-2.5 py-1.5 text-right font-mono font-bold text-xs text-white">
                            {formatCurrency(row.earned_amount)}
                          </div>
                        )}
                      </td>

                      {/* Signature Dark Glass Editable Paid Advance Cell */}
                      <td className="px-3 py-1.5 border-r border-white/5">
                        {isEditMode ? (
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={row.paid_amount || ""}
                            placeholder="0.00"
                            onChange={(e) => handleCellChange(row.date, "paid_amount", e.target.value)}
                            className="w-full bg-black/40 border border-white/10 hover:border-amber-500/50 focus:border-amber-400 focus:bg-black/80 rounded-lg px-2.5 py-1.5 text-right font-mono font-bold text-xs text-amber-400 focus:outline-none transition-all shadow-inner"
                          />
                        ) : (
                          <div className="px-2.5 py-1.5 text-right font-mono font-bold text-xs text-amber-400">
                            {formatCurrency(row.paid_amount)}
                          </div>
                        )}
                      </td>

                      {/* Calculated Live Running Balance */}
                      <td className="px-4 py-2.5 text-right font-mono font-black text-cyan-300">
                        {formatCurrency(row.running_balance)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Daily Entry Form System ── */}
      <form onSubmit={handleDailyEntrySubmit} className="admin-glass-card p-6 border-t-4 border-t-emerald-500">
        <h2 className="text-lg font-black text-white flex items-center gap-2 mb-4">
          <Calendar className="h-5 w-5 text-emerald-400" /> Log Daily Entry
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Date</label>
            <input
              type="date"
              required
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="admin-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Type</label>
            <select
              value={entryWorkType}
              onChange={(e) => setEntryWorkType(e.target.value)}
              className="admin-input w-full appearance-none"
            >
              <option value="days">Daily / Shift</option>
              <option value="pieces">Piece Rate</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">
              {entryWorkType === "pieces" ? "Pieces Stitched" : entryWorkType === "days" ? "Days Worked (e.g. 1 or 0.5)" : "Months (e.g. 1)"}
            </label>
            <input
              type="number"
              min="0"
              step="any"
              required
              value={entryPieces}
              onChange={(e) => setEntryPieces(e.target.value)}
              placeholder="e.g. 15"
              className="admin-input w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Cash Advance (৳)</label>
            <input
              type="number"
              min="0"
              step="any"
              value={entryAdvance}
              onChange={(e) => setEntryAdvance(e.target.value)}
              placeholder="e.g. 500"
              className="admin-input w-full"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmittingEntry}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-600 transition-colors shadow-md shadow-emerald-500/20 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmittingEntry ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Log Entry
          </button>
        </div>
        {entryPieces && (
          <p className="mt-4 text-xs font-bold text-emerald-400 bg-emerald-500/10 inline-block px-3 py-1.5 rounded-lg border border-emerald-500/20">
            Auto-calculated earnings: {formatCurrency(entryWorkType === 'pieces' ? (Number(entryPieces) * (Number(worker?.daily_rate) || 0)) : (Number(entryPieces) > 0 ? (Number(entryPieces) * Number(worker?.daily_rate) || 0) : 0))} 
            (Rate: {formatCurrency(Number(worker?.daily_rate) || 0)})
          </p>
        )}
      </form>
    </div>
  );
}
