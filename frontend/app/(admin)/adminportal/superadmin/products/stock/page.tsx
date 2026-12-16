"use client";

import { useState, useMemo, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { adminClient } from "@/lib/api/adminClient";
import {
  useProductStock,
  useProductMovements,
  useAdjustProductStock,
  useBulkAdjustProductStock,
  useProducts,
} from "@/lib/hooks/useProducts";
import type { Product } from "@/lib/api/products";
import { useAuth } from "@/lib/hooks/useAuth";
import type { ProductStock } from "@/lib/api/products";
import Link from "next/link";
import {
  ChevronLeft, Settings2, Layers, Loader2, X, Activity, Grid, Check, Sparkles, ArrowLeftRight
} from "lucide-react";

// Single Stock Adjustment Dialog
function AdjustStockDialog({ stock, onClose }: { stock: ProductStock; onClose: () => void }) {
  const adjust = useAdjustProductStock();
  const [qty, setQty] = useState(stock.quantity.toString());
  const [reason, setReason] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await adjust.mutateAsync({
        product_variant_id: stock.product_variant_id,
        location_id: stock.location?.id || 1,
        new_quantity: Number(qty),
        reason
      });
      onClose();
    } catch (e: any) {
      setErr(e.response?.data?.message || "Adjustment failed");
    }
  };

  const diff = Number(qty) - stock.quantity;
  const isPending = adjust.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl shadow-2xl animate-fade-in">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">Adjust Stock</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {err && <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{err}</div>}
          
          <div className="bg-accent/20 rounded-lg p-3 text-sm text-center">
            <p className="font-semibold text-foreground">{stock.sku}</p>
            <p className="text-muted-foreground text-xs mt-0.5">{stock.location.name}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Current Stock</label>
              <input disabled value={stock.quantity} className="w-full rounded-lg border border-border bg-muted px-3 py-2 text-sm text-muted-foreground outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">New Target Stock</label>
              <input type="number" step="0.001" required value={qty} onChange={e => setQty(e.target.value)} className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
          </div>

          {diff !== 0 && !isNaN(diff) && (
            <p className={`text-xs text-center font-medium ${diff > 0 ? "text-emerald-500" : "text-amber-500"}`}>
              {diff > 0 ? `+${diff} units will be added` : `${diff} units will be deducted`}
            </p>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Reason for Adjustment</label>
            <input required value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Physical count correction" className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50" />
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors">Cancel</button>
            <button type="submit" disabled={isPending || diff === 0 || isNaN(diff)} className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// International 2D Matrix (Size x Color) Batch Stock Input Dialog
function BatchMatrixStockDialog({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const bulkAdjust = useBulkAdjustProductStock();

  // Extract unique Colors (Rows) and Sizes (Columns) from product variants
  const { colors, sizes, matrixMap } = useMemo(() => {
    const colorSet = new Set<string>();
    const sizeSet = new Set<string>();
    const map = new Map<string, any>(); // Map to store variant + stock

    (product.variants || []).forEach((variant) => {
      const size = variant.size || "Default Size";
      const color = variant.color || "Default Color";

      colorSet.add(color);
      sizeSet.add(size);
      
      const stockQty = variant.stocks && variant.stocks.length > 0 
        ? variant.stocks[0].quantity 
        : 0;
        
      const locationId = variant.stocks && variant.stocks.length > 0 
        ? variant.stocks[0].location?.id || 1 
        : 1;

      map.set(`${color}__${size}`, {
        product_variant_id: variant.id,
        sku: variant.sku,
        quantity: stockQty,
        location_id: locationId
      });
    });

    return {
      colors: Array.from(colorSet),
      sizes: Array.from(sizeSet),
      matrixMap: map,
    };
  }, [product]);

  // Flat array of all items from the matrix map
  const currentProductItems = useMemo(() => Array.from(matrixMap.values()), [matrixMap]);

  // State to hold local matrix edits
  const [edits, setEdits] = useState<Record<number, number>>({});
  const [reason, setReason] = useState("Bulk Size x Color Matrix Stock Update");
  const [fillValue, setFillValue] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const getStockForCell = (color: string, size: string) => {
    const item = matrixMap.get(`${color}__${size}`);
    if (!item) return null;
    const currentVal = item.quantity;
    const editedVal = edits[item.product_variant_id];
    return {
      item,
      currentVal,
      displayVal: editedVal !== undefined ? editedVal : currentVal,
      isEdited: editedVal !== undefined && editedVal !== currentVal,
    };
  };

  const handleCellChange = (variantId: number, val: string) => {
    const num = parseFloat(val);
    if (isNaN(num)) return;
    setEdits((prev) => ({ ...prev, [variantId]: num }));
  };

  const handleFillAll = () => {
    const num = parseFloat(fillValue);
    if (isNaN(num)) return;
    const newEdits: Record<number, number> = { ...edits };
    currentProductItems.forEach((item) => {
      newEdits[item.product_variant_id] = num;
    });
    setEdits(newEdits);
  };

  const changedCount = useMemo(() => {
    let count = 0;
    Object.entries(edits).forEach(([varIdStr, newQty]) => {
      const item = currentProductItems.find(
        (i) => i.product_variant_id === Number(varIdStr)
      );
      if (item && item.quantity !== newQty) {
        count++;
      }
    });
    return count;
  }, [edits, currentProductItems]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    const updates: { product_variant_id: number; new_quantity: number }[] = [];
    Object.entries(edits).forEach(([varIdStr, newQty]) => {
      // Find the variant stock info from the map
      let originalQty = 0;
      for (const val of matrixMap.values()) {
        if (val.product_variant_id === Number(varIdStr)) {
          originalQty = val.quantity;
          break;
        }
      }
      
      if (originalQty !== newQty) {
        updates.push({
          product_variant_id: Number(varIdStr),
          new_quantity: newQty,
        });
      }
    });

    if (updates.length === 0) {
      setErr("No stock changes detected in the matrix grid.");
      return;
    }

    try {
      // Use the first variant's location or default 1
      const firstVal = Array.from(matrixMap.values())[0];
      const locationId = firstVal ? firstVal.location_id : 1;
      await bulkAdjust.mutateAsync({
        location_id: locationId,
        reason,
        updates,
      });
      onClose();
    } catch (e: any) {
      setErr(e?.response?.data?.message || "Failed to update bulk matrix stock.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-4xl bg-black/80 backdrop-blur-3xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.8)] rounded-2xl shadow-2xl animate-fade-in flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <Grid className="h-5 w-5 text-primary" />
            <h2 className="text-base font-bold text-foreground">
              Batch Matrix Stock Entry (Model × Color Grid)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
          {err && (
            <div className="rounded-xl bg-destructive/10 border border-destructive/20 p-3.5 text-xs text-destructive font-medium">
              {err}
            </div>
          )}

          {/* Controls Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-accent/20 p-4 rounded-xl border border-border/50">
            {/* Product Display */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Product</label>
              <div className="w-full rounded-xl border border-border bg-muted/50 px-3 py-2 text-xs text-foreground font-semibold">
                {product.name}
              </div>
            </div>

            {/* Adjustment Reason */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Adjustment Note</label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Physical inventory count"
                className="w-full rounded-xl border border-border bg-input px-3 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
                required
              />
            </div>

            {/* Quick Fill Tool */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Batch Quick Fill (All Cells)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Qty"
                  value={fillValue}
                  onChange={(e) => setFillValue(e.target.value)}
                  className="w-20 rounded-xl border border-border bg-input px-3 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50 font-bold"
                />
                <button
                  type="button"
                  onClick={handleFillAll}
                  className="px-3 py-2 rounded-xl bg-accent hover:bg-accent/80 text-xs font-semibold text-foreground border border-border flex-1 flex items-center justify-center gap-1 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" /> Apply All
                </button>
              </div>
            </div>
          </div>

          {/* 2D Matrix Grid */}
          <div className="overflow-x-auto border border-border rounded-xl">
            <table className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="bg-accent/40 border-b border-border">
                  <th className="p-3 text-left font-bold text-muted-foreground border-r border-border">
                    Color \ Size
                  </th>
                  {sizes.map((size) => (
                    <th key={size} className="p-3 font-bold text-foreground border-r border-border/50">
                      {size}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {colors.map((color) => (
                  <tr key={color} className="hover:bg-accent/10 transition-colors">
                    {/* Row Header (Color) */}
                    <td className="p-3 text-left font-bold text-foreground bg-accent/20 border-r border-border">
                      {color}
                    </td>

                    {/* Matrix Cells */}
                    {sizes.map((size) => {
                      const cell = getStockForCell(color, size);

                      if (!cell) {
                        return (
                          <td key={size} className="p-3 text-muted-foreground/40 bg-muted/20 border-r border-border/50">
                            N/A
                          </td>
                        );
                      }

                      const { item, currentVal, displayVal, isEdited } = cell;
                      const diff = displayVal - currentVal;

                      return (
                        <td
                          key={size}
                          className={`p-3 border-r border-border/50 transition-colors ${
                            isEdited ? "bg-primary/10" : ""
                          }`}
                        >
                          <div className="flex flex-col items-center gap-1">
                            <input
                              type="number"
                              step="1"
                              value={displayVal}
                              onChange={(e) =>
                                handleCellChange(item.product_variant_id, e.target.value)
                              }
                              className={`w-16 text-center py-1.5 rounded-lg border font-bold text-xs outline-none focus:ring-2 focus:ring-primary/50 transition-colors ${
                                isEdited
                                  ? "border-primary bg-primary/20 text-primary-foreground"
                                  : "border-border bg-input text-foreground"
                              }`}
                            />
                            {isEdited && (
                              <span
                                className={`text-[10px] font-extrabold ${
                                  diff > 0 ? "text-emerald-400" : "text-amber-400"
                                }`}
                              >
                                {diff > 0 ? `+${diff}` : diff}
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-border/50">
            <span className="text-xs text-muted-foreground">
              {changedCount > 0 ? (
                <strong className="text-primary font-bold">{changedCount} variant(s) modified in matrix</strong>
              ) : (
                "Edit values above to update matrix stock"
              )}
            </span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-border text-xs font-medium hover:bg-accent transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={bulkAdjust.isPending || changedCount === 0}
                className="px-5 py-2.5 rounded-xl bg-primary text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-40 flex items-center gap-2 shadow-lg shadow-primary/20"
              >
                {bulkAdjust.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Check className="h-4 w-4" /> Save All Matrix Stock ({changedCount})
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// Stock Transfer Between Locations Dialog
function TransferStockDialog({
  products,
  onClose,
}: {
  products: Product[];
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [locations, setLocations] = useState<Array<{ id: number; name: string }>>([]);
  const [variantId, setVariantId] = useState<string>("");
  const [fromLocationId, setFromLocationId] = useState<string>("");
  const [toLocationId, setToLocationId] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("1");
  const [reason, setReason] = useState<string>("Inter-warehouse transfer");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const allVariants = useMemo(() => {
    const list: Array<{ id: number; label: string }> = [];
    products.forEach((p) => {
      (p.variants || []).forEach((v: any) => {
        const parts = [p.name, v.size, v.color, v.sku].filter(Boolean);
        list.push({ id: v.id, label: parts.join(" • ") });
      });
    });
    return list;
  }, [products]);

  useEffect(() => {
    adminClient
      .get("/locations")
      .then((res) => {
        const locs = Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : [];
        setLocations(locs);
        if (locs.length > 0) setFromLocationId(String(locs[0].id));
        if (locs.length > 1) setToLocationId(String(locs[1].id));
      })
      .catch(() => setErr("Failed to load warehouse locations."));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!variantId || !fromLocationId || !toLocationId) {
      setErr("Please select a variant and both source and destination locations.");
      return;
    }
    if (fromLocationId === toLocationId) {
      setErr("Source and destination locations must be different.");
      return;
    }
    setSubmitting(true);
    try {
      await adminClient.post("/product-stock/transfer", {
        product_variant_id: Number(variantId),
        from_location_id: Number(fromLocationId),
        to_location_id: Number(toLocationId),
        quantity: Number(quantity),
        reason,
      });
      await queryClient.invalidateQueries({ queryKey: ["products"] });
      await queryClient.invalidateQueries({ queryKey: ["product-stock"] });
      await queryClient.invalidateQueries({ queryKey: ["product-movements"] });
      onClose();
    } catch (e: any) {
      setErr(e?.response?.data?.message || "Stock transfer failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold text-foreground">Transfer Stock Between Locations</h2>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {err && (
            <div className="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-xs text-destructive font-medium">
              {err}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Product Variant</label>
            <select
              required
              value={variantId}
              onChange={(e) => setVariantId(e.target.value)}
              className="w-full rounded-xl border border-border bg-input px-3 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="">Select a product variant...</option>
              {allVariants.map((v) => (
                <option key={v.id} value={v.id}>{v.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">From Location</label>
              <select
                required
                value={fromLocationId}
                onChange={(e) => setFromLocationId(e.target.value)}
                className="w-full rounded-xl border border-border bg-input px-3 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">Source...</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>{loc.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">To Location</label>
              <select
                required
                value={toLocationId}
                onChange={(e) => setToLocationId(e.target.value)}
                className="w-full rounded-xl border border-border bg-input px-3 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">Destination...</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>{loc.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Quantity</label>
              <input
                type="number"
                min="1"
                step="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full rounded-xl border border-border bg-input px-3 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Reason</label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full rounded-xl border border-border bg-input px-3 py-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-border px-4 py-2.5 text-xs font-medium hover:bg-accent transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || locations.length < 2}
              className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Transfer Stock"}
            </button>
          </div>
          {locations.length < 2 && (
            <p className="text-[11px] text-amber-500 text-center">
              Add at least 2 locations in Settings → Locations to transfer stock.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default function ProductStockPage() {
  const [tab, setTab] = useState<"balances" | "movements">("balances");
  const [isMatrixOpen, setIsMatrixOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [selectedProductForMatrix, setSelectedProductForMatrix] = useState<Product | null>(null);
  const [search, setSearch] = useState("");

  const { data: productsData, isLoading: productsLoading } = useProducts({ search: search || undefined, per_page: 50 });
  const { data: stockData, isLoading: stockLoading } = useProductStock({ search: search || undefined });
  const { data: movementsData, isLoading: movementsLoading } = useProductMovements({ search: search || undefined });
  const { hasPermission } = useAuth();

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/adminportal/superadmin/products/" className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-foreground">Finished Goods Inventory</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Manage live stock levels across all locations</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {hasPermission("products.stock.adjust") && (productsData?.data?.length ?? 0) > 0 && (
            <>
              <button
                onClick={() => setIsTransferOpen(true)}
                className="rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground hover:bg-accent flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="h-3.5 w-3.5 text-cyan-400" /> Transfer Stock
              </button>
              <button
                onClick={() => {
                  const firstProd = productsData?.data?.[0] || null;
                  if (firstProd) {
                    setSelectedProductForMatrix(firstProd);
                    setIsMatrixOpen(true);
                  }
                }}
                className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/20 cursor-pointer"
              >
                <Grid className="h-4 w-4" /> Batch Matrix Input (Model × Color)
              </button>
            </>
          )}
          <div className="relative max-w-xs">
            <input
              type="text"
              placeholder="Search SKU or Name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-border bg-input px-3 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground/60"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        <button onClick={() => setTab("balances")} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${tab === "balances" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
          <Layers className="h-4 w-4" /> Balances
        </button>
        <button onClick={() => setTab("movements")} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${tab === "movements" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
          <Activity className="h-4 w-4" /> Movement Ledger
        </button>
      </div>

      <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden">
        {tab === "balances" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-accent/20">
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">Product</th>
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">Category</th>
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">Total Stock</th>
                  <th className="px-5 py-3.5 font-medium text-muted-foreground text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {productsLoading ? (
                  <tr><td colSpan={4} className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-primary" /></td></tr>
                ) : !productsData?.data?.length ? (
                  <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">No products found.</td></tr>
                ) : (
                  productsData.data.map(product => {
                    const totalStock = (product as any).total_stock ?? 0;
                    return (
                      <tr key={product.id} className="hover:bg-accent/30 transition-colors">
                        <td className="px-5 py-3 font-medium text-foreground">
                          {product.name}
                          {product.sku_prefix && <div className="text-xs font-mono text-muted-foreground mt-0.5">{product.sku_prefix}</div>}
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">{product.category?.name || "—"}</td>
                        <td className="px-5 py-3 font-bold text-foreground">{totalStock}</td>
                        <td className="px-5 py-3 text-center">
                          {hasPermission("products.stock.adjust") && (
                            <button
                              onClick={() => {
                                setSelectedProductForMatrix(product);
                                setIsMatrixOpen(true);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent transition-colors"
                            >
                              <Settings2 className="h-3 w-3" /> Adjust Variants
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
        )}

        {tab === "movements" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-accent/20">
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">Date</th>
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">Variant</th>
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">Type</th>
                  <th className="px-5 py-3.5 font-medium text-muted-foreground text-right">Qty</th>
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">Location</th>
                  <th className="px-5 py-3.5 font-medium text-muted-foreground">User / Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {movementsLoading ? (
                  <tr><td colSpan={6} className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin mx-auto text-primary" /></td></tr>
                ) : !movementsData?.data?.length ? (
                  <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No movements found.</td></tr>
                ) : (
                  movementsData.data.map(m => {
                    const isOut = m.type.endsWith("_out");
                    return (
                      <tr key={m.id} className="hover:bg-accent/30 transition-colors">
                        <td className="px-5 py-3 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleString()}</td>
                        <td className="px-5 py-3">
                          <div className="font-medium text-foreground">{m.product_name}</div>
                          <div className="font-mono text-xs text-muted-foreground mt-0.5">{m.sku}</div>
                        </td>
                        <td className="px-5 py-3 text-xs capitalize">{m.type.replace('_', ' ')}</td>
                        <td className={`px-5 py-3 text-right font-medium ${isOut ? 'text-amber-500' : 'text-emerald-500'}`}>
                          {isOut ? '-' : '+'}{Number(m.quantity).toFixed(0)}
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">{m.location}</td>
                        <td className="px-5 py-3 text-xs text-muted-foreground">
                          {m.created_by && <span className="font-medium text-foreground mr-1">{m.created_by}:</span>}
                          {m.notes || "—"}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {isMatrixOpen && selectedProductForMatrix && (
        <BatchMatrixStockDialog
          product={selectedProductForMatrix}
          onClose={() => {
            setIsMatrixOpen(false);
            setSelectedProductForMatrix(null);
          }}
        />
      )}
      {isTransferOpen && productsData?.data && (
        <TransferStockDialog
          products={productsData.data}
          onClose={() => setIsTransferOpen(false)}
        />
      )}
    </div>
  );
}
