"use client";

import { useState } from "react";
import { useSalaryRecords, useGenerateSalary, useMarkSalaryPaid, useDeleteSalaryRecord } from "@/lib/hooks/useWorkers";
import { useLocationsList } from "@/lib/hooks/useLocations";
import { formatCurrency } from "@/lib/utils";
import { Receipt, DollarSign, CreditCard, Loader2, CheckCircle2, Plus, Trash2 } from "lucide-react";

export default function PayrollPage() {
  const { data, isLoading } = useSalaryRecords();
  const generateSalary = useGenerateSalary();
  const markPaid = useMarkSalaryPaid();
  const deleteRecord = useDeleteSalaryRecord();
  const { data: locations } = useLocationsList();

  const [showGenModal, setShowGenModal] = useState(false);
  const [genData, setGenData] = useState({
    location_id: 1,
    period_start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    period_end: new Date().toISOString().split("T")[0],
  });
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const records = data?.data || [];
  const totalPayroll = records.reduce((acc: number, r: any) => acc + Number(r.net_salary || r.gross_salary || 0), 0);
  const pendingCount = records.filter((r: any) => r.status === "unpaid" || r.status === "pending").length;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await generateSalary.mutateAsync({
        location_id: Number(genData.location_id),
        period_start: genData.period_start,
        period_end: genData.period_end,
      });
      setSuccessMsg("Payroll generated successfully!");
      setShowGenModal(false);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to generate payroll.");
    }
  };

  const handleMarkPaid = async (id: number) => {
    try {
      await markPaid.mutateAsync(id);
      setSuccessMsg("Salary marked as paid!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this pending payroll record?")) return;
    try {
      await deleteRecord.mutateAsync(id);
      setSuccessMsg("Payroll record deleted!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete record.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Receipt className="h-6 w-6 text-primary" /> Payroll Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Manage salaries, wages, and disbursements</p>
        </div>
        <button
          onClick={() => setShowGenModal(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-all shadow-md"
        >
          <Plus className="h-4 w-4" /> Process Payroll
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {successMsg}
        </div>
      )}

      {/* WowDash Executive Worker Salary KPI Strip (Single Row) */}
      <div className="flex flex-nowrap overflow-x-auto gap-4 scrollbar-none pb-1 snap-x snap-mandatory">
        <div className="bg-card border border-border/80 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group min-w-[240px] flex-1 shrink-0 snap-start">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Total Payroll</span>
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight">{formatCurrency(totalPayroll)}</div>
            <span className="text-[11px] text-muted-foreground font-medium block mt-1">Calculated tailor & staff earnings</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group min-w-[240px] flex-1 shrink-0 snap-start">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Pending Disbursements</span>
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight">{pendingCount}</div>
            <span className="text-[11px] text-muted-foreground font-medium block mt-1">Awaiting admin payment release</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group min-w-[240px] flex-1 shrink-0 snap-start">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Payroll Records</span>
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono tracking-tight">{records.length}</div>
            <span className="text-[11px] text-muted-foreground font-medium block mt-1">Total payroll records in system</span>
          </div>
        </div>
      </div>

      {/* Salary Records Table */}
      <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-accent/40 border-b border-border">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Worker</th>
                  <th className="px-5 py-3.5 font-medium">Period</th>
                  <th className="px-5 py-3.5 text-center font-medium">Working Days</th>
                  <th className="px-5 py-3.5 text-right font-medium">Net Salary</th>
                  <th className="px-5 py-3.5 text-center font-medium">Status</th>
                  <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {records.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                      <Receipt className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                      <p className="text-sm font-medium">No payroll records generated yet.</p>
                    </td>
                  </tr>
                ) : (
                  records.map((rec: any) => (
                    <tr key={rec.id} className="hover:bg-accent/30 transition-colors">
                      <td className="px-5 py-4 font-semibold text-foreground">
                        {rec.worker?.name || `Worker #${rec.worker_id}`}
                      </td>
                      <td className="px-5 py-4 text-xs text-muted-foreground">
                        {rec.period_start} → {rec.period_end}
                      </td>
                      <td className="px-5 py-4 text-center font-mono text-xs">
                        <span className="text-emerald-400 font-bold">{rec.working_days ?? 0} days</span>
                        {rec.absent_days > 0 && <span className="text-muted-foreground ml-1">({rec.absent_days} absent)</span>}
                      </td>
                      <td className="px-5 py-4 text-right font-bold text-emerald-400">
                        {formatCurrency(rec.net_salary || rec.gross_salary || 0)}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          rec.status === "paid"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                        }`}>
                          {rec.status === "paid" ? "Paid" : "Pending"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right space-x-2">
                        {rec.status !== "paid" ? (
                          <>
                            <button
                              onClick={() => handleMarkPaid(rec.id)}
                              disabled={markPaid.isPending}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-bold hover:bg-emerald-500/30 transition-all"
                            >
                              Mark Paid
                            </button>
                            <button
                              onClick={() => handleDelete(rec.id)}
                              disabled={deleteRecord.isPending}
                              className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-all"
                              title="Delete record"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-emerald-400 font-medium">✓ Disbursed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Generate Payroll Modal */}
      {showGenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowGenModal(false)} />
          <div className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl p-6">
            <h3 className="text-lg font-bold text-foreground mb-4">Process Payroll</h3>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Location</label>
                <select
                  value={genData.location_id}
                  onChange={e => setGenData({ ...genData, location_id: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-input text-sm text-foreground outline-none focus:border-primary"
                >
                  {(locations || []).map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                  {!locations?.length && <option value={1}>Main Location</option>}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Period Start</label>
                <input
                  type="date"
                  required
                  value={genData.period_start}
                  onChange={e => setGenData({ ...genData, period_start: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-input text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Period End</label>
                <input
                  type="date"
                  required
                  value={genData.period_end}
                  onChange={e => setGenData({ ...genData, period_end: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-input text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGenModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generateSalary.isPending}
                  className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2"
                >
                  {generateSalary.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate Payroll"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
