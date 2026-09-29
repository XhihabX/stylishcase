"use client";

import { useState } from "react";
import {
  useMaterials,
  useCreateMaterial,
  useUpdateMaterial,
  useDeleteMaterial,
  useMaterialCategories,
  useCreateCategory,
  useAdjustStock,
} from "@/lib/hooks/useMaterials";
import { useAuth } from "@/lib/hooks/useAuth";
import type { Material } from "@/lib/api/materials";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import {
  Plus, Search, Package, AlertTriangle, Trash2, SlidersHorizontal, X, Loader2,
  Boxes, Tags, Truck, Edit2, Check,
} from "lucide-react";

const DEFAULT_LOCATION_ID = 1;

const UOM_OPTIONS = [
  { value: "m",     label: "Metre (m)" },
  { value: "yard",  label: "Yard" },
  { value: "kg",    label: "Kilogram (kg)" },
  { value: "g",     label: "Gram (g)" },
  { value: "pcs",   label: "Pieces (pcs)" },
  { value: "roll",  label: "Roll" },
  { value: "litre", label: "Litre" },
  { value: "pack",  label: "Pack" },
];

export default function RawMaterialsPage() {
  const [search, setSearch] = useState("");
  const { hasPermission } = useAuth();
  const { data: categories, refetch: refetchCategories } = useMaterialCategories();
  const { data, isLoading, refetch } = useMaterials({ search: search || undefined });
  
  const createMaterial = useCreateMaterial();
  const updateMaterial = useUpdateMaterial();
  const deleteMaterial = useDeleteMaterial();
  const createCategory = useCreateCategory();
  const adjustStockMutation = useAdjustStock();

  // Spot Inline Category Add State
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);

  const handleCreateCategoryInline = async () => {
    if (!newCatName.trim()) return;
    setIsCreatingCategory(true);
    try {
      const created = await createCategory.mutateAsync({ name: newCatName.trim() });
      if (created?.id) {
        setNewMat(prev => ({ ...prev, category_id: String(created.id) }));
        setEditForm(prev => ({ ...prev, category_id: String(created.id) }));
      }
      setNewCatName("");
      setIsAddingCategory(false);
      refetchCategories();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to create category");
    } finally {
      setIsCreatingCategory(false);
    }
  };

  // Excel Inline Add State
  const [isAddingInline, setIsAddingInline] = useState(false);
  const [newMat, setNewMat] = useState({
    sku: "",
    name: "",
    unit_of_measure: "m",
    category_id: "",
    quantity: "0",
    standard_cost: "0",
  });
  const [addErr, setAddErr] = useState<string | null>(null);

  // Excel Inline Edit State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    sku: "", name: "", unit_of_measure: "m", category_id: "", quantity: "0", standard_cost: "0",
  });

  // Stock Adjust State (Inline cell trigger)
  const [adjustingId, setAdjustingId] = useState<number | null>(null);
  const [adjustQty, setAdjustQty] = useState("");
  const [adjustReason, setAdjustReason] = useState("stocktaking");

  const getApiErrorMessage = (err: any, fallback: string) => {
    if (err?.response?.data?.errors) {
      const fieldMessages = Object.values(err.response.data.errors).flat().join(" ");
      if (fieldMessages) return fieldMessages;
    }
    return err?.response?.data?.message || err?.message || fallback;
  };

  const handleInlineAddSubmit = async () => {
    setAddErr(null);
    if (!newMat.name.trim() || !newMat.unit_of_measure) {
      setAddErr("Material Name and Measurement Unit are required.");
      return;
    }
    const finalSku = newMat.sku.trim() || `MAT-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 100).toString().padStart(2, "0")}`;

    try {
      const matRes = await createMaterial.mutateAsync({
        sku: finalSku,
        name: newMat.name.trim(),
        unit_of_measure: newMat.unit_of_measure as any,
        category_id: newMat.category_id ? Number(newMat.category_id) : undefined,
        standard_cost: Number(newMat.standard_cost || 0),
        reorder_level: 0,
      });

      const initialQty = Number(newMat.quantity || 0);
      if (matRes?.id && initialQty > 0) {
        await adjustStockMutation.mutateAsync({
          id: matRes.id,
          location_id: DEFAULT_LOCATION_ID,
          quantity_delta: initialQty,
          reason: "stocktaking" as any,
        });
      }

      setNewMat({ sku: "", name: "", unit_of_measure: "m", category_id: "", quantity: "0", standard_cost: "0" });
      setIsAddingInline(false);
      refetch();
    } catch (e: any) {
      setAddErr(getApiErrorMessage(e, "Failed to add material"));
    }
  };

  const handleStartEdit = (m: Material) => {
    setEditingId(m.id);
    setEditForm({
      sku: m.sku,
      name: m.name,
      unit_of_measure: m.unit_of_measure || "m",
      category_id: m.category?.id ? String(m.category.id) : "",
      quantity: String(m.total_stock || 0),
      standard_cost: String(m.standard_cost || 0),
    });
  };

  const handleSaveEdit = async (id: number) => {
    if (!editForm.name.trim()) return;
    try {
      await updateMaterial.mutateAsync({
        id,
        payload: {
          sku: editForm.sku.trim() || undefined,
          name: editForm.name.trim(),
          unit_of_measure: editForm.unit_of_measure as any,
          category_id: editForm.category_id ? Number(editForm.category_id) : undefined,
          standard_cost: Number(editForm.standard_cost || 0),
        },
      });
      setEditingId(null);
      refetch();
    } catch (e: any) {
      alert(getApiErrorMessage(e, "Failed to update material"));
    }
  };

  const handleAdjustSubmit = async (materialId: number) => {
    if (!adjustQty || isNaN(Number(adjustQty))) return;
    try {
      await adjustStockMutation.mutateAsync({
        id: materialId,
        location_id: DEFAULT_LOCATION_ID,
        quantity_delta: Number(adjustQty),
        reason: adjustReason as any,
      });
      setAdjustingId(null);
      setAdjustQty("");
      refetch();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to adjust stock");
    }
  };

  const handleDelete = async (m: Material) => {
    if (!confirm(`Delete raw material "${m.name}" (${m.sku})?`)) return;
    try {
      await deleteMaterial.mutateAsync(m.id);
      refetch();
    } catch (e: any) {
      alert(e?.response?.data?.message || "Failed to delete material");
    }
  };

  const inputStyle = "w-full rounded-lg border border-border/80 bg-background/80 px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  // Calculate standalone monthly raw material metrics
  const totalItems = data?.data?.length || 0;
  const totalStockQty = data?.data?.reduce((acc: number, m: Material) => acc + (m.total_stock || 0), 0) || 0;
  const totalMaterialValuation = data?.data?.reduce((acc: number, m: Material) => acc + ((m.total_stock || 0) * (m.standard_cost || 0)), 0) || 0;

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Signature Admin Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Package className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Standalone Monthly Raw Material Tracker
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Independent Quantity & Cost Ledger — Fabrics, Threads & Accessories</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link href="/adminportal/superadmin/raw-materials/suppliers/" className="admin-btn-secondary">
            <Truck className="h-4 w-4 text-indigo-400" /> Suppliers
          </Link>
          <Link href="/adminportal/superadmin/raw-materials/purchase-orders/" className="admin-btn-secondary">
            <Boxes className="h-4 w-4 text-blue-400" /> Purchase Orders
          </Link>
          {hasPermission("materials.create") && (
            <button
              onClick={() => setIsAddingInline(!isAddingInline)}
              className="admin-btn-primary"
            >
              <Plus className="h-4 w-4" /> {isAddingInline ? "Close Excel Entry" : "+ Add Material (Excel Row)"}
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar with Compact Inline Summary Badges */}
      <div className="admin-glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by material name or ID..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            className="admin-input w-full pl-10 pr-4" 
          />
        </div>
        <div className="flex items-center gap-3 text-xs font-mono font-bold flex-wrap">
          <span className="px-3 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-300">
            {totalItems} Material Item(s)
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-300">
            {totalStockQty} Total Qty
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-300">
            {formatCurrency(totalMaterialValuation)} Monthly Expense (P&L)
          </span>
        </div>
      </div>

      {/* Excel Grid Table */}
      <div className="admin-glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-3 min-w-[70px]">SL / ID</th>
                <th className="px-4 py-3 min-w-[200px]">Material Name</th>
                <th className="px-4 py-3 min-w-[140px]">Unit</th>
                <th className="px-4 py-3 min-w-[120px] text-right">Unit Cost (৳)</th>
                <th className="px-4 py-3 min-w-[120px] text-right">Quantity</th>
                <th className="px-4 py-3 min-w-[140px] text-right whitespace-nowrap">Total Expense (৳)</th>
                <th className="px-4 py-3 min-w-[140px] text-right">Row Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {/* ── EXCEL QUICK-ADD ENTRY ROW ── */}
              {/* ── EXCEL QUICK-ADD ENTRY ROW ── */}
              {(isAddingInline || (!isLoading && (!data?.data || data.data.length === 0))) && (
                <tr className="bg-emerald-500/10 border-b-2 border-emerald-500/30">
                  <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground font-bold">
                    #AUTO
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="Material Name *"
                      value={newMat.name}
                      onChange={e => setNewMat({ ...newMat, name: e.target.value, sku: newMat.sku || `MAT-${Date.now().toString().slice(-4)}` })}
                      onKeyDown={e => e.key === "Enter" && handleInlineAddSubmit()}
                      className={inputStyle}
                      autoFocus
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1">
                      <select
                        value={newMat.unit_of_measure}
                        onChange={e => setNewMat({ ...newMat, unit_of_measure: e.target.value })}
                        className={inputStyle}
                      >
                        {UOM_OPTIONS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const customUnit = prompt("Enter new measurement unit (e.g. Meter, Roll, Kg):");
                          if (customUnit && customUnit.trim()) {
                            const val = customUnit.trim().toLowerCase().replace(/\s+/g, "_");
                            UOM_OPTIONS.push({ value: val, label: customUnit.trim() });
                            setNewMat(prev => ({ ...prev, unit_of_measure: val }));
                          }
                        }}
                        className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 border border-indigo-500/30 shrink-0"
                        title="Add New Unit On The Spot"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      placeholder="0.00"
                      value={newMat.standard_cost}
                      onChange={e => setNewMat({ ...newMat, standard_cost: e.target.value })}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="number"
                      placeholder="0"
                      value={newMat.quantity}
                      onChange={e => setNewMat({ ...newMat, quantity: e.target.value })}
                      onKeyDown={e => e.key === "Enter" && handleInlineAddSubmit()}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-amber-600 dark:text-amber-400 font-mono whitespace-nowrap">
                    {formatCurrency((Number(newMat.standard_cost) || 0) * (Number(newMat.quantity) || 0))}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={handleInlineAddSubmit}
                        disabled={createMaterial.isPending}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-md disabled:opacity-50"
                        title="Save Material Row (Enter)"
                      >
                        {createMaterial.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        Save Row
                      </button>
                      <button
                        onClick={() => setIsAddingInline(false)}
                        className="p-1.5 rounded-lg bg-accent text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {addErr && <p className="text-[10px] text-red-400 mt-1 font-bold">{addErr}</p>}
                  </td>
                </tr>
              )}

              {/* ── EXISTING MATERIAL ROWS ── */}
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4 py-4"><div className="h-6 rounded bg-muted/40 animate-pulse" /></td></tr>
                ))
              ) : !data?.data?.length ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-muted-foreground">
                    No raw materials found. Use the green Excel entry row above to add your first material!
                  </td>
                </tr>
              ) : (
                data.data.map((m: Material, idx: number) => {
                  const isEditing = editingId === m.id;
                  const isAdjusting = adjustingId === m.id;

                  if (isEditing) {
                    return (
                      <tr key={m.id} className="bg-indigo-500/10 border-l-4 border-indigo-500">
                        <td className="px-3 py-2.5 font-mono text-foreground font-bold">#{m.id}</td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={editForm.name}
                            onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                            className={inputStyle}
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <select
                            value={editForm.unit_of_measure}
                            onChange={e => setEditForm({ ...editForm, unit_of_measure: e.target.value })}
                            className={inputStyle}
                          >
                            {UOM_OPTIONS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                          </select>
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            value={editForm.standard_cost}
                            onChange={e => setEditForm({ ...editForm, standard_cost: e.target.value })}
                            className={inputStyle}
                          />
                        </td>
                        <td className="px-3 py-2.5 font-bold font-mono text-emerald-600 dark:text-emerald-400 text-right">
                          {editForm.quantity}
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-amber-600 dark:text-amber-400 font-mono whitespace-nowrap">
                          {formatCurrency((Number(editForm.standard_cost) || 0) * (Number(editForm.quantity) || 0))}
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleSaveEdit(m.id)}
                              disabled={updateMaterial.isPending}
                              className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow"
                            >
                              {updateMaterial.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save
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
                    <tr key={m.id} className="hover:bg-accent/20 transition-colors">
                      <td className="px-4 py-3 font-mono text-foreground font-bold">#{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-foreground">
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="truncate max-w-[220px]" title={m.name}>{m.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-accent text-foreground font-mono text-[11px] font-bold">{m.unit_of_measure}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-bold font-mono text-foreground">{formatCurrency(m.standard_cost)}</td>
                      <td className="px-4 py-3 text-right">
                        {isAdjusting ? (
                          <div className="flex items-center justify-end gap-1">
                            <input
                              type="number"
                              placeholder="+/- Qty"
                              value={adjustQty}
                              onChange={e => setAdjustQty(e.target.value)}
                              className="w-16 px-1.5 py-0.5 text-xs bg-background border border-indigo-500 rounded text-foreground outline-none font-bold"
                              autoFocus
                            />
                            <button onClick={() => handleAdjustSubmit(m.id)} className="p-1 rounded bg-indigo-600 text-white font-bold"><Check className="w-3 h-3" /></button>
                            <button onClick={() => setAdjustingId(null)} className="p-1 rounded bg-accent text-muted-foreground"><X className="w-3 h-3" /></button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            {m.is_low_stock && <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                            <span className={`font-bold font-mono ${m.is_low_stock ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                              {m.total_stock ?? 0}
                            </span>
                            {hasPermission("materials.adjust_stock") && (
                              <button
                                onClick={() => { setAdjustingId(m.id); setAdjustQty(""); }}
                                className="p-1 rounded text-muted-foreground hover:text-foreground"
                                title="Quick Quantity Adjustment (+/-)"
                              >
                                <SlidersHorizontal className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-bold font-mono text-foreground whitespace-nowrap">
                        {formatCurrency((m.total_stock || 0) * (m.standard_cost || 0))}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        {hasPermission("materials.edit") && (
                          <button
                            onClick={() => handleStartEdit(m)}
                            className="px-2 py-1 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 text-xs font-bold inline-flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" /> Edit Row
                          </button>
                        )}
                        {hasPermission("materials.delete") && (
                          <button
                            onClick={() => handleDelete(m)}
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors inline-flex items-center"
                            title="Delete Material"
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
    </div>
  );
}
