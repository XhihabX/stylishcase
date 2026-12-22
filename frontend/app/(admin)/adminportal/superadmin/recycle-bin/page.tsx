"use client";

import { useState } from "react";
import { useRecycleBin, useRestoreItem, useForceDeleteItem } from "@/lib/hooks/useRecycleBin";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { format } from "date-fns";
import { ArchiveRestore, Trash2, ShieldAlert, Loader2, RefreshCcw } from "lucide-react";

const TYPES = [
  { value: "", label: "All Types" },
  { value: "product", label: "Products" },
  { value: "product_category", label: "Product Categories" },
  { value: "order", label: "Orders" },
  { value: "expense", label: "Expenses" },
  { value: "supplier", label: "Suppliers" },
];

export default function RecycleBinPage() {
  const [selectedType, setSelectedType] = useState("");
  const { data: items, isLoading, refetch } = useRecycleBin(selectedType);
  const restoreItem = useRestoreItem();
  const forceDeleteItem = useForceDeleteItem();
  const { hasPermission } = useAuth();
  const { toast, confirm: confirmAction } = useAdminFeedback();

  const handleRestore = async (type: string, id: number) => {
    const ok = await confirmAction({
      title: "Restore Item",
      message: "Restore this item from the Recycle Bin?",
      confirmText: "Restore",
    });
    if (ok) {
      try {
        await restoreItem.mutateAsync({ type, id });
        toast.success("Item restored.");
      } catch (err: any) {
        toast.error(err.response?.data?.message || "Failed to restore");
      }
    }
  };

  const handleForceDelete = async (type: string, id: number) => {
    const ok = await confirmAction({
      title: "Permanently Delete Item",
      message: "PERMANENTLY delete this item? This cannot be undone.",
      confirmText: "Delete Permanently",
      destructive: true,
    });
    if (ok) {
      try {
        await forceDeleteItem.mutateAsync({ type, id });
        toast.success("Item permanently deleted.");
      } catch (err: any) {
        toast.error(err.response?.data?.message || "Failed to delete");
      }
    }
  };

  if (!hasPermission("products.manage")) {
    return (
      <div className="p-12 text-center text-muted-foreground">
        <ShieldAlert className="h-10 w-10 mx-auto mb-3 text-rose-400" />
        <p className="text-sm font-bold text-foreground">Access Restricted</p>
        <p className="text-xs mt-1">You need product management permission to access the Recycle Bin.</p>
      </div>
    );
  }


  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground flex items-center gap-2">
            <Trash2 className="h-6 w-6 text-rose-500" />
            Recycle Bin
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Items here are soft-deleted and will be permanently purged after 30 days automatically.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-xl border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
          >
            {TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <button onClick={() => refetch()} className="p-2 rounded-xl bg-accent text-muted-foreground hover:text-foreground hover:bg-accent/80 transition-colors">
            <RefreshCcw className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="bg-card border border-border/80 rounded-2xl shadow-sm overflow-hidden">
        {/* Mobile Recycle Bin Cards */}
        <div className="md:hidden divide-y divide-border/60">
          {isLoading ? (
            <div className="p-8 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></div>
          ) : !items || items.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground">
              <ShieldAlert className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
              <p className="font-medium text-sm">Recycle Bin is empty.</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={`m-${item.type}-${item.id}`} className="p-3.5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                      {item.type.replace("_", " ")}
                    </span>
                    <p className="text-sm font-bold text-foreground mt-1 truncate">{item.name}</p>
                    <p className="text-[11px] text-muted-foreground">{format(new Date(item.deleted_at), "PPp")}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRestore(item.type, item.id)}
                    disabled={restoreItem.isPending}
                    className="h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArchiveRestore className="h-3.5 w-3.5" /> Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => handleForceDelete(item.type, item.id)}
                    disabled={forceDeleteItem.isPending}
                    className="h-10 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Purge
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-accent/40 border-b border-border text-muted-foreground font-medium">
                <th className="px-5 py-4">Resource Type</th>
                <th className="px-5 py-4">Item Details (Name / ID)</th>
                <th className="px-5 py-4">Deleted Date</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center">
                    <Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" />
                  </td>
                </tr>
              ) : !items || items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-12 text-center text-muted-foreground">
                    <ShieldAlert className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="font-medium text-lg">Recycle Bin is empty.</p>
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={`${item.type}-${item.id}`} className="hover:bg-accent/30 transition-colors">
                    <td className="px-5 py-4 font-mono text-xs text-muted-foreground uppercase tracking-wider">
                      {item.type.replace('_', ' ')}
                    </td>
                    <td className="px-5 py-4 font-medium text-foreground">
                      {item.name}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground text-xs">
                      {format(new Date(item.deleted_at), "PPpp")}
                    </td>
                    <td className="px-5 py-4 text-right space-x-2">
                      <button
                        onClick={() => handleRestore(item.type, item.id)}
                        disabled={restoreItem.isPending}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                      >
                        <ArchiveRestore className="h-3.5 w-3.5" /> Restore
                      </button>
                      <button
                        onClick={() => handleForceDelete(item.type, item.id)}
                        disabled={forceDeleteItem.isPending}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Purge
                      </button>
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
