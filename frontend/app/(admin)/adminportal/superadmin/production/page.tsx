"use client";

import { useState } from "react";
import {
  useWorkOrders, useWorkOrder, useCreateWorkOrder,
  useStartWorkOrder, useCompleteWorkOrder, useCancelWorkOrder,
  usePauseWorkOrder, useResumeWorkOrder, useDeleteWorkOrder,
  useAssignWorker, useUnassignWorker,
} from "@/lib/hooks/useWorkers";
import { useWorkersList } from "@/lib/hooks/useWorkers";
import { useMaterials } from "@/lib/hooks/useMaterials";
import { useProducts } from "@/lib/hooks/useProducts";
import { useAuth } from "@/lib/hooks/useAuth";
import { formatDate } from "@/lib/utils";
import type { WorkOrderDetail, WorkOrderSummary } from "@/lib/api/workers";
import {
  ChevronLeft, Plus, Search, Play, CheckSquare, X,
  Loader2, ChevronDown, UserPlus, Package, Cog,
  Pause, RotateCcw, Trash2,
} from "lucide-react";
import { useDailyProductionEntries, useProductOutputHistory } from "@/lib/hooks/useProduction";
import type { DailyProductionEntry, ProductOutputBatch } from "@/lib/api/production";
import type { Product } from "@/lib/api/products";
import DailyEntryModal from "./daily-entry-modal";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

// ─── Status Badge ─────────────────────────────────────────────────────────────

const WO_STATUS: Record<string, string> = {
  draft:       "bg-zinc-500/10 text-zinc-400",
  in_progress: "bg-blue-500/10 text-blue-400",
  paused:      "bg-amber-500/10 text-amber-400",
  completed:   "bg-emerald-500/10 text-emerald-400",
  cancelled:   "bg-red-500/10 text-red-400",
};

const WO_LABELS: Record<string, string> = {
  draft:       "Draft",
  in_progress: "In Progress",
  paused:      "Paused",
  completed:   "Completed",
  cancelled:   "Cancelled",
};

// ─── Complete WO dialog ───────────────────────────────────────────────────────

