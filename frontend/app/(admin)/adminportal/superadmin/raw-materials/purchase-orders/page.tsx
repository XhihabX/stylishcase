"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  usePurchaseOrders, usePurchaseOrder,
  useApprovePO, useReceivePO, useCancelPO, useCreatePO,
  useSuppliersList,
} from "@/lib/hooks/usePurchaseOrders";
import { useMaterials } from "@/lib/hooks/useMaterials";
import { useAuth } from "@/lib/hooks/useAuth";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { PurchaseOrder, PurchaseOrderItem } from "@/lib/api/purchaseOrders";
import {
  ChevronLeft, Plus, Search, Boxes, Check,
  X, Loader2, ChevronDown, ClipboardList, AlertTriangle,
} from "lucide-react";
import Link from "next/link";

// ─── Status Badge ─────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  draft:              "bg-zinc-500/10 text-zinc-400",
  pending_approval:   "bg-amber-500/10 text-amber-400",
  approved:           "bg-blue-500/10 text-blue-400",
  partially_received: "bg-violet-500/10 text-violet-400",
  received:           "bg-emerald-500/10 text-emerald-400",
  cancelled:          "bg-red-500/10 text-red-400",
};

const STATUS_LABELS: Record<string, string> = {
  draft:              "Draft",
  pending_approval:   "Pending Approval",
  approved:           "Approved",
  partially_received: "Partially Received",
  received:           "Received",
  cancelled:          "Cancelled",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_COLORS[status] ?? "bg-zinc-500/10 text-zinc-400"}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

// ─── PO Detail Panel ──────────────────────────────────────────────────────────

