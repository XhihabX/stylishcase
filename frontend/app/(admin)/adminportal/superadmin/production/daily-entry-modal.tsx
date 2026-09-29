"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Plus, Trash2, Calendar, User, Package, DollarSign, CheckCircle2 } from "lucide-react";
import { useWorkersList } from "@/lib/hooks/useWorkers";
import { useProducts } from "@/lib/hooks/useProducts";
import { useCreateDailyProductionEntry } from "@/lib/hooks/useProduction";
import type { Product, ProductVariant } from "@/lib/api/products";
import type { Worker } from "@/lib/api/workers";

interface DailyEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DailyEntryModal({ isOpen, onClose }: DailyEntryModalProps) {
  const [entryDate, setEntryDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>("");
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [unitRate, setUnitRate] = useState<string>("");
  const [cashAdvancePaid, setCashAdvancePaid] = useState<string>("0");
  const [notes, setNotes] = useState<string>("");
  const [sizeQuantities, setSizeQuantities] = useState<{ [variantId: number]: number }>({});
  const [errorMsg, setErrorMsg] = useState<string>("");

  const { data: workersList, isLoading: loadingWorkers } = useWorkersList();
  const { data: productsData, isLoading: loadingProducts } = useProducts({ per_page: 1000 });
  const createDailyEntry = useCreateDailyProductionEntry();

  const productsList = productsData?.data || [];

  const selectedProduct = productsList.find((p: Product) => p.id === Number(selectedProductId));
  const selectedWorker = workersList?.find((w: Worker) => w.id === Number(selectedWorkerId));

  // Auto-fill unit rate when selected worker changes
  useEffect(() => {
    if (selectedWorker) {
      setUnitRate(String(selectedWorker.daily_rate || 50));
    }
  }, [selectedWorkerId]);

  // Reset variant size quantities when selected product changes
  useEffect(() => {
    if (selectedProduct?.variants) {
      const initialMap: { [variantId: number]: number } = {};
      selectedProduct.variants.forEach((v: ProductVariant) => {
        initialMap[v.id] = 0;
      });
      setSizeQuantities(initialMap);
    } else {
      setSizeQuantities({});
    }
  }, [selectedProductId]);

  if (!isOpen) return null;

  const handleQuantityChange = (variantId: number, qtyStr: string) => {
    const qty = parseInt(qtyStr) || 0;
    setSizeQuantities((prev) => ({
      ...prev,
      [variantId]: Math.max(0, qty),
    }));
  };

  const totalUnitsLogged = Object.values(sizeQuantities).reduce((acc, curr) => acc + curr, 0);
  const currentUnitRate = parseFloat(unitRate) || 0;
  const estimatedLaborBill = totalUnitsLogged * currentUnitRate;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!selectedWorkerId) {
      setErrorMsg("Please select a worker.");
      return;
    }
    if (!selectedProductId) {
      setErrorMsg("Please select a product.");
      return;
    }
    if (totalUnitsLogged <= 0) {
      setErrorMsg("Please enter at least one unit quantity for a size variant.");
      return;
    }

    const items = Object.entries(sizeQuantities)
      .filter(([_, qty]) => qty > 0)
      .map(([variantId, qty]) => ({
        product_variant_id: Number(variantId),
        quantity: qty,
      }));

