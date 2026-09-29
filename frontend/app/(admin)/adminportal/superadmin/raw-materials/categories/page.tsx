"use client";

import { useState } from "react";
import {
  useMaterialCategories,
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from "@/lib/hooks/useMaterials";
import { useAuth } from "@/lib/hooks/useAuth";
import type { MaterialCategory } from "@/lib/api/materials";
import Link from "next/link";
import { ChevronLeft, Plus, Edit2, Trash2, Tags, X, Loader2, FolderTree } from "lucide-react";

function CategoryDialog({
  category,
  categories,
  onClose,
}: {
  category?: MaterialCategory | null;
  categories?: MaterialCategory[];
  onClose: () => void;
}) {
  const [name, setName] = useState(category?.name ?? "");
  const [parentId, setParentId] = useState<string>(category?.parent_id ? String(category.parent_id) : "");
  const [err, setErr] = useState<string | null>(null);

  const createCat = useCreateCategory();
  const updateCat = useUpdateCategory();

  const isEditing = !!category;
  const isPending = createCat.isPending || updateCat.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!name.trim()) {
      setErr("Category name is required.");
      return;
    }

    try {
      if (isEditing && category) {
        await updateCat.mutateAsync({
          id: category.id,
          payload: { name: name.trim(), parent_id: parentId ? Number(parentId) : null },
        });
      } else {
        await createCat.mutateAsync({
          name: name.trim(),
          parent_id: parentId ? Number(parentId) : null,
        });
      }
      onClose();
    } catch (e: any) {
      setErr(e.response?.data?.message || "Failed to save category.");
    }
  };

  const potentialParents = categories?.filter((c) => !isEditing || c.id !== category?.id) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">
            {isEditing ? "Edit Material Category" : "Add Material Category"}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {err && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
              {err}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Category Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cotton Fabrics, Yarns, Buttons"
              className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Parent Category (Optional)</label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="">None (Top Level Category)</option>
              {potentialParents.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all disabled:opacity-50"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : isEditing ? "Save Changes" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function MaterialCategoriesPage() {
  const { data: categories, isLoading } = useMaterialCategories();
  const deleteCat = useDeleteCategory();
  const { hasPermission } = useAuth();

  const [activeDialog, setActiveDialog] = useState<{ open: boolean; target: MaterialCategory | null }>({
    open: false,
    target: null,
  });

  const handleDelete = async (cat: MaterialCategory) => {
    if (!confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await deleteCat.mutateAsync(cat.id);
    } catch (e: any) {
      alert(e.response?.data?.message || "Failed to delete category.");
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/adminportal/superadmin/raw-materials/" className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-foreground">Material Categories</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Organize fabrics, threads, trims, and packaging material</p>
          </div>
        </div>
        {hasPermission("materials.create") && (
          <button
            onClick={() => setActiveDialog({ open: true, target: null })}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2 text-sm font-semibold text-white hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/20"
          >
            <Plus className="h-4 w-4" /> New Category
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-accent/20">
              <th className="px-5 py-3.5 font-medium text-muted-foreground">Category Name</th>
              <th className="px-5 py-3.5 font-medium text-muted-foreground">Parent Category</th>
              <th className="px-5 py-3.5 font-medium text-muted-foreground text-center">Children Count</th>
              <th className="px-5 py-3.5 font-medium text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="p-8 text-center">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto text-primary" />
                </td>
              </tr>
            ) : !categories?.length ? (
              <tr>
                <td colSpan={4} className="p-12 text-center text-muted-foreground">
                  <FolderTree className="h-10 w-10 text-primary/30 mx-auto mb-3" />
                  No material categories found. Create your first category!
                </td>
              </tr>
            ) : (
              categories.map((c) => (
                <tr key={c.id} className="hover:bg-accent/30 transition-colors">
                  <td className="px-5 py-4 font-medium text-foreground flex items-center gap-2">
                    <Tags className="h-4 w-4 text-indigo-400 shrink-0" />
                    <span>{c.name}</span>
                  </td>
                  <td className="px-5 py-4 text-muted-foreground">
                    {c.parent ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium">
                        📁 {c.parent.name}
                      </span>
                    ) : (
                      "— Top Level —"
                    )}
                  </td>
                  <td className="px-5 py-4 text-center font-mono text-xs font-bold text-foreground">
                    {c.children_count || 0}
                  </td>
                  <td className="px-5 py-4 text-right space-x-3">
                    {hasPermission("materials.edit") && (
                      <button
                        onClick={() => setActiveDialog({ open: true, target: c })}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:underline"
                      >
                        <Edit2 className="h-3 w-3" /> Edit
                      </button>
                    )}
                    {hasPermission("materials.delete") && (
                      <button
                        onClick={() => handleDelete(c)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-500 hover:underline"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {activeDialog.open && (
        <CategoryDialog
          category={activeDialog.target}
          categories={categories}
          onClose={() => setActiveDialog({ open: false, target: null })}
        />
      )}
    </div>
  );
}