function CompleteDialog({ wo, onClose }: { wo: WorkOrderDetail; onClose: () => void }) {
  const { data: materialsData } = useMaterials({ per_page: 100 } as Parameters<typeof useMaterials>[0]);
  const complete = useCompleteWorkOrder();
  const [completedQtys, setCompletedQtys] = useState<Record<number, string>>({});
  const [materialRows, setMaterialRows] = useState([{ material_id: "", quantity: "" }]);
  const [err, setErr] = useState<string | null>(null);

  const addMatRow = () => setMaterialRows(r => [...r, { material_id: "", quantity: "" }]);
  const setMatRow = (idx: number, key: string, val: string) =>
    setMaterialRows(r => r.map((row, j) => j === idx ? { ...row, [key]: val } : row));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const completedItems = wo.items.map(i => ({
      item_id: i.id,
      quantity_completed: Number(completedQtys[i.id] ?? i.quantity_planned),
    }));
    const materialsUsed = materialRows
      .filter(r => r.material_id && Number(r.quantity) > 0)
      .map(r => ({ material_id: Number(r.material_id), quantity: Number(r.quantity) }));

    try {
      await complete.mutateAsync({ id: wo.id, payload: { completed_items: completedItems, materials_used: materialsUsed } });
      onClose();
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      setErr(err?.response?.data?.message ?? "Failed to complete work order");
    }
  };

  const sc = "w-full appearance-none rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary";
  const ic = "w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-xl bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl shadow-2xl animate-fade-in my-4">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">Complete {wo.wo_number}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {err && <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{err}</div>}

          {/* Completed quantities */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground">Completed Quantities</p>
            {wo.items.map(i => (
              <div key={i.id} className="flex items-center gap-3">
                <p className="flex-1 text-sm text-foreground truncate">{i.description}</p>
                <p className="text-xs text-muted-foreground shrink-0">Planned: {i.quantity_planned}</p>
                <input
                  type="number" step="0.001" min="0"
                  className={`${ic} w-24 text-right`}
                  defaultValue={i.quantity_planned}
                  onChange={e => setCompletedQtys(q => ({ ...q, [i.id]: e.target.value }))}
                />
              </div>
            ))}
          </div>

          {/* Materials used */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">Materials Consumed</p>
              <button type="button" onClick={addMatRow} className="text-xs text-primary hover:underline flex items-center gap-1">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {materialRows.map((row, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-8 relative">
                  <select className={sc} value={row.material_id} onChange={e => setMatRow(idx, "material_id", e.target.value)}>
                    <option value="">Select material...</option>
                    {materialsData?.data?.map((m: { id: number; name: string; sku: string; unit_of_measure: string }) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.unit_of_measure})</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-4">
                  <input type="number" step="0.001" className={ic} placeholder="Qty used" value={row.quantity} onChange={e => setMatRow(idx, "quantity", e.target.value)} />
                </div>
              </div>
            ))}
            <p className="text-[11px] text-muted-foreground">
              Stock will be deducted automatically for each material entered.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors">Cancel</button>
            <button id="confirm-complete-btn" type="submit" disabled={complete.isPending} className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {complete.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><CheckSquare className="h-4 w-4" /> Mark Complete</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── WO Detail Panel ──────────────────────────────────────────────────────────

function WODetail({ id, onClose }: { id: number; onClose: () => void }) {
  const { data: wo, isLoading } = useWorkOrder(id);
  const { data: workers } = useWorkersList();
  const start    = useStartWorkOrder();
  const pause    = usePauseWorkOrder();
  const resume   = useResumeWorkOrder();
  const cancel   = useCancelWorkOrder();
  const deleteWo = useDeleteWorkOrder();
  const assign   = useAssignWorker();
  const unassign = useUnassignWorker();
  const [showComplete, setShowComplete] = useState(false);
  const [workerToAssign, setWorkerToAssign] = useState("");

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (!wo) return null;

  const handleDelete = async () => {
    if (!confirm(`Delete work order ${wo.wo_number}? This cannot be undone.`)) return;
    try {
      await deleteWo.mutateAsync(wo.id);
      onClose();
    } catch (e: any) {
      alert(e.response?.data?.message || "Failed to delete work order");
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-foreground">{wo.wo_number}</h2>
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${WO_STATUS[wo.status]}`}>
              {WO_LABELS[wo.status]}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Created by {wo.creator?.name} · {formatDate(wo.created_at)}
            {wo.started_at && ` · Started ${formatDate(wo.started_at)}`}
          </p>
        </div>
        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {wo.can_start && (
            <button onClick={() => start.mutate(wo.id)} disabled={start.isPending} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-all disabled:opacity-60">
              {start.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />} Start
            </button>
          )}
          {wo.can_pause && (
            <button onClick={() => pause.mutate(wo.id)} disabled={pause.isPending} className="flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-500 transition-all disabled:opacity-60">
              {pause.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pause className="h-4 w-4" />} Pause
            </button>
          )}
          {wo.can_resume && (
            <button onClick={() => resume.mutate(wo.id)} disabled={resume.isPending} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-all disabled:opacity-60">
              {resume.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />} Resume
            </button>
          )}
          {wo.can_complete && (
            <button onClick={() => setShowComplete(true)} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-all">
              <CheckSquare className="h-4 w-4" /> Complete
            </button>
          )}
          {wo.can_cancel && (
            <button onClick={() => { if (confirm("Cancel this work order?")) cancel.mutate(wo.id); }} className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-all">
              <X className="h-4 w-4" /> Cancel
            </button>
          )}
          {(wo.status === 'draft' || wo.status === 'cancelled') && (
            <button onClick={handleDelete} disabled={deleteWo.isPending} className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-all" title="Delete work order">
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left — items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-accent/20">
              <p className="text-sm font-medium text-foreground">Production Items</p>
            </div>
            <div className="divide-y divide-border/30">
              {wo.items.map(item => (
                <div key={item.id} className="px-4 py-3">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {item.product_name ? `${item.product_name} ${item.variant_name ? `(${item.variant_name})` : ''}` : item.description}
                      </p>
                      {item.product_name && <p className="text-[10px] text-muted-foreground mt-0.5">Notes: {item.description}</p>}
                    </div>
                    <p className="text-sm text-muted-foreground">{item.quantity_completed} / {item.quantity_planned}</p>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all"
                      style={{ width: `${item.completion_percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Materials consumed */}
          {wo.materials_consumed.length > 0 && (
            <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-border bg-accent/20">
                <p className="text-sm font-medium text-foreground">Materials Consumed</p>
              </div>
              <div className="divide-y divide-border/30">
                {wo.materials_consumed.map((c, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Package className="h-4 w-4 text-primary/60" />
                      <p className="text-sm text-foreground">{c.material_name}</p>
                    </div>
                    <p className="text-sm font-medium text-foreground">{c.quantity_consumed} {c.unit}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right — workers */}
        <div className="space-y-4">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-accent/20">
              <p className="text-sm font-medium text-foreground">Assigned Workers</p>
            </div>
            <div className="p-4 space-y-3">
              {wo.assigned_workers.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-3">No workers assigned yet</p>
              )}
              {wo.assigned_workers.map(aw => (
                <div key={aw.assignment_id} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-violet-500/20 border border-violet-500/30 flex items-center justify-center">
                      <span className="text-xs font-bold text-violet-400">{aw.worker_name[0]}</span>
                    </div>
                    <p className="text-sm text-foreground">{aw.worker_name}</p>
                  </div>
                  {wo.status !== 'completed' && wo.status !== 'cancelled' && (
                    <button
                      onClick={() => unassign.mutate({ workOrderId: wo.id, workerId: aw.worker_id })}
                      className="p-1 rounded text-muted-foreground hover:text-red-400 hover:bg-accent transition-colors"
                      title="Remove worker"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}

              {/* Assign worker */}
              {wo.isActive !== false && wo.status !== 'completed' && wo.status !== 'cancelled' && (
                <div className="flex gap-2 pt-2 border-t border-border/50">
                  <div className="relative flex-1">
                    <select
                      className="w-full appearance-none rounded-lg border border-border bg-input px-3 py-2 text-xs text-foreground outline-none"
                      value={workerToAssign}
                      onChange={e => setWorkerToAssign(e.target.value)}
                    >
                      <option value="">Add worker...</option>
                      {workers?.filter(w => !wo.assigned_workers.find(a => a.worker_id === w.id))
                        .map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                    </select>
                  </div>
                  <button
                    onClick={() => {
                      if (!workerToAssign) return;
                      assign.mutate({ workOrderId: wo.id, workerId: Number(workerToAssign) });
                      setWorkerToAssign("");
                    }}
                    className="rounded-lg border border-border p-2 text-primary hover:bg-accent transition-colors"
                  >
                    <UserPlus className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showComplete && wo && <CompleteDialog wo={wo} onClose={() => setShowComplete(false)} />}
    </div>
  );
}

// ─── Create WO dialog ─────────────────────────────────────────────────────────

function CreateWODialog({ onClose }: { onClose: () => void }) {
  const create = useCreateWorkOrder();
  const { data: productsData } = useProducts({ per_page: 100 } as any);
  
  const [items, setItems] = useState<{
    description: string;
    quantity_planned: string;
    product_id: string;
    product_variant_id: string;
  }[]>([{ description: "", quantity_planned: "", product_id: "", product_variant_id: "" }]);
  
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const addItem = () => setItems(i => [...i, { description: "", quantity_planned: "", product_id: "", product_variant_id: "" }]);
  const setItem = (idx: number, key: string, val: string) =>
    setItems(i => i.map((item, j) => j === idx ? { ...item, [key]: val } : item));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    const valid = items.filter(i => i.description.trim() && Number(i.quantity_planned) > 0);
    if (!valid.length) { setErr("Add at least one item with a description and quantity"); return; }
    try {
      await create.mutateAsync({
        location_id: 1,
        notes: notes || undefined,
        items: valid.map(i => ({ 
          description: i.description || (i.product_id ? "Production based on product selection" : "N/A"), 
          quantity_planned: Number(i.quantity_planned),
          product_id: i.product_id ? Number(i.product_id) : undefined,
          product_variant_id: i.product_variant_id ? Number(i.product_variant_id) : undefined,
        })),
      });
      onClose();
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      setErr(err?.response?.data?.message ?? "Failed to create work order");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">Create Work Order</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {err && <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{err}</div>}

          <div className="space-y-4">
            {items.map((item, idx) => {
              const selectedProduct = productsData?.data?.find((p: any) => p.id === Number(item.product_id));
              const hasVariants = selectedProduct?.variants && selectedProduct.variants.length > 0;
              
              return (
                <div key={idx} className="border border-border/50 rounded-xl p-3 bg-card/30 space-y-3 relative">
                  {items.length > 1 && (
                    <button type="button" onClick={() => setItems(i => i.filter((_, j) => j !== idx))} className="absolute top-3 right-3 text-red-400 hover:text-red-300">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-8">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 block">Product (Optional)</label>
                      <select 
                        className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50" 
                        value={item.product_id} 
                        onChange={e => {
                          setItem(idx, "product_id", e.target.value);
                          setItem(idx, "product_variant_id", "");
                        }}
                      >
                        <option value="">Select product...</option>
                        {productsData?.data?.map((p: any) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="col-span-4">
                      <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 block">Qty</label>
                      <input type="number" step="1" className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 text-right" placeholder="Qty" value={item.quantity_planned} onChange={e => setItem(idx, "quantity_planned", e.target.value)} />
                    </div>
                  </div>

                  {hasVariants && (
                    <div className="grid grid-cols-12 gap-3">
                      <div className="col-span-8">
                        <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 block">Variant</label>
                        <select 
                          className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50" 
                          value={item.product_variant_id} 
                          onChange={e => setItem(idx, "product_variant_id", e.target.value)}
                        >
                          <option value="">Select variant...</option>
                          {(selectedProduct.variants || []).map((v: any) => (
                            <option key={v.id} value={v.id}>
                              {[v.color, v.size].filter(Boolean).join(" | ") || `Variant #${v.id}`}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider mb-1 block">Notes / Description</label>
                    <input className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50" placeholder="e.g. Needs special stitching..." value={item.description} onChange={e => setItem(idx, "description", e.target.value)} />
                  </div>
                </div>
              );
            })}
            <button type="button" onClick={addItem} className="text-xs text-primary hover:underline flex items-center gap-1">
              <Plus className="h-3.5 w-3.5" /> Add item
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Notes</label>
            <input className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50" placeholder="Optional notes..." value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors">Cancel</button>
            <button id="create-wo-submit" type="submit" disabled={create.isPending} className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Work Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Product Output History View ──────────────────────────────────────────────

function ProductOutputHistoryView() {
  const { data: productsData } = useProducts();
  const products = productsData?.data || [];

  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [preset, setPreset] = useState<string>("this_month");

  if (products.length > 0 && !selectedProductId) {
    setSelectedProductId(String(products[0].id));
  }

  const productId = Number(selectedProductId);
  const { data: historyData, isLoading: loadingHistory } = useProductOutputHistory(productId, { preset });

  const batches = historyData?.batches || [];

  return (
    <div className="space-y-4">
      {/* Product Selector & Date Preset Toolbar */}
      <div className="admin-glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
            Select Garment Product
          </label>
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="admin-input w-full py-2.5"
          >
            {products.map((p: Product) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.status})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          {[
            { value: "this_week", label: "This Week 📅" },
            { value: "this_month", label: "This Month 🗓️" },
            { value: "all", label: "All Time 📜" },
          ].map((p) => (
            <button
              key={p.value}
              onClick={() => setPreset(p.value)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                preset === p.value
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow border border-indigo-400/30"
                  : "bg-white/[0.04] text-slate-400 hover:bg-white/[0.08] hover:text-white border border-white/[0.06]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

        <div className="flex items-center gap-3 text-xs font-mono font-bold flex-wrap">
          <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
            +{historyData?.total_units_produced || 0} Units Manufactured
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300">
            {formatCurrency(historyData?.total_labor_cost || 0)} Total Labor Cost
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">
            {formatCurrency(historyData?.average_unit_labor_cost || 0)} / Avg Unit Cost
          </span>
        </div>

      <div className="admin-glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-5 py-3.5">Production Date</th>
                <th className="px-5 py-3.5">Tailor / Worker</th>
                <th className="px-5 py-3.5">Size Breakdown</th>
                <th className="px-5 py-3.5 text-center">Batch Units</th>
                <th className="px-5 py-3.5 text-right">Batch Labor Bill</th>
                <th className="px-5 py-3.5 text-right">Unit Batch Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {loadingHistory ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-5 py-4"><div className="h-8 rounded bg-muted/40 animate-pulse" /></td></tr>
                ))
              ) : !batches.length ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400 font-medium">
                    No production batch logs recorded for this product in selected period.
                  </td>
                </tr>
              ) : (
                batches.map((batch: ProductOutputBatch) => (
                  <tr key={batch.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-300">
                      {formatDate(batch.entry_date)}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-white">
                      {batch.worker_name}
                      <span className="block text-[10px] text-slate-400 font-mono capitalize">
                        {batch.salary_type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {batch.items.map((item) => (
                          <span
                            key={item.id}
                            className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] font-mono text-cyan-300"
                          >
                            Size {item.variant?.size || "Default"}: <strong>{item.quantity}</strong>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-center font-bold text-emerald-400 font-mono">
                      +{batch.total_units} units
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-white font-mono">
                      {formatCurrency(batch.total_bill)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-cyan-300 font-mono">
                      {formatCurrency(batch.unit_cost)}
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

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ProductionPage() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showDailyModal, setShowDailyModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"daily_entries" | "product_history" | "work_orders">("daily_entries");
  const [statusFilter, setStatusFilter] = useState("in_progress");
  const [page, setPage] = useState(1);
  const { hasPermission } = useAuth();

  const { data: woData, isLoading: loadingWos } = useWorkOrders({ status: statusFilter || undefined });
  const { data: dailyData, isLoading: loadingDaily } = useDailyProductionEntries({ page });

  const dailyEntries = dailyData?.data || [];
  const dailyMeta = dailyData?.meta;

  if (selectedId) {
    return (
      <div className="max-w-5xl mx-auto">
        <WODetail id={selectedId} onClose={() => setSelectedId(null)} />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <Link href="/adminportal/superadmin/workers/" className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-slate-300 hover:bg-white/[0.08] transition-colors shrink-0">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Cog className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Garment Production & Tailor ERP
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Daily tailor output logging, automated BOM fabric deduction, & worker ledger tracking</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {hasPermission("production.daily_entry.manage") && (
            <button
              onClick={() => setShowDailyModal(true)}
              className="admin-btn-primary bg-gradient-to-r from-emerald-500 to-teal-600 shadow-emerald-500/20"
            >
              ⚡ Log Daily Production Entry
            </button>
          )}
        </div>
      </div>

      {/* Main Feature Navigation Tabs */}
      <div className="flex items-center gap-2 sm:gap-3 border-b border-white/[0.08] pb-3 overflow-x-auto scrollbar-none flex-nowrap">
        <button
          onClick={() => setActiveTab("daily_entries")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === "daily_entries"
              ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30"
              : "bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white border border-white/[0.06]"
          }`}
        >
          ⚡ Daily Production Intake Logs
        </button>
        <button
          onClick={() => setActiveTab("product_history")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === "product_history"
              ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30"
              : "bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white border border-white/[0.06]"
          }`}
        >
          📦 Product Output History
        </button>
      </div>

      {/* ── TAB 1: DAILY PRODUCTION INTAKE LOGS ── */}
      {activeTab === "daily_entries" && (
        <div className="space-y-4">
          <div className="admin-glass-card overflow-hidden min-w-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm whitespace-nowrap">
                <thead>
                  <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                    <th className="px-4 py-3 min-w-[90px]">Date</th>
                    <th className="px-4 py-3 min-w-[140px]">Worker</th>
                    <th className="px-4 py-3 min-w-[160px]">Product Item</th>
                    <th className="px-4 py-3 min-w-[160px]">Size Breakdown</th>
                    <th className="px-4 py-3 text-center">Total Output</th>
                    <th className="px-4 py-3 text-right">Earned Bill</th>
                    <th className="px-4 py-3 text-right">Advance Paid</th>
                    <th className="px-4 py-3">Logged By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {loadingDaily ? (
                    [...Array(5)].map((_, i) => (
                      <tr key={i}><td colSpan={8} className="px-5 py-4"><div className="h-10 rounded-lg bg-muted/50 animate-pulse" /></td></tr>
                    ))
                  ) : !dailyEntries.length ? (
                    <tr>
                      <td colSpan={8} className="px-5 py-16 text-center">
                        <Package className="h-10 w-10 text-indigo-400/30 mx-auto mb-3" />
                        <p className="text-foreground font-medium">No daily production entries recorded yet.</p>
                        {hasPermission("production.daily_entry.manage") && (
                          <button
                            onClick={() => setShowDailyModal(true)}
                            className="mt-3 text-xs font-bold text-primary hover:underline"
                          >
                            Add your first daily entry →
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    dailyEntries.map((entry: DailyProductionEntry) => {
                      const totalQty = entry.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
                      return (
                        <tr key={entry.id} className="hover:bg-accent/30 transition-colors">
                          <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                            {formatDate(entry.entry_date)}
                          </td>
                          <td className="px-4 py-3 font-bold text-foreground">
                            {entry.worker?.name || `Worker #${entry.worker_id}`}
                            <span className="block text-[10px] text-muted-foreground font-mono capitalize">
                              {entry.worker?.salary_type || "piece_rate"}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-foreground">
                            <span className="truncate block max-w-[150px]" title={entry.product?.name || `Product #${entry.product_id}`}>
                              {entry.product?.name || `Product #${entry.product_id}`}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {entry.items?.map((item) => (
                                <span
                                  key={item.id}
                                  className="px-2 py-0.5 rounded bg-accent border border-border text-[11px] font-mono text-foreground font-bold"
                                >
                                  {item.variant?.size || "Default"}: <strong>{item.quantity}</strong>
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                            +{totalQty} units
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-foreground font-mono">
                            {formatCurrency(entry.total_bill)}
                          </td>
                          <td className="px-5 py-3.5 text-right font-bold text-amber-400 font-mono">
                            {entry.cash_advance_paid > 0 ? formatCurrency(entry.cash_advance_paid) : "—"}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-400">
                            {entry.created_by || "Admin"}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: PRODUCT OUTPUT HISTORY ── */}
      {activeTab === "product_history" && <ProductOutputHistoryView />}

      {/* ── TAB 3: WORK ORDERS ── */}
      {activeTab === "work_orders" && (
        <div className="space-y-4">
          {/* Filter tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { value: "",            label: "All Work Orders" },
              { value: "in_progress", label: "In Progress ⚙️" },
              { value: "draft",       label: "Draft 📝" },
              { value: "completed",   label: "Completed ✅" },
              { value: "paused",      label: "Paused ⏸️" },
            ].map(f => (
              <button 
                key={f.value} 
                onClick={() => setStatusFilter(f.value)} 
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  statusFilter === f.value 
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-lg shadow-indigo-500/25 border border-indigo-400/30" 
                    : "bg-white/[0.03] text-slate-400 hover:bg-white/[0.06] hover:text-white border border-white/[0.06]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* WO Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {loadingWos ? (
              [...Array(4)].map((_, i) => <div key={i} className="h-48 rounded-2xl bg-white/[0.02] animate-pulse border border-white/[0.08]" />)
            ) : !woData?.data?.length ? (
              <div className="col-span-3 admin-glass-card p-12 text-center">
                <Cog className="h-10 w-10 text-indigo-400/40 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">No work orders found.</p>
                {hasPermission("workers.work_orders.manage") && (
                  <button onClick={() => setShowCreate(true)} className="mt-3 text-xs font-bold text-indigo-400 hover:underline">Create first work order →</button>
                )}
              </div>
            ) : (
              woData.data.map((wo: WorkOrderSummary) => (
                <div key={wo.id} onClick={() => setSelectedId(wo.id)} className="admin-glass-card-interactive p-5 cursor-pointer group">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm font-black text-white font-mono">{wo.wo_number}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{formatDate(wo.created_at)}</p>
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${WO_STATUS[wo.status]}`}>
                      {WO_LABELS[wo.status]}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mt-4 text-xs text-slate-300 font-medium">
                    <div className="flex items-center gap-1.5">
                      <Cog className="h-3.5 w-3.5 text-indigo-400" />
                      <span>{wo.items_count} item{wo.items_count !== 1 ? "s" : ""}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-4 w-4 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                        <span className="text-[9px] font-extrabold text-purple-300">{wo.active_workers_count}</span>
                      </div>
                      <span>{wo.active_workers_count} worker{wo.active_workers_count !== 1 ? "s" : ""}</span>
                    </div>
                  </div>

                  {wo.location && (
                    <p className="text-xs text-slate-400 mt-2 font-medium">{wo.location.name}</p>
                  )}

                  <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
                    {wo.can_start && <span className="text-[11px] text-indigo-400 font-bold">Ready to start</span>}
                    {wo.can_complete && <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1"><Play className="h-3 w-3" /> Ready to complete</span>}
                    <span className="text-[11px] text-slate-400 font-semibold group-hover:text-indigo-400 transition-colors ml-auto">View Details →</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {showCreate && <CreateWODialog onClose={() => setShowCreate(false)} />}
      <DailyEntryModal isOpen={showDailyModal} onClose={() => setShowDailyModal(false)} />
    </div>
  );
}
