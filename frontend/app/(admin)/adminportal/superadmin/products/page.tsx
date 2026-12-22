"use client";

import { useState } from "react";
import {
  useProducts,
  useProductCategories,
  useUpdateProduct,
  useDeleteProduct,
  useImportProducts,
  useBulkUpdateProductStatus,
  useDuplicateProduct,
} from "@/lib/hooks/useProducts";
import { productsApi } from "@/lib/api/products";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import type { Product } from "@/lib/api/products";
import { formatCurrency, getImageUrl } from "@/lib/utils";
import Link from "next/link";
import {
  Plus, Search, Tags, Layers, ExternalLink, Loader2, X,
  Package, Archive, Trash2, Download, Upload, Filter,
  RotateCcw, Image as ImageIcon, ChevronLeft, ChevronRight,
  AlertTriangle, CheckCircle2, Tag, Pencil, Copy,
  AlertCircle, ShoppingBag, CheckSquare, Square,
} from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  active:   "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  inactive: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
  draft:    "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
  archived: "bg-red-500/10 text-red-400 border border-red-500/20",
};

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importMsg, setImportMsg] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const { hasPermission } = useAuth();
  const { toast, confirm: confirmAction } = useAdminFeedback();
  const { data: categories } = useProductCategories();
  const importProducts = useImportProducts();
  const bulkUpdateStatus = useBulkUpdateProductStatus();

  const { data, isLoading } = useProducts({
    search: search || undefined,
    category_id: selectedCategory ? Number(selectedCategory) : undefined,
    status: selectedStatus || undefined,
    page,
  });

  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const duplicateProduct = useDuplicateProduct();

  const productsList = data?.data || [];
  const meta = data?.meta;

  const totalProducts = meta?.total ?? productsList.length;
  const activeCount = productsList.filter((p: Product) => p.status === "active").length;
  const outOfStockCount = productsList.filter((p: any) => (p.total_stock ?? 0) <= 0).length;

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(productsList.map((p: Product) => p.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkStatusChange = async (targetStatus: string) => {
    if (selectedIds.length === 0) return;
    try {
      await bulkUpdateStatus.mutateAsync({ product_ids: selectedIds, status: targetStatus });
      setSelectedIds([]);
      toast.success(`Updated ${selectedIds.length} product(s) to ${targetStatus}.`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update product statuses");
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    const count = selectedIds.length;
    const ok = await confirmAction({
      title: "Move to Recycle Bin",
      message: `Move ${count} selected product(s) to the Recycle Bin?`,
      confirmText: "Move to Recycle Bin",
      destructive: true,
    });
    if (ok) {
      try {
        for (const id of selectedIds) {
          await deleteProduct.mutateAsync(id);
        }
        setSelectedIds([]);
        toast.success(`${count} product(s) moved to Recycle Bin!`);
      } catch (err: any) {
        toast.error(err.response?.data?.message || err.message || "Failed to delete selected products");
      }
    }
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSelectedStatus("");
    setPage(1);
  };

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importFile) return;
    setImportMsg("");
    try {
      const res = await importProducts.mutateAsync(importFile);
      setImportMsg(res.message || "Import completed successfully!");
      setTimeout(() => {
        setShowImportModal(false);
        setImportFile(null);
        setImportMsg("");
      }, 2000);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Import failed");
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto min-w-0 pb-12">
      
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <ShoppingBag className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Products Catalog
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Manage catalog items, variants, media, and inventory stock</p>
          </div>
        </div>

        {/* Action Buttons Bar — Clean 2-tier Mobile Layout */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
          {hasPermission("products.manage") && (
            <Link
              href="/adminportal/superadmin/products/new"
              className="admin-btn-primary w-full sm:w-auto justify-center sm:order-last"
            >
              <Plus className="h-4 w-4" /> New Product
            </Link>
          )}

          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 sm:pb-0 sm:flex-wrap [scrollbar-width:none]">
            <Link
              href="/adminportal/superadmin/products/categories/"
              className="admin-btn-secondary shrink-0 whitespace-nowrap"
            >
              <Tags className="h-4 w-4 text-purple-400" /> Categories
            </Link>

            <Link
              href="/adminportal/superadmin/products/stock/"
              className="admin-btn-secondary shrink-0 whitespace-nowrap"
            >
              <Layers className="h-4 w-4 text-blue-400" /> Stock
            </Link>

            <Link
              href="/adminportal/superadmin/marketing/coupons/"
              className="admin-btn-secondary shrink-0 whitespace-nowrap border-emerald-500/30 text-emerald-600 dark:text-emerald-300"
            >
              <Tag className="h-3.5 w-3.5" />
              <span>Coupons &amp; Combos</span>
            </Link>

            <button
              type="button"
              onClick={async () => {
                try {
                  const { adminClient } = await import("@/lib/api/adminClient");
                  const res = await adminClient.get("/products/export", { responseType: "blob" });
                  const blobUrl = URL.createObjectURL(new Blob([res.data], { type: "text/csv;charset=utf-8;" }));
                  const link = document.createElement("a");
                  link.href = blobUrl;
                  link.download = `stylishcase-products-${new Date().toISOString().slice(0, 10)}.csv`;
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                  URL.revokeObjectURL(blobUrl);
                } catch (e: any) {
                  console.error("CSV export failed:", e);
                  toast.error(e?.response?.data?.message || "Failed to export products CSV.");
                }
              }}
              className="admin-btn-secondary shrink-0 whitespace-nowrap cursor-pointer"
              title="Download CSV Catalog"
            >
              <Download className="h-4 w-4 text-emerald-400" /> Export CSV
            </button>

            {hasPermission("products.manage") && (
              <button
                onClick={() => setShowImportModal(true)}
                className="admin-btn-secondary shrink-0 whitespace-nowrap"
                title="Import CSV Catalog"
              >
                <Upload className="h-4 w-4 text-indigo-400" /> Import CSV
              </button>
            )}

            <Link
              href="/adminportal/superadmin/recycle-bin/"
              className="admin-btn-secondary shrink-0 whitespace-nowrap border-rose-500/30 text-rose-500 hover:bg-rose-500/10"
              title="View Soft-Deleted Products & Resources"
            >
              <Trash2 className="h-4 w-4 text-rose-500" /> Recycle Bin
            </Link>
          </div>
        </div>
      </div>

      {/* Products KPI Summary Strip (Responsive Grid) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-wider truncate">Total Catalog Products</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0">
              <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-foreground font-mono tracking-tight truncate">{totalProducts}</div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Mobile accessories &amp; cases</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider truncate">Active Published</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight truncate">{activeCount}</div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Live on storefront</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider truncate">Out of Stock Alerts</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-rose-600 dark:text-rose-400 font-mono tracking-tight truncate">{outOfStockCount}</div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Needs inventory restocking</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider truncate">Product Categories</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <Tag className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono tracking-tight truncate">{categories?.length || 0}</div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Catalog taxonomy categories</span>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="admin-glass-card p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="admin-input w-full pl-10 pr-9 py-2.5"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Category Select */}
          <select
            value={selectedCategory}
            onChange={e => { setSelectedCategory(e.target.value); setPage(1); }}
            className="admin-input py-2.5"
          >
            <option value="">All Categories</option>
            {categories?.filter((c: any) => !c.parent_id).map((parent: any) => {
              const subcats = categories.filter((ch: any) => ch.parent_id === parent.id || parent.children?.some((x: any) => x.id === ch.id));
              if (subcats.length > 0) {
                return (
                  <optgroup key={parent.id} label={`📁 ${parent.name}`}>
                    {subcats.map((child: any) => (
                      <option key={child.id} value={child.id}>{child.name}</option>
                    ))}
                  </optgroup>
                );
              }
              return <option key={parent.id} value={parent.id}>{parent.name}</option>;
            })}
          </select>

          {/* Status Select */}
          <select
            value={selectedStatus}
            onChange={e => { setSelectedStatus(e.target.value); setPage(1); }}
            className="admin-input py-2.5"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {(search || selectedCategory || selectedStatus) && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-indigo-400 transition-colors shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        )}
      </div>

      {/* ⚡ Bulk Action Floating Bar */}
      {selectedIds.length > 0 && hasPermission("products.manage") && (
        <div className="admin-callout flex flex-wrap items-center justify-between gap-3 shadow-lg border border-indigo-500/30 bg-indigo-950/40">
          <div className="flex items-center gap-2 text-indigo-300 font-extrabold text-xs">
            <CheckSquare className="h-4 w-4 text-indigo-400" />
            <span>{selectedIds.length} {selectedIds.length === 1 ? "Product" : "Products"} Selected</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bulkUpdateStatus.isPending}
              onClick={() => handleBulkStatusChange("active")}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-extrabold transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              {bulkUpdateStatus.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
              Activate Selected
            </button>
            <button
              type="button"
              disabled={bulkUpdateStatus.isPending || deleteProduct.isPending}
              onClick={() => handleBulkStatusChange("inactive")}
              className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-extrabold transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              {bulkUpdateStatus.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
              Deactivate Selected
            </button>
            <button
              type="button"
              disabled={bulkUpdateStatus.isPending || deleteProduct.isPending}
              onClick={handleBulkDelete}
              className="px-3.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-extrabold transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              {deleteProduct.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              Move Selected to Recycle Bin
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white text-xs font-medium"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Product List — Mobile Cards (< md) + Desktop Table (md+) */}
      <div className="admin-glass-card overflow-hidden min-w-0">
        {/* Mobile Cards View */}
        <div className="md:hidden divide-y divide-border/50">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="p-4 flex gap-3">
                <div className="h-14 w-14 rounded-xl bg-muted/40 animate-pulse shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 rounded bg-muted/40 animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-muted/30 animate-pulse" />
                </div>
              </div>
            ))
          ) : !productsList.length ? (
            <div className="px-5 py-14 text-center">
              <Package className="h-10 w-10 text-primary/30 mx-auto mb-2.5" />
              <p className="text-muted-foreground font-medium text-sm">No products found matching filters.</p>
            </div>
          ) : (
            productsList.map((p: Product) => {
              const imgUrl = getImageUrl(p.images?.[0]?.url);
              const totalStock = (p as any).total_stock ?? 0;
              const isSelected = selectedIds.includes(p.id);
              const isLive = p.is_ecom_active && p.status === "active";

              return (
                <div key={p.id} className={`p-3 space-y-2 ${isSelected ? "bg-indigo-500/10" : ""}`}>
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleSelectOne(p.id)}
                      className="mt-0.5 rounded border-border text-primary h-4 w-4 cursor-pointer shrink-0"
                    />
                    <Link
                      href={`/adminportal/superadmin/products/edit?id=${p.id}`}
                      className="h-12 w-12 rounded-lg overflow-hidden bg-accent/50 border border-border flex items-center justify-center shrink-0"
                    >
                      {imgUrl ? (
                        <img src={imgUrl} alt={p.name} className="h-full w-full object-cover" />
                      ) : (
                        <ImageIcon className="h-5 w-5 text-muted-foreground/50" />
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/adminportal/superadmin/products/edit?id=${p.id}`}
                        className="font-bold text-sm text-foreground hover:text-primary line-clamp-1"
                      >
                        {p.name}
                      </Link>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {p.sku_prefix && (
                          <span className="font-mono text-[10px] text-muted-foreground bg-accent/40 px-1.5 py-0.5 rounded border border-border">
                            {p.sku_prefix}
                          </span>
                        )}
                        <span className="text-[11px] text-muted-foreground truncate">
                          {p.category?.name || "Uncategorized"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-mono font-black text-sm text-foreground">
                            {formatCurrency(p.discount_price && p.discount_price < p.base_price ? p.discount_price : p.base_price)}
                          </span>
                          {p.discount_price && p.discount_price < p.base_price && (
                            <span className="font-mono text-[11px] text-muted-foreground line-through">
                              {formatCurrency(p.base_price)}
                            </span>
                          )}
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            totalStock > 0
                              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/25"
                              : "bg-rose-500/10 text-rose-500 border-rose-500/25"
                          }`}
                        >
                          Stock: {totalStock}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Mobile Product Action Strip */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        isLive
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/25"
                          : "bg-amber-500/10 text-amber-500 border-amber-500/25"
                      }`}
                    >
                      {isLive ? "Live on Store" : "Hidden"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/adminportal/superadmin/products/edit?id=${p.id}`}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-xs inline-flex items-center gap-1"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Link>
                      {hasPermission("products.manage") && (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              const ok = await confirmAction({
                                title: "Duplicate Product",
                                message: `Duplicate "${p.name}"?`,
                                confirmText: "Duplicate",
                              });
                              if (ok) {
                                duplicateProduct.mutate(p.id);
                                toast.success(`Duplicating "${p.name}"...`);
                              }
                            }}
                            className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            title="Duplicate"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const ok = await confirmAction({
                                title: "Move to Recycle Bin",
                                message: `Move "${p.name}" to Recycle Bin?`,
                                confirmText: "Move to Recycle Bin",
                                destructive: true,
                              });
                              if (ok) {
                                try {
                                  await deleteProduct.mutateAsync(p.id);
                                  toast.success(`"${p.name}" moved to Recycle Bin!`);
                                } catch (err: any) {
                                  toast.error(err.response?.data?.message || err.message || "Failed to delete product");
                                }
                              }
                            }}
                            className="p-2 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm whitespace-nowrap">
            <thead>
              <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-4 py-3.5">
                  <input
                    type="checkbox"
                    checked={productsList.length > 0 && selectedIds.length === productsList.length}
                    onChange={handleSelectAll}
                    className="rounded border-border text-primary focus:ring-primary h-4 w-4 bg-background cursor-pointer"
                  />
                </th>
                <th className="px-5 py-3.5">Media</th>
                <th className="px-5 py-3.5">Product Details</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock Status</th>
                <th className="px-5 py-3.5 text-center">Variants</th>
                <th className="px-5 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}><td colSpan={9} className="px-5 py-4"><div className="h-10 rounded-lg bg-muted/50 animate-pulse" /></td></tr>
                ))
              ) : !productsList.length ? (
                <tr>
                  <td colSpan={9} className="px-5 py-16 text-center">
                    <Package className="h-10 w-10 text-primary/30 mx-auto mb-3" />
                    <p className="text-muted-foreground font-medium">No products found matching filters.</p>
                  </td>
                </tr>
              ) : (
                productsList.map((p: Product) => {
                  const imgUrl = getImageUrl(p.images?.[0]?.url);
                  const totalStock = (p as any).total_stock ?? 0;
                  const isSelected = selectedIds.includes(p.id);

                  return (
                    <tr key={p.id} className={`transition-colors ${isSelected ? "bg-indigo-500/10" : "hover:bg-accent/30"}`}>
                      {/* Checkbox */}
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectOne(p.id)}
                          className="rounded border-border text-primary focus:ring-primary h-4 w-4 bg-background cursor-pointer"
                        />
                      </td>

                      {/* Media Image Thumbnail */}
                      <td className="px-5 py-3.5">
                        <Link href={`/adminportal/superadmin/products/edit?id=${p.id}`} className="h-11 w-11 rounded-xl overflow-hidden bg-accent/50 border border-white/10 flex items-center justify-center shrink-0 hover:border-indigo-500/50 hover:scale-105 transition-all block">
                          {imgUrl ? (
                            <img src={imgUrl} alt={p.name} className="h-full w-full object-cover" />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-muted-foreground/50" />
                          )}
                        </Link>
                      </td>

                      {/* Details */}
                      <td className="px-5 py-3.5 max-w-[200px]">
                        <div className="flex items-center gap-1.5">
                          <Link href={`/adminportal/superadmin/products/edit?id=${p.id}`} className="font-bold text-foreground hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors truncate max-w-[140px]" title={`Edit ${p.name}`}>
                            {p.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => toast.info(`${p.name} · SKU: ${p.sku_prefix || "—"} · Brand: ${p.brand || "—"} · Category: ${p.category?.name || "Uncategorized"}`)}
                            className="p-1 text-muted-foreground hover:text-primary transition-colors shrink-0"
                            title="View Full Product Information"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          {p.sku_prefix && (
                            <span className="font-mono text-[10px] text-muted-foreground bg-accent/40 px-1.5 py-0.5 rounded border border-border">
                              {p.sku_prefix}
                            </span>
                          )}
                          {p.brand && (
                            <span className="text-[10px] text-muted-foreground font-medium truncate max-w-[80px]">
                              {p.brand}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-5 py-3.5 text-xs text-muted-foreground">
                        {p.category?.name ? (
                          <div>
                            <p className="font-bold text-foreground text-xs">{p.category.name}</p>
                            {p.category.parent?.name && (
                              <p className="text-[10px] text-muted-foreground mt-0.5">Under {p.category.parent.name}</p>
                            )}
                          </div>
                        ) : (
                          "—"
                        )}
                      </td>

                      {/* Price */}
                      <td className="px-5 py-3.5 font-mono">
                        <p className="font-bold text-xs text-foreground">{formatCurrency(p.base_price)}</p>
                        {p.discount_price && (
                          <p className="text-[11px] text-emerald-500 font-medium line-through opacity-70">
                            {formatCurrency(p.discount_price)}
                          </p>
                        )}
                      </td>

                      {/* Stock Status */}
                      <td className="px-5 py-3.5">
                        {totalStock > 0 ? (
                          <span className="font-mono font-bold text-xs text-emerald-600 dark:text-emerald-400">
                            {totalStock}
                          </span>
                        ) : (
                          <span className="font-mono font-bold text-xs text-rose-600 dark:text-rose-400">
                            🔴 0
                          </span>
                        )}
                      </td>

                      {/* Variants */}
                      <td className="px-5 py-3.5 text-center">
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-lg bg-accent text-foreground border border-border">
                          {p.variants?.length || 0}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-5 py-3.5 text-center">
                        {hasPermission("products.manage") ? (
                          <select
                            value={
                              p.status === "inactive" || p.status === "draft" || p.status === "archived" || !p.is_ecom_active
                                ? "inactive"
                                : "active"
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === "active") {
                                updateProduct.mutate({ id: p.id, payload: { status: "active", is_pos_active: false, is_ecom_active: true } as any });
                              } else {
                                updateProduct.mutate({ id: p.id, payload: { status: "inactive", is_pos_active: false, is_ecom_active: false } as any });
                              }
                            }}
                            className="text-[11px] font-bold rounded-lg border border-border bg-input px-2 py-1 focus:ring-1 focus:ring-primary outline-none"
                          >
                            <option value="active">● Active on Storefront</option>
                            <option value="inactive">○ Hidden / Inactive</option>
                          </select>
                        ) : (
                          <span className="text-[11px] font-bold">
                            {p.is_ecom_active && p.status === "active" ? "Active" : "Hidden"}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                        <Link
                          href={`/adminportal/superadmin/products/edit?id=${p.id}`}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm transition-all"
                          title="Edit Product Details & Variants"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        {hasPermission("products.manage") && (
                          <>
                            <button
                              onClick={async () => {
                                const ok = await confirmAction({
                                  title: "Duplicate Product",
                                  message: `Duplicate "${p.name}"?`,
                                  confirmText: "Duplicate",
                                });
                                if (ok) {
                                  duplicateProduct.mutate(p.id);
                                  toast.success(`Duplicating "${p.name}"...`);
                                }
                              }}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 font-bold text-xs inline-flex items-center gap-1.5 transition-all"
                              title="Duplicate Product"
                              disabled={duplicateProduct.isPending}
                            >
                              <Copy className="h-3.5 w-3.5" /> Duplicate
                            </button>
                            <button
                              onClick={async () => {
                                const ok = await confirmAction({
                                  title: "Move to Recycle Bin",
                                  message: `Move "${p.name}" to Recycle Bin?`,
                                  confirmText: "Move to Recycle Bin",
                                  destructive: true,
                                });
                                if (ok) {
                                  try {
                                    await deleteProduct.mutateAsync(p.id);
                                    toast.success(`"${p.name}" moved to Recycle Bin!`);
                                  } catch (err: any) {
                                    toast.error(err.response?.data?.message || err.message || "Failed to delete product");
                                  }
                                }
                              }}
                              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors inline-flex items-center"
                              title="Delete Product (Soft Delete)"
                              disabled={deleteProduct.isPending}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {meta && meta.last_page > 1 && (
          <div className="p-4 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground bg-accent/10">
            <p>Showing page <strong>{meta.current_page}</strong> of <strong>{meta.last_page}</strong> ({meta.total} total products)</p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(prev => Math.max(1, prev - 1))}
                className="px-3 py-1.5 rounded-lg border border-border hover:bg-accent disabled:opacity-40 transition-colors flex items-center gap-1 font-medium"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Previous
              </button>
              <button
                disabled={page >= meta.last_page}
                onClick={() => setPage(prev => prev + 1)}
                className="px-3 py-1.5 rounded-lg border border-border hover:bg-accent disabled:opacity-40 transition-colors flex items-center gap-1 font-medium"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CSV Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl shadow-2xl animate-fade-in">
            <div className="flex items-center justify-between p-5 border-b border-border">
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                <Upload className="h-5 w-5 text-blue-400" /> Import Products CSV
              </h2>
              <button onClick={() => setShowImportModal(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleImportSubmit} className="p-5 space-y-4">
              {importMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" /> {importMsg}
                </div>
              )}

              <p className="text-xs text-muted-foreground leading-relaxed">
                Upload a CSV file formatted with headers: <code>Name</code>, <code>SKU Prefix</code>, <code>Category</code>, <code>Brand</code>, <code>Base Price</code>, <code>Cost Price</code>, <code>Status</code>.
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-muted-foreground">Select CSV File</label>
                <input
                  type="file"
                  accept=".csv,.txt"
                  required
                  onChange={e => setImportFile(e.target.files?.[0] || null)}
                  className="w-full rounded-xl border border-border bg-input px-3 py-2 text-xs text-foreground file:mr-3 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-border/50">
                <button type="button" onClick={() => setShowImportModal(false)} className="flex-1 rounded-xl border border-border px-4 py-2.5 text-xs font-medium hover:bg-accent transition-colors">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={importProducts.isPending || !importFile}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:opacity-90 transition-all disabled:opacity-50"
                >
                  {importProducts.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Start Import"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
