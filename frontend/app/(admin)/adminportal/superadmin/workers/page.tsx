"use client";

import { useState } from "react";
import { useWorkers, useCreateWorker, useUpdateWorker, useDeleteWorker, useWorkerCategories, useUpdateWorkerMonthlyLedger, useLogWorkerDailyEntry } from "@/lib/hooks/useWorkers";
import { useProducts } from "@/lib/hooks/useProducts";
import { useAuth } from "@/lib/hooks/useAuth";
import type { Worker } from "@/lib/api/workers";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import {
  Plus, Search, Users, Check, X, Loader2, UserCog, CalendarDays, Receipt, Edit2, Trash2, Calendar, Save,
} from "lucide-react";

const WORKER_STATUS_BADGE: Record<string, string> = {
  active:     "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  inactive:   "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
  terminated: "bg-red-500/10 text-red-400 border border-red-500/20",
};

export default function WorkersPage() {
  const [search, setSearch] = useState("");
  const [logModalWorker, setLogModalWorker] = useState<Worker | null>(null);
  const { hasPermission } = useAuth();
  const { data: categories } = useWorkerCategories();

  const { data, isLoading, refetch } = useWorkers({ search: search || undefined });
  const createWorker = useCreateWorker();
  const updateWorker = useUpdateWorker();
  const deleteWorker = useDeleteWorker();

  // Excel Inline Add State
  const [isAddingInline, setIsAddingInline] = useState(false);
  const [newWorker, setNewWorker] = useState({
    name: "",
    phone: "",
    nid_number: "",
    category_id: "",
    daily_rate: "",
    salary_type: "daily",
  });
  const [addErr, setAddErr] = useState<string | null>(null);

  // Excel Inline Edit State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<{
    name: string;
    phone: string;
    nid_number: string;
    category_id: string;
    daily_rate: string;
    salary_type: string;
    status: string;
  }>({
    name: "", phone: "", nid_number: "", category_id: "", daily_rate: "", salary_type: "daily", status: "active",
  });

  const handleInlineAddSubmit = async () => {
    setAddErr(null);
    if (!newWorker.name.trim() || !newWorker.daily_rate) {
      setAddErr("Name & daily rate required");
      return;
    }
    try {
      await createWorker.mutateAsync({
        name: newWorker.name.trim(),
        phone: newWorker.phone.trim() || undefined,
        nid_number: newWorker.nid_number.trim() || undefined,
        category_id: newWorker.category_id ? Number(newWorker.category_id) : undefined,
        daily_rate: Number(newWorker.daily_rate),
        salary_type: newWorker.salary_type as "daily" | "monthly" | "per_piece",
        location_id: 1,
      } as any);

      setNewWorker({ name: "", phone: "", nid_number: "", category_id: "", daily_rate: "", salary_type: "daily" });
      setIsAddingInline(false);
      refetch();
    } catch (e: any) {
      setAddErr(e?.response?.data?.message || e.message || "Failed to create worker");
    }
  };

  const handleStartEdit = (w: Worker) => {
    setEditingId(w.id);
    setEditForm({
      name: w.name,
      phone: w.phone || "",
      nid_number: w.nid_number || "",
      category_id: w.category?.id ? String(w.category.id) : "",
      daily_rate: String(w.daily_rate),
      salary_type: w.salary_type || "daily",
      status: w.status || "active",
    });
  };

  const handleSaveEdit = async (id: number) => {
    if (!editForm.name.trim() || !editForm.daily_rate) return;
    try {
      await updateWorker.mutateAsync({
        id,
        payload: {
          name: editForm.name.trim(),
          phone: editForm.phone.trim() || undefined,
          nid_number: editForm.nid_number.trim() || undefined,
          category_id: editForm.category_id ? Number(editForm.category_id) : undefined,
          daily_rate: Number(editForm.daily_rate),
          salary_type: editForm.salary_type as any,
          status: editForm.status as any,
        },
      });
      setEditingId(null);
      refetch();
    } catch (e: any) {
      alert(e?.response?.data?.message || e.message || "Failed to update worker");
    }
  };

  const handleDelete = async (w: Worker) => {
    if (!confirm(`Delete worker "${w.name}"?`)) return;
    try {
      await deleteWorker.mutateAsync(w.id);
      refetch();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to delete worker");
    }
  };

  const inputStyle = "w-full rounded-lg border border-border/80 bg-background/80 px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Workers Directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Fast Excel-Style Inline Entry System — Tailors, Helpers & Factory Staff</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/adminportal/superadmin/recycle-bin/"
            className="admin-btn-secondary border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
            title="View Soft-Deleted Workers & Resources"
          >
            <Trash2 className="h-4 w-4 text-rose-400" /> Recycle Bin
          </Link>
          {hasPermission("workers.manage") && (
            <button
              onClick={() => setIsAddingInline(!isAddingInline)}
              className="admin-btn-primary"
            >
              <Plus className="h-4 w-4" /> {isAddingInline ? "Close Excel Entry" : "+ Quick Add Worker (Excel Row)"}
            </button>
          )}
        </div>
      </div>

      {/* Search Bar & Stats */}
      <div className="admin-glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Filter workers by name, phone, or NID..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            className="admin-input w-full pl-10 pr-4" 
          />
        </div>
        <div className="text-xs text-muted-foreground font-semibold">
          Showing {data?.data?.length || 0} worker record(s)
        </div>
      </div>

      {/* Excel Data Grid Table */}
      <div className="admin-glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-3 min-w-[160px]">Worker Name</th>
                <th className="px-4 py-3 min-w-[120px]">Worker Role</th>
                <th className="px-4 py-3 min-w-[120px]">Phone Number</th>
                <th className="px-4 py-3 min-w-[120px]">NID Number</th>
                <th className="px-4 py-3 min-w-[120px]">Daily Rate (BDT)</th>
                <th className="px-4 py-3 min-w-[110px]">Salary Type</th>
                <th className="px-4 py-3 min-w-[100px] text-center">Status</th>
                <th className="px-4 py-3 min-w-[120px] text-right">Excel Row Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {/* ── EXCEL QUICK-ADD ENTRY ROW ── */}
              {(isAddingInline || (!isLoading && (!data?.data || data.data.length === 0))) && (
                <tr className="bg-emerald-500/10 border-b-2 border-emerald-500/30">
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="Full Name *"
                      value={newWorker.name}
                      onChange={e => setNewWorker({ ...newWorker, name: e.target.value })}
                      onKeyDown={e => e.key === "Enter" && handleInlineAddSubmit()}
                      className={inputStyle}
                      autoFocus
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="e.g. Master Tailor"
                      value={newWorker.category_id}
                      onChange={e => setNewWorker({ ...newWorker, category_id: e.target.value })}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="017XXXXXXXX"
                      value={newWorker.phone}
                      onChange={e => setNewWorker({ ...newWorker, phone: e.target.value })}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="NID Number"
                      value={newWorker.nid_number}
                      onChange={e => setNewWorker({ ...newWorker, nid_number: e.target.value })}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      placeholder="Rate e.g. 500 *"
                      value={newWorker.daily_rate}
                      onChange={e => setNewWorker({ ...newWorker, daily_rate: e.target.value })}
                      onKeyDown={e => e.key === "Enter" && handleInlineAddSubmit()}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      value={newWorker.salary_type}
                      onChange={e => setNewWorker({ ...newWorker, salary_type: e.target.value })}
                      className={inputStyle}
                    >
                      <option value="daily">Daily Rate</option>
                      <option value="monthly">Monthly</option>
                      <option value="per_piece">Per Piece</option>
                    </select>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-2 py-1 rounded">NEW ROW</span>
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={handleInlineAddSubmit}
                        disabled={createWorker.isPending}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-md disabled:opacity-50"
                        title="Save Row (Enter)"
                      >
                        {createWorker.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        Save Row
                      </button>
                      <button
                        onClick={() => setIsAddingInline(false)}
                        className="p-1.5 rounded-lg bg-accent text-muted-foreground hover:text-foreground"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {addErr && <p className="text-[10px] text-red-400 mt-1 font-bold">{addErr}</p>}
                  </td>
                </tr>
              )}

              {/* ── EXISTING WORKER ROWS ── */}
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4 py-4"><div className="h-6 rounded bg-muted/40 animate-pulse" /></td></tr>
                ))
              ) : !data?.data?.length ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-muted-foreground">
                    No workers found. Use the green Excel entry row above to add your first worker instantly!
                  </td>
                </tr>
              ) : (
                data.data.map((w: Worker) => {
                  const isEditing = editingId === w.id;

                  if (isEditing) {
                    return (
                      <tr key={w.id} className="bg-indigo-500/10 border-l-4 border-indigo-500">
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={editForm.name}
                            onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                            className={inputStyle}
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={editForm.category_id}
                            onChange={e => setEditForm({ ...editForm, category_id: e.target.value })}
                            className={inputStyle}
                            placeholder="Worker Role"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={editForm.phone}
                            onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                            placeholder="Phone"
                            className={inputStyle}
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={editForm.nid_number}
                            onChange={e => setEditForm({ ...editForm, nid_number: e.target.value })}
                            placeholder="NID"
                            className={inputStyle}
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            value={editForm.daily_rate}
                            onChange={e => setEditForm({ ...editForm, daily_rate: e.target.value })}
                            className={inputStyle}
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <select
                            value={editForm.salary_type}
                            onChange={e => setEditForm({ ...editForm, salary_type: e.target.value })}
                            className={inputStyle}
                          >
                            <option value="daily">Daily</option>
                            <option value="monthly">Monthly</option>
                            <option value="per_piece">Piece Rate</option>
                          </select>
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <select
                            value={editForm.status}
                            onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                            className={inputStyle}
                          >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="terminated">Terminated</option>
                          </select>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleSaveEdit(w.id)}
                              disabled={updateWorker.isPending}
                              className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow"
                            >
                              {updateWorker.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="p-1 rounded bg-accent text-muted-foreground hover:text-foreground"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={w.id} className="hover:bg-accent/20 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border border-violet-500/30 flex items-center justify-center font-bold text-violet-400 text-xs shrink-0">
                            {w.name[0]?.toUpperCase()}
                          </div>
                          <Link
                            href={`/adminportal/superadmin/workers/${w.id}`}
                            className="text-foreground hover:text-indigo-400 font-bold transition-colors hover:underline"
                          >
                            {w.name}
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 text-[11px] font-bold">
                          {w.category?.name || "Tailor / Staff"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-foreground font-bold">{w.phone || "—"}</td>
                      <td className="px-4 py-3 font-mono text-muted-foreground">{w.nid_number || "—"}</td>
                      <td className="px-4 py-3 font-bold font-mono text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(w.daily_rate)}
                      </td>
                      <td className="px-4 py-3 uppercase text-[10px] font-bold text-muted-foreground">
                        {w.salary_type || "daily"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${WORKER_STATUS_BADGE[w.status] || 'bg-accent text-foreground'}`}>
                          {w.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => setLogModalWorker(w)}
                          className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 text-xs font-bold inline-flex items-center gap-1 transition-all"
                        >
                          <Plus className="w-3 h-3" /> Log Daily Entry
                        </button>
                        <Link
                          href={`/adminportal/superadmin/workers/${w.id}`}
                          className="px-2 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/20 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <CalendarDays className="w-3 h-3" /> Monthly Ledger
                        </Link>
                        {hasPermission("workers.edit") && (
                          <button
                            onClick={() => handleStartEdit(w)}
                            className="px-2 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 text-xs font-bold inline-flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" /> Edit Row
                          </button>
                        )}
                        {hasPermission("workers.manage") && (
                          <button
                            onClick={() => handleDelete(w)}
                            className="p-1 rounded text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors inline-flex items-center"
                            title="Delete worker"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Quick Daily Entry Popup Modal ── */}
      {logModalWorker && (
        <QuickDailyLogModal
          worker={logModalWorker}
          onClose={() => setLogModalWorker(null)}
          onSuccess={() => refetch()}
        />
      )}
    </div>
  );
}

function QuickDailyLogModal({
  worker,
  onClose,
  onSuccess,
}: {
  worker: Worker;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const todayStr = new Date().toISOString().split("T")[0];
  const [entryDate, setEntryDate] = useState<string>(todayStr);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [selectedProductName, setSelectedProductName] = useState<string>("");
  const [entryWorkType, setEntryWorkType] = useState<string>(
    (worker.salary_type as string) === "per_piece" || (worker.salary_type as string) === "piece_rate" ? "pieces" : "days"
  );
  const [entryRate, setEntryRate] = useState<string>(String(worker.daily_rate || 0));
  const [updateDefaultRate, setUpdateDefaultRate] = useState<boolean>(false);
  const [entryPieces, setEntryPieces] = useState<string>("");
  const [entryAdvance, setEntryAdvance] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const logDailyEntryMutation = useLogWorkerDailyEntry();
  const { data: productsData } = useProducts({ per_page: 100 });
  const productsList = productsData?.data || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const units = Math.max(0, parseFloat(entryPieces) || 0);
    const rate = Math.max(0, parseFloat(entryRate) || 0);
    const advance = Math.max(0, parseFloat(entryAdvance) || 0);
    const earned = Math.round(units * rate * 100) / 100;

    setIsSubmitting(true);
    try {
      await logDailyEntryMutation.mutateAsync({
        workerId: worker.id,
        payload: {
          date: entryDate,
          product_id: selectedProductId ? Number(selectedProductId) : null,
          product_name: selectedProductName || null,
          work_type: entryWorkType,
          unit_rate: rate,
          units_completed: units,
          earned_amount: earned,
          advance_taken: advance,
          update_worker_default_rate: updateDefaultRate,
        },
      });
      alert(`Universal daily entry logged for ${worker.name}!`);
      onSuccess();
      onClose();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to log daily entry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculatedEarned = (Number(entryPieces) || 0) * (Number(entryRate) || 0);
  const calculatedNet = calculatedEarned - (Number(entryAdvance) || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg admin-glass-card p-6 border-t-4 border-t-emerald-500 shadow-2xl z-10 animate-fade-in">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-400" /> Log Daily Entry — {worker.name}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 font-medium">
              Current Default Rate: <span className="font-mono text-emerald-400 font-bold">{formatCurrency(worker.daily_rate)}</span> | Salary Mode: {worker.salary_type || "daily"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Product Worked On</label>
            <select
              value={selectedProductId}
              onChange={(e) => {
                const prodId = e.target.value;
                setSelectedProductId(prodId);
                const found = productsList.find((p: any) => String(p.id) === prodId);
                if (found) {
                  setSelectedProductName(found.name);
                  if (found.base_price && parseFloat(String(found.base_price)) > 0) {
                    setEntryRate(String(found.base_price));
                  }
                } else {
                  setSelectedProductName("");
                }
              }}
              className="admin-input w-full appearance-none bg-slate-900/80 text-white"
            >
              <option value="">-- General / No Product --</option>
              {productsList.map((p: any) => (
                <option key={p.id} value={p.id}>
                  {p.name} {p.sku ? `(${p.sku})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Entry Date</label>
              <input
                type="date"
                required
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="admin-input w-full"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">Work Type</label>
              <select
                value={entryWorkType}
                onChange={(e) => setEntryWorkType(e.target.value)}
                className="admin-input w-full appearance-none"
              >
                <option value="pieces">Pieces Stitched (Piece-Rate)</option>
                <option value="days">Daily Shift (Daily-Rate)</option>
                <option value="monthly">Monthly Shift</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">
                Rate (৳)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={entryRate}
                onChange={(e) => setEntryRate(e.target.value)}
                placeholder="e.g. 50"
                className="admin-input w-full font-mono text-emerald-400 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase">
                {entryWorkType === "pieces" ? "Pieces *" : "Days/Shifts *"}
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={entryPieces}
                onChange={(e) => setEntryPieces(e.target.value)}
                placeholder="e.g. 15 or 1"
                className="admin-input w-full font-mono text-white font-bold"
                autoFocus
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
                className="admin-input w-full font-mono text-amber-400 font-bold"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={updateDefaultRate}
              onChange={(e) => setUpdateDefaultRate(e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500/50"
            />
            <span>Save as Worker Default Rate</span>
          </label>

          {entryPieces && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-300 font-mono flex items-center justify-between">
              <span>Earned: {formatCurrency(calculatedEarned)}</span>
              {Number(entryAdvance) > 0 && (
                <span className="text-amber-400">Advance: -{formatCurrency(Number(entryAdvance))}</span>
              )}
              <span className="text-white font-black">Net: {formatCurrency(calculatedNet)}</span>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-white/10 text-xs font-bold text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Daily Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