function PODetail({ id, onClose }: { id: number; onClose: () => void }) {
  const { data: po, isLoading } = usePurchaseOrder(id);
  const approvePO = useApprovePO();
  const receivePO = useReceivePO();
  const cancelPO  = useCancelPO();

  // Per-item quantity input for receiving
  const [receiveQtys, setReceiveQtys] = useState<Record<number, string>>({});

  useEffect(() => {
    if (po?.items) {
      const init: Record<number, string> = {};
      po.items.forEach(i => { init[i.id] = String(i.remaining_quantity); });
      setReceiveQtys(init);
    }
  }, [po?.items]);

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  );
  if (!po) return null;

  const handleReceive = async () => {
    const items = po.items!
      .filter(i => !i.is_fully_received && Number(receiveQtys[i.id] || 0) > 0)
      .map(i => ({ item_id: i.id, quantity_received: Number(receiveQtys[i.id]) }));

    if (!items.length) { alert("Enter quantities to receive."); return; }
    await receivePO.mutateAsync({ id: po.id, payload: { items } });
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
            <h2 className="text-lg font-bold text-foreground">{po.po_number}</h2>
            <StatusBadge status={po.status} />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Created by {po.creator?.name} · {formatDate(po.created_at)}
            {po.approver && ` · Approved by ${po.approver.name}`}
          </p>
        </div>
        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {po.can_approve && (
            <button
              onClick={() => approvePO.mutate(po.id)}
              disabled={approvePO.isPending}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition-all disabled:opacity-60"
            >
              {approvePO.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Approve
            </button>
          )}
          {po.can_cancel && (
            <button
              onClick={() => { if(confirm("Cancel this PO?")) cancelPO.mutate(po.id); }}
              disabled={cancelPO.isPending}
              className="flex items-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-all"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
          )}
        </div>
      </div>

      {/* Summary (Single Row) */}
      <div className="flex flex-nowrap overflow-x-auto gap-3 scrollbar-none pb-1">
        {[
          { label: "Supplier",   value: po.supplier?.name ?? "—" },
          { label: "Location",   value: po.location?.name ?? "—" },
          { label: "Expected",   value: po.expected_at ? formatDate(po.expected_at) : "—" },
          { label: "Total",      value: formatCurrency(po.total) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-xl p-3 min-w-[180px] flex-1 shrink-0">
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
            <p className="text-sm font-semibold text-foreground truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* Line items */}
      <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-accent/20">
          <p className="text-sm font-medium text-foreground">Line Items</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px]">
            <thead>
              <tr className="border-b border-border/50">
                <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Material</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Ordered</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Received</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Unit Cost</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Total</th>
                {po.can_receive && (
                  <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground">Receive Qty</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {po.items?.map((item: PurchaseOrderItem) => (
                <tr key={item.id} className={item.is_fully_received ? "opacity-50" : ""}>
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-foreground">{item.material_name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{item.material_sku} · {item.unit_of_measure}</p>
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-muted-foreground">{item.quantity_ordered}</td>
                  <td className="px-4 py-3 text-right text-sm">
                    <span className={item.is_fully_received ? "text-emerald-400" : "text-foreground"}>
                      {item.quantity_received}
                      {item.is_fully_received && " ✓"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-sm text-muted-foreground">{formatCurrency(item.unit_cost)}</td>
                  <td className="px-4 py-3 text-right text-sm font-medium text-foreground">{formatCurrency(item.line_total)}</td>
                  {po.can_receive && (
                    <td className="px-4 py-3 text-right">
                      {!item.is_fully_received ? (
                        <input
                          type="number"
                          step="0.001"
                          min="0"
                          max={item.remaining_quantity}
                          value={receiveQtys[item.id] ?? ""}
                          onChange={e => setReceiveQtys(q => ({ ...q, [item.id]: e.target.value }))}
                          className="w-24 rounded-lg border border-border bg-input px-2 py-1.5 text-sm text-right text-foreground outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
                        />
                      ) : (
                        <span className="text-xs text-emerald-400">Done</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border bg-accent/20">
                <td colSpan={po.can_receive ? 4 : 3} className="px-4 py-3 text-right text-sm font-semibold text-foreground">Total</td>
                <td className="px-4 py-3 text-right text-sm font-bold text-foreground">{formatCurrency(po.total)}</td>
                {po.can_receive && <td />}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Receive button */}
      {po.can_receive && (
        <button
          id="receive-po-btn"
          onClick={handleReceive}
          disabled={receivePO.isPending}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-60"
        >
          {receivePO.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          Confirm Receipt & Update Stock
        </button>
      )}
    </div>
  );
}

// ─── Create PO Dialog ─────────────────────────────────────────────────────────

function CreatePODialog({ onClose }: { onClose: () => void }) {
  const { data: suppliers } = useSuppliersList();
  const { data: materialsData } = useMaterials({ per_page: 100 } as Parameters<typeof useMaterials>[0]);
  const create = useCreatePO();

  const [supplierId, setSupplierId] = useState("");
  const [locationId] = useState("1"); // default location
  const [expectedAt, setExpectedAt] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([{ material_id: "", quantity: "", unit_cost: "" }]);
  const [err, setErr] = useState<string | null>(null);

  const addItem = () => setItems(i => [...i, { material_id: "", quantity: "", unit_cost: "" }]);
  const removeItem = (idx: number) => setItems(i => i.filter((_, j) => j !== idx));
  const updateItem = (idx: number, key: string, val: string) =>
    setItems(i => i.map((item, j) => j === idx ? { ...item, [key]: val } : item));

  const total = items.reduce((sum, i) => sum + (Number(i.quantity) * Number(i.unit_cost) || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!supplierId) { setErr("Select a supplier"); return; }
    const validItems = items.filter(i => i.material_id && Number(i.quantity) > 0);
    if (!validItems.length) { setErr("Add at least one line item"); return; }
    try {
      await create.mutateAsync({
        supplier_id: Number(supplierId),
        location_id: Number(locationId),
        expected_at: expectedAt || undefined,
        notes: notes || undefined,
        items: validItems.map(i => ({
          material_id: Number(i.material_id),
          quantity: Number(i.quantity),
          unit_cost: Number(i.unit_cost),
        })),
      });
      onClose();
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      setErr(err?.response?.data?.message ?? "Failed to create PO");
    }
  };

  const selectClass = "w-full appearance-none rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary";
  const inputClass = "w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-2xl bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl shadow-2xl animate-fade-in my-4">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">Create Purchase Order</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {err && <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{err}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Supplier *</label>
              <div className="relative">
                <select className={selectClass} value={supplierId} onChange={e => setSupplierId(e.target.value)} required>
                  <option value="">Select supplier...</option>
                  {suppliers?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Expected Date</label>
              <input type="date" className={inputClass} value={expectedAt} onChange={e => setExpectedAt(e.target.value)} />
            </div>
            <div className="col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Notes</label>
              <input className={inputClass} placeholder="Optional notes..." value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
          </div>

          {/* Line items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-foreground">Line Items</p>
              <button type="button" onClick={addItem} className="text-xs text-primary hover:underline flex items-center gap-1">
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>
            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-5 relative">
                  <select className={selectClass} value={item.material_id} onChange={e => updateItem(idx, "material_id", e.target.value)}>
                    <option value="">Material...</option>
                    {materialsData?.data?.map((m: { id: number; name: string; sku: string }) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.sku})</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-3">
                  <input type="number" step="0.001" className={inputClass} placeholder="Qty" value={item.quantity} onChange={e => updateItem(idx, "quantity", e.target.value)} />
                </div>
                <div className="col-span-3">
                  <input type="number" step="0.01" className={inputClass} placeholder="Unit cost" value={item.unit_cost} onChange={e => updateItem(idx, "unit_cost", e.target.value)} />
                </div>
                <div className="col-span-1 flex justify-center">
                  {items.length > 1 && (
                    <button type="button" onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-300">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div className="flex justify-end">
              <p className="text-sm font-semibold text-foreground">Total: {formatCurrency(total)}</p>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent transition-colors">Cancel</button>
            <button id="create-po-submit" type="submit" disabled={create.isPending} className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Purchase Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── PO List page ─────────────────────────────────────────────────────────────

export default function PurchaseOrdersPage() {
  const searchParams = useSearchParams();
  const detailId = searchParams.get("id") ? Number(searchParams.get("id")) : null;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(detailId);
  const { hasPermission } = useAuth();

  const { data, isLoading } = usePurchaseOrders({
    search: search || undefined,
    status: statusFilter || undefined,
  });

  if (selectedId) {
    return (
      <div className="max-w-5xl mx-auto">
        <PODetail id={selectedId} onClose={() => setSelectedId(null)} />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/adminportal/superadmin/raw-materials/" className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-foreground">Purchase Orders</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage raw material procurement</p>
        </div>
        {hasPermission("materials.purchase_orders.manage") && (
          <button id="create-po-btn" onClick={() => setShowCreate(true)} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/20">
            <Plus className="h-4 w-4" /> New PO
          </button>
        )}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input type="text" placeholder="Search PO number..." value={search} onChange={e => setSearch(e.target.value)} className="rounded-lg border border-border bg-input pl-9 pr-4 py-2.5 text-sm text-foreground placeholder-muted-foreground/60 outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary" />
        </div>
        <div className="relative">
          <select className="appearance-none rounded-lg border border-border bg-input px-3 py-2.5 pr-8 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px]">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-3.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">PO Number</th>
                <th className="px-5 py-3.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider hidden sm:table-cell">Supplier</th>
                <th className="px-5 py-3.5 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-5 py-3.5 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider hidden md:table-cell">Total</th>
                <th className="px-5 py-3.5 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider hidden lg:table-cell">Date</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                [...Array(4)].map((_, i) => <tr key={i}><td colSpan={6} className="px-5 py-4"><div className="h-8 rounded-lg bg-muted/50 animate-pulse" /></td></tr>)
              ) : !data?.data?.length ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <ClipboardList className="h-10 w-10 text-primary/30" />
                      <p className="text-sm text-muted-foreground">No purchase orders yet.</p>
                      {hasPermission("materials.purchase_orders.manage") && (
                        <button onClick={() => setShowCreate(true)} className="text-sm text-primary hover:underline">Create your first PO →</button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                data.data.map((po: PurchaseOrder) => (
                  <tr key={po.id} className="hover:bg-accent/30 transition-colors cursor-pointer" onClick={() => setSelectedId(po.id)}>
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-foreground font-mono">{po.po_number}</p>
                      {po.can_receive && (
                        <p className="text-[10px] text-amber-400 mt-0.5 flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" /> Awaiting receipt
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 hidden sm:table-cell text-sm text-muted-foreground">{po.supplier?.name ?? "—"}</td>
                    <td className="px-5 py-4"><StatusBadge status={po.status} /></td>
                    <td className="px-5 py-4 text-right text-sm font-medium text-foreground hidden md:table-cell">{formatCurrency(po.total)}</td>
                    <td className="px-5 py-4 text-right text-sm text-muted-foreground hidden lg:table-cell">{formatDate(po.created_at)}</td>
                    <td className="px-5 py-4">
                      <ChevronLeft className="h-4 w-4 text-muted-foreground rotate-180" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {data?.meta && data.meta.last_page > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-border">
            <p className="text-xs text-muted-foreground">Showing {data.data.length} of {data.meta.total} orders</p>
          </div>
        )}
      </div>

      {showCreate && <CreatePODialog onClose={() => setShowCreate(false)} />}
    </div>
  );
}
