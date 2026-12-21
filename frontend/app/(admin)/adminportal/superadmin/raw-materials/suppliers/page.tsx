"use client";

import { useState } from "react";
import {
  useSuppliers, useCreateSupplier, useUpdateSupplier, useDeleteSupplier,
} from "@/lib/hooks/usePurchaseOrders";
import type { Supplier } from "@/lib/api/purchaseOrders";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { ChevronLeft, Plus, Search, Truck, X, Loader2, Phone, Mail, Edit2, Trash2, Check } from "lucide-react";
import Link from "next/link";

export default function SuppliersPage() {
  const [search, setSearch] = useState("");
  const { hasPermission } = useAuth();
  const { toast, confirm: confirmAction } = useAdminFeedback();
  const { data, isLoading, refetch } = useSuppliers({ search: search || undefined });
  const createSupplier = useCreateSupplier();
  const updateSupplier = useUpdateSupplier();
  const deleteSupplier = useDeleteSupplier();

  // Excel Inline Add State
  const [isAddingInline, setIsAddingInline] = useState(false);
  const [newSupplier, setNewSupplier] = useState({
    name: "", contact_person: "", phone: "", email: "", address: "", payment_terms: ""
  });
  const [addErr, setAddErr] = useState<string | null>(null);

  // Excel Inline Edit State
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    name: "", contact_person: "", phone: "", email: "", address: "", payment_terms: ""
  });

  const handleInlineAddSubmit = async () => {
    setAddErr(null);
    if (!newSupplier.name.trim()) { setAddErr("Supplier Name is required"); return; }
    try {
      await createSupplier.mutateAsync(newSupplier);
      setNewSupplier({ name: "", contact_person: "", phone: "", email: "", address: "", payment_terms: "" });
      setIsAddingInline(false);
      refetch();
    } catch (e: any) {
      setAddErr(e?.response?.data?.message || e.message || "Failed to add supplier");
    }
  };

  const handleStartEdit = (s: Supplier) => {
    setEditingId(s.id);
    setEditForm({
      name: s.name,
      contact_person: s.contact_person || "",
      phone: s.phone || "",
      email: s.email || "",
      address: s.address || "",
      payment_terms: s.payment_terms || "",
    });
  };

  const handleSaveEdit = async (id: number) => {
    if (!editForm.name.trim()) return;
    try {
      await updateSupplier.mutateAsync({ id, payload: editForm });
      setEditingId(null);
      refetch();
      toast.success("Supplier updated.");
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Failed to update supplier");
    }
  };

  const handleDelete = async (s: Supplier) => {
    const ok = await confirmAction({
      title: "Delete Supplier",
      message: `Delete supplier "${s.name}"?`,
      confirmText: "Delete",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteSupplier.mutateAsync(s.id);
      refetch();
      toast.success(`Supplier "${s.name}" deleted.`);
    } catch (e: any) {
      toast.error(e?.response?.data?.message || "Failed to delete supplier");
    }
  };

  const inputStyle = "w-full rounded-lg border border-border/80 bg-background/80 px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* Header */}
      <div className="admin-glass-header flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/adminportal/superadmin/raw-materials/" className="rounded-xl p-2 bg-accent/30 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <Truck className="h-6 w-6 text-teal-400" /> Supplier Directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Fast Excel-Style Inline Vendor Entry System</p>
          </div>
        </div>

        {(hasPermission("products.manage") || hasPermission("finance.expenses.manage")) && (
          <button
            onClick={() => setIsAddingInline(!isAddingInline)}
            className="admin-btn-primary"
          >
            <Plus className="h-4 w-4" /> {isAddingInline ? "Close Excel Entry" : "+ Quick Add Supplier (Excel Row)"}
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="admin-glass-card p-4 flex items-center justify-between gap-4">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search suppliers by name, person, or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="admin-input w-full pl-10 pr-4"
          />
        </div>
        <span className="text-xs text-muted-foreground font-semibold">
          {data?.data?.length || 0} supplier(s)
        </span>
      </div>

      {/* Excel Grid Table */}
      <div className="admin-glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-3 min-w-[180px]">Supplier Name</th>
                <th className="px-4 py-3 min-w-[140px]">Contact Person</th>
                <th className="px-4 py-3 min-w-[140px]">Phone & Email</th>
                <th className="px-4 py-3 min-w-[130px]">Payment Terms</th>
                <th className="px-4 py-3 min-w-[160px]">Address</th>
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
                      placeholder="Supplier Name *"
                      value={newSupplier.name}
                      onChange={e => setNewSupplier({ ...newSupplier, name: e.target.value })}
                      onKeyDown={e => e.key === "Enter" && handleInlineAddSubmit()}
                      className={inputStyle}
                      autoFocus
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="Contact Person"
                      value={newSupplier.contact_person}
                      onChange={e => setNewSupplier({ ...newSupplier, contact_person: e.target.value })}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="space-y-1">
                      <input
                        type="text"
                        placeholder="Phone Number"
                        value={newSupplier.phone}
                        onChange={e => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                        className={inputStyle}
                      />
                      <input
                        type="email"
                        placeholder="Email Address"
                        value={newSupplier.email}
                        onChange={e => setNewSupplier({ ...newSupplier, email: e.target.value })}
                        className={inputStyle}
                      />
                    </div>
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="e.g. Net 30"
                      value={newSupplier.payment_terms}
                      onChange={e => setNewSupplier({ ...newSupplier, payment_terms: e.target.value })}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="Full Address"
                      value={newSupplier.address}
                      onChange={e => setNewSupplier({ ...newSupplier, address: e.target.value })}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={handleInlineAddSubmit}
                        disabled={createSupplier.isPending}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-md disabled:opacity-50"
                        title="Save Supplier Row (Enter)"
                      >
                        {createSupplier.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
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

              {/* ── EXISTING SUPPLIER ROWS ── */}
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <tr key={i}><td colSpan={6} className="px-4 py-4"><div className="h-6 rounded bg-muted/40 animate-pulse" /></td></tr>
                ))
              ) : !data?.data?.length ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-muted-foreground">
                    No suppliers found. Use the green Excel entry row above to add your first supplier!
                  </td>
                </tr>
              ) : (
                data.data.map((s: Supplier) => {
                  const isEditing = editingId === s.id;

                  if (isEditing) {
                    return (
                      <tr key={s.id} className="bg-indigo-500/10 border-l-4 border-indigo-500">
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
                            value={editForm.contact_person}
                            onChange={e => setEditForm({ ...editForm, contact_person: e.target.value })}
                            className={inputStyle}
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="space-y-1">
                            <input
                              type="text"
                              value={editForm.phone}
                              onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                              placeholder="Phone"
                              className={inputStyle}
                            />
                            <input
                              type="email"
                              value={editForm.email}
                              onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                              placeholder="Email"
                              className={inputStyle}
                            />
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={editForm.payment_terms}
                            onChange={e => setEditForm({ ...editForm, payment_terms: e.target.value })}
                            className={inputStyle}
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={editForm.address}
                            onChange={e => setEditForm({ ...editForm, address: e.target.value })}
                            className={inputStyle}
                          />
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleSaveEdit(s.id)}
                              disabled={updateSupplier.isPending}
                              className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow"
                            >
                              {updateSupplier.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save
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
                    <tr key={s.id} className="hover:bg-accent/20 transition-colors">
                      <td className="px-4 py-3 font-bold text-foreground">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 font-bold text-xs shrink-0">
                            <Truck className="w-3.5 h-3.5" />
                          </div>
                          <span>{s.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{s.contact_person || "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {s.phone && <div className="flex items-center gap-1"><Phone className="w-3 h-3 text-teal-400" /> {s.phone}</div>}
                        {s.email && <div className="flex items-center gap-1 text-[11px] text-muted-foreground/70"><Mail className="w-3 h-3" /> {s.email}</div>}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground font-mono">{s.payment_terms || "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">{s.address || "—"}</td>
                      <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                        {(hasPermission("products.manage") || hasPermission("finance.expenses.manage")) && (
                          <button
                            onClick={() => handleStartEdit(s)}
                            className="px-2 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 text-xs font-bold inline-flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" /> Edit Row
                          </button>
                        )}
                        {(hasPermission("products.manage") || hasPermission("finance.expenses.manage")) && (
                          <button
                            onClick={() => handleDelete(s)}
                            className="p-1 rounded text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors inline-flex items-center"
                            title="Delete Supplier"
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
