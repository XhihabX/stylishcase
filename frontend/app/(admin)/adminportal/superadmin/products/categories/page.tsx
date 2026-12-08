"use client";

import { useState } from "react";
import { useProductCategories, useCreateProductCategory, useUpdateProductCategory, useDeleteProductCategory } from "@/lib/hooks/useProducts";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import type { ProductCategory } from "@/lib/api/products";
import { ChevronLeft, Plus, Edit2, Trash2, X, Loader2, FolderPlus, Layers, CheckCircle2 } from "lucide-react";
import Link from "next/link";

function CategoryDialog({ category, onClose }: { category?: ProductCategory, onClose: () => void }) {
  const { data: categories } = useProductCategories();
  const create = useCreateProductCategory();
  const update = useUpdateProductCategory(category?.id ?? 0);
  
  const [name, setName] = useState(category?.name || "");
  // Type: 'main' (no parent) vs 'sub' (has parent)
  const [categoryType, setCategoryType] = useState<'main' | 'sub'>(category?.parent_id ? 'sub' : 'main');
  const [parentId, setParentId] = useState<string>(category?.parent_id?.toString() || "");
  const [err, setErr] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!name.trim()) return;

    if (categoryType === 'sub' && !parentId) {
      setErr("Please select a Main Parent Category for this subcategory.");
      return;
    }

    try {
      const selectedParentId = categoryType === 'sub' && parentId ? Number(parentId) : null;
      const payload = { name, parent_id: selectedParentId };
      
      if (category) {
        await update.mutateAsync(payload);
      } else {
        await create.mutateAsync(payload);
      }
      onClose();
    } catch (e: any) {
      setErr(e.response?.data?.message || "Operation failed.");
    }
  };

  const topLevelOptions = categories?.filter(c => !c.parent_id && c.id !== category?.id) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-white/10 shadow-2xl rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <FolderPlus className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">
              {category ? "Edit Category" : "Add New Category"}
            </h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {err && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-xs text-red-400 font-medium">
              {err}
            </div>
          )}

          {/* 1. Category Type Selection (Radio Cards) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Category Type <span className="text-red-400">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => { setCategoryType('main'); setParentId(''); }}
                className={`flex flex-col text-left p-3.5 rounded-xl border transition-all ${
                  categoryType === 'main'
                    ? 'bg-indigo-600/20 border-indigo-500 ring-2 ring-indigo-500/30 text-white'
                    : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="font-bold text-xs text-indigo-300">🏷️ Main Category</span>
                  {categoryType === 'main' && <CheckCircle2 className="h-4 w-4 text-indigo-400" />}
                </div>
                <span className="text-[11px] text-slate-400 leading-tight">
                  Top-level section on homepage (e.g. iPhone Case, Samsung Case)
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCategoryType('sub')}
                className={`flex flex-col text-left p-3.5 rounded-xl border transition-all ${
                  categoryType === 'sub'
                    ? 'bg-violet-600/20 border-violet-500 ring-2 ring-violet-500/30 text-white'
                    : 'bg-slate-800/50 border-white/10 text-slate-400 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="font-bold text-xs text-violet-300">📂 Subcategory</span>
                  {categoryType === 'sub' && <CheckCircle2 className="h-4 w-4 text-violet-400" />}
                </div>
                <span className="text-[11px] text-slate-400 leading-tight">
                  Nested under a Main Category (e.g. Leather Case, Clear Case)
                </span>
              </button>
            </div>
          </div>

          {/* 2. Category Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Category Name <span className="text-red-400">*</span>
            </label>
            <input 
              autoFocus
              className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20" 
              placeholder={categoryType === 'main' ? "e.g. iPhone Case, Samsung Case, Charger" : "e.g. Leather Case, Clear MagSafe Case"}
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
            />
          </div>

          {/* 3. Parent Category Selection (Only if Subcategory) */}
          {categoryType === 'sub' && (
            <div className="space-y-1.5 animate-fade-in">
              <label className="text-xs font-semibold text-slate-300">
                Select Main Parent Category <span className="text-red-400">*</span>
              </label>
              <select 
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20" 
                value={parentId} 
                onChange={e => setParentId(e.target.value)}
                required
              >
                <option value="">-- Choose a Main Parent Category --</option>
                {topLevelOptions.map(c => (
                  <option key={c.id} value={c.id}>🏷️ {c.name}</option>
                ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                This subcategory will appear under the selected Main Category.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-3">
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={isPending} 
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-600 hover:to-violet-700 transition-all disabled:opacity-60"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : (category ? "Save Changes" : "Create Category")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ProductCategoriesPage() {
  const { data: categories, isLoading } = useProductCategories();
  const deleteCategory = useDeleteProductCategory();
  const { hasPermission } = useAuth();
  const { toast, confirm: confirmAction } = useAdminFeedback();
  
  const [editing, setEditing] = useState<ProductCategory | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const topLevel = categories?.filter(c => !c.parent_id) || [];
  const orphanSubcategories = categories?.filter(c => c.parent_id && !topLevel.some(t => t.id === c.parent_id)) || [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/adminportal/superadmin/products/" className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition-colors">
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-white">Product Categories</h1>
          <p className="text-xs text-slate-400 mt-0.5">Manage Main Parent Categories (Homepage Sections) & Subcategories</p>
        </div>
        {hasPermission("products.manage") && (
          <button 
            onClick={() => setShowCreate(true)} 
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-600 hover:to-violet-700 transition-all"
          >
            <Plus className="h-4 w-4" /> Add Category
          </button>
        )}
      </div>

      <div className="bg-slate-900 border border-white/10 shadow-2xl rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-indigo-400" /></div>
        ) : !categories?.length ? (
          <div className="p-12 text-center text-sm text-slate-400">No categories created yet. Click "Add Category" above to create one.</div>
        ) : (
          <div className="divide-y divide-white/10">
            {topLevel.map(cat => (
              <div key={cat.id} className="divide-y divide-white/5">
                {/* Main Parent Category */}
                <div className="flex items-center justify-between px-5 py-4 bg-slate-800/40 hover:bg-slate-800/70 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-white text-base">🏷️ {cat.name}</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Main Parent Category
                    </span>
                    <span className="text-xs text-slate-400 font-medium">({cat.children?.length || 0} subcategories)</span>
                  </div>
                  {hasPermission("products.manage") && (
                    <div className="flex items-center gap-2">
                      <button onClick={() => setEditing(cat)} title="Edit Category" className="p-1.5 text-slate-400 hover:text-indigo-300 transition-colors"><Edit2 className="h-4 w-4" /></button>
                      <button
                        onClick={async () => {
                          const ok = await confirmAction({
                            title: "Delete Category",
                            message: `Delete category "${cat.name}"?`,
                            confirmText: "Delete",
                            destructive: true,
                          });
                          if (ok) {
                            deleteCategory.mutate(cat.id);
                            toast.success(`Category "${cat.name}" deleted.`);
                          }
                        }}
                        title="Delete Category"
                        className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Subcategories */}
                {cat.children?.map(child => (
                  <div key={child.id} className="flex items-center justify-between px-5 py-3 pl-12 bg-slate-900/50 hover:bg-slate-800/30 transition-colors">
                    <div className="flex items-center gap-2.5">
                      <span className="text-slate-500 font-mono text-xs">└──</span>
                      <span className="text-sm font-medium text-slate-200">📂 {child.name}</span>
                      <span className="text-[9px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10">
                        Subcategory
                      </span>
                    </div>
                    {hasPermission("products.manage") && (
                      <div className="flex items-center gap-2">
                        <button onClick={() => setEditing(child)} title="Edit Subcategory" className="p-1.5 text-slate-400 hover:text-indigo-300 transition-colors"><Edit2 className="h-3.5 w-3.5" /></button>
                                              <button
                        onClick={async () => {
                          const ok = await confirmAction({
                            title: "Delete Subcategory",
                            message: `Delete subcategory "${child.name}"?`,
                            confirmText: "Delete",
                            destructive: true,
                          });
                          if (ok) {
                            deleteCategory.mutate(child.id);
                            toast.success(`Subcategory "${child.name}" deleted.`);
                          }
                        }}
                        title="Delete Subcategory"
                        className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}

            {/* Standalone Subcategories if any */}
            {orphanSubcategories.map(child => (
              <div key={child.id} className="flex items-center justify-between px-5 py-3 bg-slate-900/50 hover:bg-slate-800/30 transition-colors">
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-medium text-slate-200">📂 {child.name}</span>
                  <span className="text-[9px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-white/5 text-slate-400 border border-white/10">
                    Subcategory
                  </span>
                </div>
                {hasPermission("products.manage") && (
                  <div className="flex items-center gap-2">
                    <button onClick={() => setEditing(child)} title="Edit Subcategory" className="p-1.5 text-slate-400 hover:text-indigo-300 transition-colors"><Edit2 className="h-3.5 w-3.5" /></button>
                                          <button
                        onClick={async () => {
                          const ok = await confirmAction({
                            title: "Delete Subcategory",
                            message: `Delete subcategory "${child.name}"?`,
                            confirmText: "Delete",
                            destructive: true,
                          });
                          if (ok) {
                            deleteCategory.mutate(child.id);
                            toast.success(`Subcategory "${child.name}" deleted.`);
                          }
                        }}
                        title="Delete Subcategory"
                        className="p-1.5 text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreate && <CategoryDialog onClose={() => setShowCreate(false)} />}
      {editing && <CategoryDialog category={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
