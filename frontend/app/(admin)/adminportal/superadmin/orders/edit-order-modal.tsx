"use client";

import { useState, useEffect } from "react";
import { useUpdateOrder } from "@/lib/hooks/useOrders";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { formatCurrency } from "@/lib/utils";
import { X, Save, Trash2, Plus, AlertCircle, Loader2, MapPin, Package, User } from "lucide-react";

interface EditOrderModalProps {
  order: any;
  isOpen: boolean;
  onClose: () => void;
}

export function EditOrderModal({ order, isOpen, onClose }: EditOrderModalProps) {
  const updateOrder = useUpdateOrder();
  const { toast } = useAdminFeedback();
  const { data: sfConfig } = useStorefrontConfig();
  const defaultInsideFee = Number(sfConfig?.shipping?.inside_dhaka_fee ?? 70);
  const defaultOutsideFee = Number(sfConfig?.shipping?.outside_dhaka_fee ?? 130);

  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [zone, setZone] = useState<"inside_dhaka" | "outside_dhaka">("inside_dhaka");
  const [shippingFee, setShippingFee] = useState<number>(defaultInsideFee);
  const [discountTotal, setDiscountTotal] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    if (order) {
      setGuestName(order.customer?.name || order.guest_name || "");
      setGuestPhone(order.customer?.phone || order.guest_phone || "");
      setGuestEmail(order.customer?.email || order.guest_email || "");
      setAddressLine(order.shipping_address?.line || order.shipping_address?.address || "");
      setCity(order.shipping_address?.city || "");
      
      const currentZone = order.shipping_address?.zone || "inside_dhaka";
      setZone(currentZone);
      setShippingFee(order.shipping_fee ?? (currentZone === "outside_dhaka" ? defaultOutsideFee : defaultInsideFee));
      setDiscountTotal(order.discount_total ?? 0);
      setNotes(order.notes || "");
      setAdminNotes(order.admin_notes || "");

      setItems(
        (order.items || []).map((i: any) => ({
          id: i.id,
          product_variant_id: i.product_variant_id,
          name_snapshot: i.name_snapshot,
          sku_snapshot: i.sku_snapshot,
          quantity: Number(i.quantity),
          unit_price: Number(i.unit_price),
        }))
      );
    }
  }, [order]);

  if (!isOpen || !order) return null;

  const handleZoneChange = (newZone: "inside_dhaka" | "outside_dhaka") => {
    setZone(newZone);
    // Auto-update shipping fee from Admin Settings when zone changes
    setShippingFee(newZone === "outside_dhaka" ? defaultOutsideFee : defaultInsideFee);
  };

  const handleItemQtyChange = (index: number, newQty: number) => {
    if (newQty < 1) return;
    const updated = [...items];
    updated[index].quantity = newQty;
    setItems(updated);
  };

  const handleItemPriceChange = (index: number, newPrice: number) => {
    if (newPrice < 0) return;
    const updated = [...items];
    updated[index].unit_price = newPrice;
    setItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      toast.error("Order must contain at least 1 item. Cancel the order instead of removing all items.");
      return;
    }
    setItems(items.filter((_, i) => i !== index));
  };

  // Live preview totals
  const subtotalPreview = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  const grandTotalPreview = Math.max(0, subtotalPreview + Number(shippingFee) - Number(discountTotal));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        guest_name: guestName,
        guest_phone: guestPhone,
        guest_email: guestEmail,
        shipping_address: {
          line: addressLine,
          city: city,
          zone: zone,
        },
        shipping_fee: Number(shippingFee),
        discount_total: Number(discountTotal),
        notes: notes,
        admin_notes: adminNotes,
        items: items.map((i) => ({
          id: i.id,
          product_variant_id: i.product_variant_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
        })),
      };

      await updateOrder.mutateAsync({ id: order.id, payload });
      toast.success("Order details updated.");
      onClose();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to update order details.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 overflow-y-auto modal-backdrop">
      <div className="bg-card border border-border text-foreground rounded-3xl shadow-2xl w-full max-w-3xl my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-border flex items-center justify-between bg-muted/40">
          <div>
            <h2 className="text-lg font-extrabold flex items-center gap-2 text-foreground">
              <span>Edit Order</span>
              <span className="text-primary font-mono">#{order.order_number}</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Modify customer contact, shipping zone (Inside/Outside Dhaka), fees, items & notes
            </p>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-muted hover:bg-accent flex items-center justify-center transition-colors text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-6 max-h-[78vh] overflow-y-auto">
          
          {/* Section 1: Customer Contact Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-primary flex items-center gap-2">
              <User className="h-3.5 w-3.5" /> Customer Contact Info
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-muted-foreground block mb-1 font-medium">Customer Name</label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Full Name"
                />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground block mb-1 font-medium">Phone Number</label>
                <input
                  type="text"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-primary"
                  placeholder="01XXXXXXXXX"
                />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground block mb-1 font-medium">Email (Optional)</label>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-primary"
                  placeholder="customer@email.com"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Shipping Address & Zone */}
          <div className="space-y-3 pt-3 border-t border-white/10">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-primary flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5" /> Shipping Address & Location Zone
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[11px] text-muted-foreground block mb-1 font-medium">Shipping Zone (Dhaka / Outside)</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleZoneChange("inside_dhaka")}
                    className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${
                      zone === "inside_dhaka"
                        ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/30"
                        : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
                    }`}
                  >
                    <span>🏢 Inside Dhaka</span>
                    <span className="font-mono text-[11px] opacity-80">৳60</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZoneChange("outside_dhaka")}
                    className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-between ${
                      zone === "outside_dhaka"
                        ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/30"
                        : "border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
                    }`}
                  >
                    <span>🚚 Outside Dhaka</span>
                    <span className="font-mono text-[11px] opacity-80">৳120</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] text-muted-foreground block mb-1 font-medium">Street Address Line</label>
                <input
                  type="text"
                  required
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-primary"
                  placeholder="House, Road, Area..."
                />
              </div>

              <div>
                <label className="text-[11px] text-muted-foreground block mb-1 font-medium">City / District</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Dhaka, Chittagong, Sylhet..."
                />
              </div>
            </div>
          </div>

          {/* Section 3: Ordered Items Management */}
          <div className="space-y-3 pt-3 border-t border-white/10">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-primary flex items-center gap-2">
              <Package className="h-3.5 w-3.5" /> Order Items ({items.length})
            </h3>

            <div className="space-y-2 border border-white/10 rounded-2xl p-3 bg-white/[0.02]">
              {items.map((item, idx) => (
                <div key={item.id || idx} className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex-1 min-w-[180px]">
                    <p className="text-xs font-bold text-white truncate">{item.name_snapshot}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">SKU: {item.sku_snapshot || "N/A"}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] text-muted-foreground">Qty:</span>
                    <button
                      type="button"
                      onClick={() => handleItemQtyChange(idx, item.quantity - 1)}
                      className="h-6 w-6 rounded bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center justify-center"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => handleItemQtyChange(idx, Number(e.target.value))}
                      className="w-12 text-center rounded bg-black border border-white/10 py-0.5 text-xs text-white outline-none font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => handleItemQtyChange(idx, item.quantity + 1)}
                      className="h-6 w-6 rounded bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] text-muted-foreground">Price:</span>
                    <input
                      type="number"
                      min={0}
                      value={item.unit_price}
                      onChange={(e) => handleItemPriceChange(idx, Number(e.target.value))}
                      className="w-20 text-right rounded bg-black border border-white/10 py-0.5 px-2 text-xs text-white outline-none font-mono"
                    />
                  </div>

                  <div className="text-right shrink-0 min-w-[70px]">
                    <span className="text-xs font-extrabold font-mono text-primary">
                      {formatCurrency(item.quantity * item.unit_price)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/20 transition-colors shrink-0"
                    title="Remove Item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Fees & Totals Adjustment */}
          <div className="space-y-3 pt-3 border-t border-white/10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] text-muted-foreground block mb-1 font-medium">Shipping Charge (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={shippingFee}
                  onChange={(e) => setShippingFee(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-primary font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] text-muted-foreground block mb-1 font-medium">Discount Amount (৳)</label>
                <input
                  type="number"
                  min={0}
                  value={discountTotal}
                  onChange={(e) => setDiscountTotal(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-white outline-none focus:ring-2 focus:ring-primary font-mono text-amber-400"
                />
              </div>
            </div>

            {/* Summary preview box */}
            <div className="p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Items Subtotal</span>
                <span className="font-mono text-white">{formatCurrency(subtotalPreview)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping Fee</span>
                <span className="font-mono text-white">+{formatCurrency(shippingFee)}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-amber-400">
                  <span>Discount</span>
                  <span className="font-mono">-{formatCurrency(discountTotal)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-primary/20 font-bold text-sm">
                <span className="text-white uppercase tracking-wider">Recalculated Grand Total</span>
                <span className="text-primary font-mono font-extrabold text-base">{formatCurrency(grandTotalPreview)}</span>
              </div>
            </div>
          </div>

          {/* Section 5: Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-white/10">
            <div>
              <label className="text-[11px] text-muted-foreground block mb-1 font-medium">Customer Note</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs text-white outline-none focus:ring-2 focus:ring-primary h-20 resize-none"
                placeholder="Notes left by customer..."
              />
            </div>
            <div>
              <label className="text-[11px] text-amber-400 block mb-1 font-medium">Admin Internal Note</label>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full rounded-xl border border-amber-500/20 bg-amber-500/5 p-2.5 text-xs text-white outline-none focus:ring-2 focus:ring-amber-400 h-20 resize-none"
                placeholder="Internal notes for staff..."
              />
            </div>
          </div>

          {/* Footer CTA */}
          <div className="pt-4 border-t border-white/10 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-bold text-white transition-colors text-center"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateOrder.isPending}
              className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold uppercase tracking-wider hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              {updateOrder.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> Save & Recalculate Order
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
