"use client";

import { useState, useRef } from "react";
import {
  useProductCategories,
  useCreateProductCategory,
  useUpdateProductCategory,
  useDeleteProductCategory,
} from "@/lib/hooks/useProducts";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import type { ProductCategory } from "@/lib/api/products";
import { getImageUrl } from "@/lib/utils";
import {
  CategoryMedallionIcon,
  PASTEL_MEDALLION_CLASSES,
  resolveCategoryMedallionImage,
  sortSubcategoriesLatestFirst,
} from "@/components/storefront/CategoryMedallionIcon";
import {
  ChevronLeft,
  Plus,
  Edit2,
  Trash2,
  X,
  Loader2,
  FolderPlus,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import Link from "next/link";

function CategoryDialog({
  category,
  initialParentId,
  onClose,
}: {
  category?: ProductCategory;
  initialParentId?: number | null;
  onClose: () => void;
}) {
  const { data: categories } = useProductCategories();
  const create = useCreateProductCategory();
  const update = useUpdateProductCategory(category?.id ?? 0);
  const { toast } = useAdminFeedback();

  const [name, setName] = useState(category?.name || "");
  const [categoryType, setCategoryType] = useState<"main" | "sub">(
    category?.parent_id || initialParentId ? "sub" : "main"
  );
  const [parentId, setParentId] = useState<string>(
    category?.parent_id?.toString() || initialParentId?.toString() || ""
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    category?.image_url ? getImageUrl(category.image_url) : null
  );
  const [removeImage, setRemoveImage] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isPending = create.isPending || update.isPending;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setErr("Image must be 4MB or smaller.");
      return;
    }
    setErr(null);
    setImageFile(file);
    setRemoveImage(false);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setRemoveImage(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!name.trim()) return;

    if (categoryType === "sub" && !parentId) {
      setErr("Please select a Main Parent Category for this subcategory.");
      return;
    }

    try {
      const selectedParentId = categoryType === "sub" && parentId ? Number(parentId) : null;
      const fd = new FormData();
      fd.append("name", name.trim());
      if (selectedParentId !== null) {
        fd.append("parent_id", String(selectedParentId));
      }
      if (imageFile) {
        fd.append("image", imageFile);
      } else if (removeImage) {
        fd.append("remove_image", "1");
      }

      if (category) {
        await update.mutateAsync(fd);
        toast.success(`Category "${name.trim()}" updated.`);
      } else {
        await create.mutateAsync(fd);
        toast.success(`Category "${name.trim()}" created.`);
      }
      onClose();
    } catch (e: any) {
      setErr(e.response?.data?.message || "Operation failed.");
    }
  };

  const topLevelOptions = categories?.filter((c) => !c.parent_id && c.id !== category?.id) || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md max-h-[90vh] flex flex-col bg-card border border-border text-foreground shadow-2xl rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-border bg-muted/40 shrink-0">
          <div className="flex items-center gap-2.5">
            <FolderPlus className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-foreground">
              {category
                ? "Edit Category"
                : initialParentId
                  ? "Add Subcategory"
                  : "Add New Category"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {err && (
            <div className="rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-xs text-red-500 font-medium">
              {err}
            </div>
          )}

          {/* 1. Category Type Selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Category Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => {
                  setCategoryType("main");
                  setParentId("");
                }}
                className={`flex flex-col text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  categoryType === "main"
                    ? "bg-primary/15 border-primary ring-2 ring-primary/25 text-foreground"
                    : "bg-muted/30 border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="font-bold text-xs text-primary">🏷️ Main Category</span>
                  {categoryType === "main" && <CheckCircle2 className="h-4 w-4 text-primary" />}
                </div>
                <span className="text-[11px] text-muted-foreground leading-tight">
                  Top-level section (e.g. iPhone Case, Samsung Case)
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCategoryType("sub")}
                className={`flex flex-col text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  categoryType === "sub"
                    ? "bg-violet-500/15 border-violet-500 ring-2 ring-violet-500/25 text-foreground"
                    : "bg-muted/30 border-border text-muted-foreground hover:border-violet-500/40"
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="font-bold text-xs text-violet-500">📂 Subcategory</span>
                  {categoryType === "sub" && <CheckCircle2 className="h-4 w-4 text-violet-500" />}
                </div>
                <span className="text-[11px] text-muted-foreground leading-tight">
                  Model under Main Category (e.g. iPhone 17, iPhone 16)
                </span>
              </button>
            </div>
          </div>

          {/* 2. Category Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Category Name <span className="text-red-500">*</span>
            </label>
            <input
              autoFocus
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              placeholder={
                categoryType === "main"
                  ? "e.g. iPhone Case, Samsung Case, Charger"
                  : "e.g. iPhone 17, iPhone 16, iPhone 15, S25 Ultra"
              }
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {/* 3. Parent Category Selection */}
          {categoryType === "sub" && (
            <div className="space-y-1.5 animate-fade-in">
              <label className="text-xs font-semibold text-foreground">
                Select Main Parent Category <span className="text-red-500">*</span>
              </label>
              <select
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                required
              >
                <option value="">-- Choose a Main Parent Category --</option>
                {topLevelOptions.map((c) => (
                  <option key={c.id} value={c.id}>
                    🏷️ {c.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-muted-foreground mt-1">
                Appears as a circular medallion under this parent&apos;s banner once at least 1 active product is assigned. Latest models automatically appear first.
              </p>
            </div>
          )}

          {/* 4. Medallion Icon / Custom Image Upload */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5 text-primary" />
              Category Icon / Photo (Optional)
            </label>
            <div className="flex items-center gap-4 p-3.5 rounded-2xl border border-border bg-muted/20">
              <div
                className={`w-16 h-16 rounded-full shrink-0 overflow-hidden flex items-center justify-center border border-border shadow-sm ${PASTEL_MEDALLION_CLASSES[0]}`}
              >
                {imagePreview ? (
                  <img src={imagePreview} alt={name || "Preview"} className="w-full h-full object-cover" />
                ) : (
                  <CategoryMedallionIcon name={name || "iPhone"} className="w-10 h-10" />
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-2">
                <p className="text-[11px] text-muted-foreground leading-snug">
                  {imagePreview
                    ? "Custom photo active. You can replace or revert to the auto phone-model icon."
                    : "Auto phone-model icon preview (e.g. iPhone 17, 16, 15, S25). Upload a custom 1:1 photo if preferred."}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/avif"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 text-primary hover:bg-primary/25 border border-primary/25 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {imagePreview ? "Change Image" : "Upload Image"}
                  </button>
                  {imagePreview && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Use Auto Icon
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-border bg-muted hover:bg-accent px-4 py-2.5 text-xs font-semibold text-foreground transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-600 hover:to-violet-700 transition-all disabled:opacity-60 cursor-pointer"
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : category ? (
                "Save Changes"
              ) : (
                "Create Category"
              )}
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
  const [prefillParentId, setPrefillParentId] = useState<number | null>(null);

  const topLevel = categories?.filter((c) => !c.parent_id) || [];
  const orphanSubcategories =
    categories?.filter((c) => c.parent_id && !topLevel.some((t) => t.id === c.parent_id)) || [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 flex-wrap">
        <Link
          href="/adminportal/superadmin/products/"
          className="rounded-xl p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1 min-w-[200px]">
          <h1 className="text-xl font-bold text-foreground">Product Categories &amp; Subcategories</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage Main Categories &amp; Model Subcategories (e.g. iPhone Case → iPhone 17, 16, 15...). Subcategories with active products appear automatically under the category banner, latest models first.
          </p>
        </div>
        {hasPermission("products.manage") && (
          <button
            type="button"
            onClick={() => {
              setPrefillParentId(null);
              setShowCreate(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 hover:from-indigo-600 hover:to-violet-700 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Category
          </button>
        )}
      </div>

      <div className="bg-card border border-border shadow-sm rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : !categories?.length ? (
          <div className="p-12 text-center text-sm text-muted-foreground">
            No categories created yet. Click &quot;Add Category&quot; above to create one.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {topLevel.map((cat, idx) => {
              const sortedChildren = sortSubcategoriesLatestFirst(cat.children || []);
              const catImg = cat.image_url ? getImageUrl(cat.image_url) : null;

              return (
                <div key={cat.id} className="divide-y divide-border/50">
                  {/* Main Parent Category */}
                  <div className="flex items-center justify-between gap-3 px-5 py-4 bg-muted/35 hover:bg-muted/55 transition-colors flex-wrap">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-11 h-11 rounded-full shrink-0 overflow-hidden flex items-center justify-center border border-border shadow-xs ${
                          PASTEL_MEDALLION_CLASSES[idx % PASTEL_MEDALLION_CLASSES.length]
                        }`}
                      >
                        {catImg ? (
                          <img src={catImg} alt={cat.name} className="w-full h-full object-cover" />
                        ) : (
                          <CategoryMedallionIcon name={cat.name} className="w-7 h-7" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-foreground text-base">{cat.name}</span>
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
                            Main Category
                          </span>
                          <span className="text-xs text-muted-foreground font-medium">
                            ({sortedChildren.length} {sortedChildren.length === 1 ? "subcategory" : "subcategories"})
                          </span>
                        </div>
                      </div>
                    </div>

                    {hasPermission("products.manage") && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPrefillParentId(cat.id);
                            setShowCreate(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 text-violet-600 dark:text-violet-300 border border-violet-500/25 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Subcategory
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing(cat)}
                          title="Edit Category"
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-accent transition-colors cursor-pointer"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await confirmAction({
                              title: "Delete Category",
                              message: `Delete category "${cat.name}"?`,
                              confirmText: "Delete",
                              destructive: true,
                            });
                            if (ok) {
                              deleteCategory.mutate(cat.id, {
                                onSuccess: () => toast.success(`Category "${cat.name}" deleted.`),
                                onError: (e: any) =>
                                  toast.error(e?.response?.data?.message || "Cannot delete category."),
                              });
                            }
                          }}
                          title="Delete Category"
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Subcategories (Sorted Latest Model First) */}
                  {sortedChildren.map((child, cIdx) => {
                    const childImg = resolveCategoryMedallionImage(child.name, {
                      imageUrl: child.image_url ? getImageUrl(child.image_url) : null,
                    });
                    const prodCount = Number(child.active_products_count ?? 0);

                    return (
                      <div
                        key={child.id}
                        className="flex items-center justify-between gap-2.5 px-3.5 sm:px-5 py-3 pl-5 sm:pl-12 bg-card hover:bg-muted/25 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-muted-foreground font-mono text-xs shrink-0">└──</span>
                          <div
                            className={`w-9 h-9 rounded-full shrink-0 overflow-hidden flex items-center justify-center border border-border ${
                              PASTEL_MEDALLION_CLASSES[(cIdx + 1) % PASTEL_MEDALLION_CLASSES.length]
                            }`}
                          >
                            {childImg ? (
                              <img src={childImg} alt={child.name} className="w-full h-full object-cover" />
                            ) : (
                              <CategoryMedallionIcon name={child.name} className="w-6 h-6" />
                            )}
                          </div>
                          <div className="min-w-0 flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-foreground">{child.name}</span>
                            {prodCount > 0 ? (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                                {prodCount} {prodCount === 1 ? "product" : "products"} · Visible
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                                0 products · Hidden until product added
                              </span>
                            )}
                          </div>
                        </div>

                        {hasPermission("products.manage") && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditing(child)}
                              title="Edit Subcategory"
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-accent transition-colors cursor-pointer"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                const ok = await confirmAction({
                                  title: "Delete Subcategory",
                                  message: `Delete subcategory "${child.name}"?`,
                                  confirmText: "Delete",
                                  destructive: true,
                                });
                                if (ok) {
                                  deleteCategory.mutate(child.id, {
                                    onSuccess: () => toast.success(`Subcategory "${child.name}" deleted.`),
                                    onError: (e: any) =>
                                      toast.error(e?.response?.data?.message || "Cannot delete subcategory."),
                                  });
                                }
                              }}
                              title="Delete Subcategory"
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {orphanSubcategories.length > 0 && (
              <div className="divide-y divide-border/50">
                <div className="px-5 py-2.5 bg-amber-500/10 text-xs font-bold text-amber-600 dark:text-amber-400">
                  Other Subcategories
                </div>
                {orphanSubcategories.map((child) => (
                  <div
                    key={child.id}
                    className="flex items-center justify-between px-5 py-3 bg-card hover:bg-muted/25 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-medium text-foreground">📂 {child.name}</span>
                    </div>
                    {hasPermission("products.manage") && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditing(child)}
                          className="p-1.5 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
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
                          className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors cursor-pointer"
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
        )}
      </div>

      {(showCreate || editing) && (
        <CategoryDialog
          category={editing || undefined}
          initialParentId={editing ? null : prefillParentId}
          onClose={() => {
            setShowCreate(false);
            setEditing(null);
            setPrefillParentId(null);
          }}
        />
      )}
    </div>
  );
}