    try {
      await createDailyEntry.mutateAsync({
        entry_date: entryDate,
        worker_id: Number(selectedWorkerId),
        product_id: Number(selectedProductId),
        unit_rate: currentUnitRate > 0 ? currentUnitRate : undefined,
        items,
        cash_advance_paid: parseFloat(cashAdvancePaid) || 0,
        notes: notes.trim() || undefined,
      });

      // Reset form and close modal on success
      setSelectedWorkerId("");
      setSelectedProductId("");
      setUnitRate("");
      setCashAdvancePaid("0");
      setNotes("");
      setSizeQuantities({});
      onClose();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to record daily production entry.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="admin-glass-card w-full max-w-2xl overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">
              ⚡
            </div>
            <div>
              <h2 className="text-lg font-black text-foreground tracking-tight">Daily Entry</h2>
              <p className="text-xs text-muted-foreground font-medium">Record worker output, auto-deduct BOM fabric, & sync worker ledger</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold flex items-center gap-2">
              <span>⚠️ {errorMsg}</span>
            </div>
          )}

          {/* Row 1: Date & Worker Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-indigo-400" /> Production Date *
              </label>
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="admin-input w-full py-2.5"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-purple-400" /> Select Worker / Tailor *
              </label>
              <select
                value={selectedWorkerId}
                onChange={(e) => setSelectedWorkerId(e.target.value)}
                className="admin-input w-full py-2.5"
                required
              >
                <option value="">-- Choose Worker --</option>
                {workersList?.map((w: Worker) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.salary_type || "piece_rate"})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Product Selection & Editable Unit Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-cyan-400" /> Select Target Product *
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="admin-input w-full py-2.5"
                required
              >
                <option value="">-- Choose Product (Active or Inactive) --</option>
                {productsList.map((p: Product) => (
                  <option key={p.id} value={p.id}>
                    {p.name} {p.sku_prefix ? `[${p.sku_prefix}]` : ""} ({p.status})
                  </option>
                ))}
              </select>
              {selectedProduct && (
                <p className="text-[11px] text-cyan-400/80 font-medium mt-1">
                  Selected: {selectedProduct.name} ({selectedProduct.variants?.length || 0} Size Variants Available)
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5 text-amber-400" /> Rate / Unit (BDT ৳) *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                placeholder="e.g. 50 or 60"
                value={unitRate}
                onChange={(e) => setUnitRate(e.target.value)}
                className="admin-input w-full py-2.5 font-mono text-amber-400 font-bold"
                required
              />
              <p className="text-[10px] text-slate-400 mt-1">Editable tailor piece-rate per unit</p>
            </div>
          </div>

          {/* Row 3: Size Variant Quantity Matrix */}
          {selectedProduct && selectedProduct.variants && selectedProduct.variants.length > 0 ? (
            <div className="space-y-3 p-4 rounded-xl bg-white/[0.02] border border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                  Units Completed By Size
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  Total: {totalUnitsLogged} units
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {selectedProduct.variants.map((v: ProductVariant) => (
                  <div key={v.id} className="p-3 rounded-lg bg-black/40 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">
                        Size {v.size || "Default"}
                      </span>
                      {v.color && <span className="text-[10px] text-slate-400">{v.color}</span>}
                    </div>

                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={sizeQuantities[v.id] || ""}
                      onChange={(e) => handleQuantityChange(v.id, e.target.value)}
                      className="w-full bg-black/60 border border-white/20 rounded-lg px-2.5 py-1 text-xs text-emerald-400 font-bold font-mono focus:outline-none focus:border-emerald-500 text-center"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : selectedProductId ? (
            <p className="text-xs text-amber-400 italic">No variants found for this product.</p>
          ) : null}

          {/* Row 4: Cash Advance Paid & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5 text-emerald-400" /> Cash Advance Paid Today (৳)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                placeholder="0.00"
                value={cashAdvancePaid}
                onChange={(e) => setCashAdvancePaid(e.target.value)}
                className="admin-input w-full py-2.5 font-mono text-emerald-400 font-bold"
              />
              <p className="text-[10px] text-slate-400 mt-1">Settles against worker wage payable liability immediately.</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                Notes / Order Memo
              </label>
              <input
                type="text"
                placeholder="Optional notes or batch details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="admin-input w-full py-2.5"
              />
            </div>
          </div>

          {/* Summary Callout Banner */}
          {selectedWorker && selectedProduct && totalUnitsLogged > 0 && (
            <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 flex items-center justify-between text-xs">
              <div>
                <p className="font-extrabold text-indigo-300">Ready to Record Entry:</p>
                <p className="text-slate-300 mt-0.5">
                  Worker: <strong className="text-white">{selectedWorker.name}</strong> • Product: <strong className="text-white">{selectedProduct.name}</strong> • Rate: <strong className="text-amber-400">৳{currentUnitRate}/unit</strong>
                </p>
              </div>
              <div className="text-right font-mono font-bold">
                <div className="text-emerald-400 text-sm">+{totalUnitsLogged} Units</div>
                <div className="text-amber-300 text-xs mt-0.5">Labor Bill: ৳{estimatedLaborBill.toLocaleString()}</div>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="admin-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createDailyEntry.isPending || totalUnitsLogged <= 0}
              className="admin-btn-primary flex items-center gap-2"
            >
              {createDailyEntry.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving Entry...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" /> Save Daily Entry
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
