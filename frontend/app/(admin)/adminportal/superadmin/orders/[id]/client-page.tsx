"use client";

import { useOrder, useUpdateOrderStatus, useUpdateAdminNotes, useMarkPaid, useCreateShipment } from "@/lib/hooks/useOrders";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { getVariantAttributes, getVariantImage } from "@/lib/utils/variantUtils";
import { resolveSteadfastParcelStatus, formatSyncTimeAgo } from "@/lib/utils/steadfastStatus";
import { EditOrderModal } from "../edit-order-modal";
import { BdCourierModal } from "../bd-courier-modal";
import OrderInvoiceModal from "@/components/storefront/OrderInvoiceModal";
import { AdminImageLightbox, type LightboxImageInfo } from "@/components/admin/AdminImageLightbox";
import { ChevronLeft, Loader2, Package, MapPin, CreditCard, Clock, Truck, StickyNote, Save, Edit3, RefreshCw, ShieldCheck, FileText } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, useEffect } from "react";

const STATUS_COLORS: Record<string, string> = {
  pending:    "bg-amber-500/10 text-amber-400 border-amber-500/20",
  confirmed:  "bg-blue-500/10 text-blue-400 border-blue-500/20",
  processing: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  on_hold:    "bg-orange-500/15 text-orange-400 border-orange-500/30 font-bold",
  packed:     "bg-purple-500/10 text-purple-400 border-purple-500/20",
  shipped:    "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  delivered:  "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  completed:  "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold",
  cancelled:  "bg-red-500/10 text-red-400 border-red-500/20",
  returned:   "bg-rose-500/10 text-rose-400 border-rose-500/20",
  refunded:   "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
};

export default function OrderDetailsPage() {
  const params = useParams();
  const [resolvedId, setResolvedId] = useState<number>(() => {
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/\/orders\/(\d+)/);
      if (match && match[1]) return Number(match[1]);
    }
    return Number(params?.id || 0);
  });
  const [lightboxImage, setLightboxImage] = useState<LightboxImageInfo | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/\/orders\/(\d+)/);
      if (match && match[1]) {
        setResolvedId(Number(match[1]));
        return;
      }
    }
    if (params?.id) setResolvedId(Number(params.id));
  }, [params?.id]);

  const id = resolvedId;
  
  const { toast, confirm: confirmAction } = useAdminFeedback();
  const { data: order, isLoading, refetch } = useOrder(id);
  const updateStatus = useUpdateOrderStatus();
  const updateAdminNotes = useUpdateAdminNotes();
  const markPaid = useMarkPaid(id);
  const createShipment = useCreateShipment(id);

  const [adminNote, setAdminNote] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isCourierModalOpen, setIsCourierModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);

  useEffect(() => {
    if (order?.admin_notes) {
      setAdminNote(order.admin_notes);
    }
  }, [order?.admin_notes]);

  // Auto-sync live Steadfast parcel status when opening an active shipped order (> 2 min stale)
  useEffect(() => {
    const sh = order?.shipment;
    if (!sh || sh.courier !== "steadfast") return;
    if (["delivered", "returned", "failed"].includes(String(sh.status || "").toLowerCase())) return;
    const lastSynced = sh.last_synced_at ? new Date(sh.last_synced_at).getTime() : 0;
    if (Date.now() - lastSynced < 120000) return;
    let cancelled = false;
    (async () => {
      try {
        const { apiClient } = await import("@/lib/api/client");
        await apiClient.post(`/shipments/${sh.id}/refresh`);
        if (!cancelled) refetch();
      } catch {
        // Silent background refresh
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [order?.shipment?.id, order?.shipment?.status, order?.shipment?.last_synced_at, order?.shipment?.courier, refetch]);

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  if (!order) return <div className="p-12 text-center text-muted-foreground">Order not found.</div>;

  const handleStatusChange = async (newStatus: string) => {
    const ok = await confirmAction({
      title: "Update Order Status",
      message: `Change order #${order.order_number} status to "${newStatus}"?`,
      confirmText: "Update Status",
      destructive: ["cancelled", "returned"].includes(newStatus),
    });
    if (!ok) return;
    try {
      await updateStatus.mutateAsync({ id, payload: { status: newStatus } });
      toast.success(`Order status updated to ${newStatus}.`);
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to update order status.");
    }
  };

  const handleSaveAdminNote = async () => {
    try {
      await updateAdminNotes.mutateAsync({ id, admin_notes: adminNote });
      setIsSaved(true);
      toast.success("Admin note saved.");
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save admin note.");
    }
  };

  const handleMarkPaid = async () => {
    const ok = await confirmAction({
      title: "Mark Order as Paid",
      message: `Confirm cash / COD payment received for order #${order.order_number}? This posts the revenue ledger entry.`,
      confirmText: "Mark as Paid",
    });
    if (!ok) return;
    try {
      await markPaid.mutateAsync({ method: 'cash', transaction_id: 'manual' });
      toast.success("Order marked as paid.");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to update payment status.");
    }
  };

  const handleCreateShipment = async (courier: string) => {
    const ok = await confirmAction({
      title: "Dispatch Shipment",
      message: `Book and dispatch order #${order.order_number} via ${courier}?`,
      confirmText: `Dispatch via ${courier}`,
    });
    if (!ok) return;
    try {
      await createShipment.mutateAsync(courier);
      toast.success(`Shipment dispatched via ${courier}.`);
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to create shipment.");
    }
  };

  const primaryPayment = order.payments?.[0];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/adminportal/superadmin/orders/" className="rounded-xl p-2 text-muted-foreground hover:bg-accent border border-border transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-foreground">{order.order_number}</h1>
              <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize border ${STATUS_COLORS[order.status] || "bg-zinc-500/10 text-zinc-400"}`}>
                {order.status}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Placed on {new Date(order.created_at).toLocaleString()} • Channel: <span className="font-semibold text-foreground uppercase">{order.channel}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setIsInvoiceModalOpen(true)}
            className="flex-1 sm:flex-none justify-center px-4 py-2.5 rounded-xl bg-accent hover:bg-accent/80 border border-border text-foreground text-xs font-extrabold transition-all flex items-center gap-2 cursor-pointer"
          >
            <FileText className="h-4 w-4 text-primary" /> Print / Save Invoice
          </button>
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="flex-1 sm:flex-none justify-center px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 transition-all flex items-center gap-2 shadow-md cursor-pointer"
          >
            <Edit3 className="h-4 w-4" /> Edit Order Details
          </button>
        </div>
      </div>

      {order.notes && (
        <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-start gap-3 shadow-lg">
          <span className="text-xl">📝</span>
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-amber-300">Customer Delivery Instructions / Note</h3>
            <p className="text-sm text-amber-100 mt-1 font-medium leading-relaxed whitespace-pre-wrap">{order.notes}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Items & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="admin-card overflow-hidden">
            <div className="p-5 border-b border-border bg-accent/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                <h2 className="font-semibold text-foreground">Ordered Items</h2>
              </div>
              <span className="text-xs font-bold text-muted-foreground">{order.items?.length || 0} Total</span>
            </div>
            <div className="divide-y divide-border/40">
              {order.items?.map(item => {
                const thumbSrc = getVariantImage((item as any).variant, (item as any).variant?.product);
                const attrPairs = getVariantAttributes((item as any).variant);
                return (
                <div key={item.id} className="p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        src: thumbSrc,
                        title: item.name_snapshot || (item as any).variant?.product?.name || "Ordered Product",
                        variantLabel: attrPairs.map(([k, v]) => `${k}: ${v}`).join(" · "),
                        quantity: item.quantity,
                        sku: item.sku_snapshot,
                      })
                    }
                    className="group h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-2xl bg-white border border-border flex items-center justify-center relative cursor-zoom-in hover:ring-2 hover:ring-primary/50 transition-all shadow-sm"
                    title="Click to preview full HD product image"
                  >
                    <img
                      src={thumbSrc}
                      alt={item.name_snapshot || "Order item"}
                      loading="lazy"
                      className="h-full w-full object-cover rounded-2xl"
                      onError={(e) => {
                        const target = e.currentTarget as HTMLImageElement;
                        target.onerror = null;
                        target.src = PLACEHOLDER_PRODUCT_SVG;
                      }}
                    />
                    <span className="absolute inset-0 rounded-2xl bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center text-sm text-white opacity-0 group-hover:opacity-100 font-bold">
                      🔍
                    </span>
                    <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-primary text-primary-foreground text-xs font-extrabold flex items-center justify-center shadow">{item.quantity}</span>
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm sm:text-base text-foreground leading-snug">{item.name_snapshot}</p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      {attrPairs.map(([k, val]) => (
                        <span
                          key={k}
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                            /colou?r/i.test(k)
                              ? "bg-primary/15 border-primary/30 text-primary"
                              : "bg-accent/60 border-border text-foreground"
                          }`}
                        >
                          {k}: {val}
                        </span>
                      ))}
                      <span className="text-[11px] text-muted-foreground font-mono">SKU: {item.sku_snapshot}</span>
                    </div>
                    <div className="sm:hidden flex items-center justify-between mt-2 pt-1.5 border-t border-border/40">
                      <span className="text-xs text-muted-foreground">{formatCurrency(item.unit_price)} × {item.quantity}</span>
                      <span className="font-extrabold text-sm text-foreground">{formatCurrency(item.line_total)}</span>
                    </div>
                  </div>
                  <div className="hidden sm:block text-right shrink-0">
                    <p className="font-bold text-foreground">{formatCurrency(item.line_total)}</p>
                    <p className="text-xs text-muted-foreground">{formatCurrency(item.unit_price)} each</p>
                  </div>
                </div>
                );
              })}
            </div>
            {/* Totals */}
            <div className="p-5 bg-accent/5 border-t border-border space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Shipping Fee</span>
                <span>{formatCurrency(order.shipping_fee)}</span>
              </div>
              {order.discount_total > 0 && (
                <div className="flex justify-between text-sm text-amber-400">
                  <span>Discount</span>
                  <span>-{formatCurrency(order.discount_total)}</span>
                </div>
              )}
              <div className="flex justify-between items-end pt-3 mt-3 border-t border-border/50">
                <span className="font-bold text-foreground">Grand Total</span>
                <span className="font-extrabold text-xl text-primary">{formatCurrency(order.grand_total)}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="admin-card overflow-hidden">
            <div className="p-5 border-b border-border bg-accent/10 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <h2 className="font-semibold text-foreground">Order Timeline & History</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {order.statusHistory?.map((hist) => (
                  <div key={hist.id} className="p-4 rounded-xl border border-border bg-accent/5 flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm capitalize text-foreground">{hist.to_status}</span>
                        {hist.from_status && <span className="text-xs text-muted-foreground">(from {hist.from_status})</span>}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{hist.note || "Status updated"}</p>
                      {hist.changer && <p className="text-[11px] text-primary/80 mt-1">Updated by: {hist.changer.name}</p>}
                    </div>
                    <span className="text-[11px] text-muted-foreground whitespace-nowrap">{new Date(hist.created_at).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Order Actions & Admin Notes */}
        <div className="space-y-6">
          {/* Admin Internal Notes Card */}
          <div className="admin-callout p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-border/50 pb-2">
              <h2 className="font-bold text-amber-400 text-sm flex items-center gap-2">
                <StickyNote className="h-4 w-4" /> Admin Internal Note
              </h2>
              {isSaved && <span className="text-xs font-bold text-emerald-400 animate-in fade-in">Saved!</span>}
            </div>

            <textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Add internal notes for staff (e.g., Customer requested phone call before delivery)..."
              className="w-full h-28 rounded-xl border border-border bg-input/80 p-3 text-xs text-foreground outline-none focus:ring-2 focus:ring-amber-500/50 resize-none"
            />

            <button
              onClick={handleSaveAdminNote}
              disabled={updateAdminNotes.isPending}
              className="w-full py-2 rounded-xl text-xs font-bold text-neutral-900 bg-amber-400 hover:bg-amber-300 shadow-md transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {updateAdminNotes.isPending ? "Saving..." : "Save Admin Note"}
            </button>
          </div>

          {/* Actions & Status Quick Selector */}
          <div className="admin-card p-5 space-y-4">
            <h2 className="font-semibold text-foreground border-b border-border/50 pb-2">Status Management</h2>
            
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Select New Status</p>
              <select
                value={order.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="w-full rounded-xl border border-border bg-input px-3.5 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary font-semibold"
              >
                <option value="pending">⏳ Pending</option>
                <option value="processing">⚙️ Processing</option>
                <option value="on_hold">⏸️ On Hold</option>
                <option value="shipped">🚚 Shipped</option>
                <option value="delivered">✅ Delivered</option>
                <option value="cancelled">❌ Cancelled</option>
              </select>
            </div>

            {order.payment_status !== 'paid' && (
              <div className="pt-3 border-t border-border/50">
                <button onClick={handleMarkPaid} className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 shadow-lg shadow-emerald-500/20">
                  Mark Order as Paid (Cash)
                </button>
              </div>
            )}
          </div>

          {/* WooCommerce-Style Shipment Tracking Panel */}
          <div className="admin-callout p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-border/50 pb-3">
              <h2 className="font-bold text-foreground flex items-center gap-2 text-sm">
                <Truck className="h-4 w-4 text-cyan-400" /> Shipment Tracking & Dispatch
              </h2>
              {order.shipment && (
                <span className="text-[10px] uppercase font-bold text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  {order.shipment.courier}
                </span>
              )}
            </div>

            {order.shipment ? (() => {
              const sfParcel = resolveSteadfastParcelStatus(order.shipment);
              const sfSyncAgo = formatSyncTimeAgo(order.shipment.last_synced_at);
              return (
              <div className="space-y-3 text-xs">
                <div className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border ${sfParcel.badgeClass}`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${sfParcel.dotClass}`} />
                    <div>
                      <span className="text-[10px] uppercase tracking-wider opacity-80 block">Live Parcel Status</span>
                      <span className="text-xs font-extrabold">{sfParcel.label}</span>
                    </div>
                  </div>
                  {sfSyncAgo && (
                    <span className="text-[10px] font-mono opacity-80">Synced {sfSyncAgo}</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                  <div>
                    <span className="text-[11px] text-muted-foreground block">Consignment ID</span>
                    <span className="font-mono font-bold text-white">{order.shipment.consignment_id || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground block">Tracking Code</span>
                    <span className="font-mono font-bold text-cyan-300">{order.shipment.tracking_code || order.shipment.tracking_number}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground block">Invoice No.</span>
                    <span className="font-mono text-white">{order.shipment.invoice || order.order_number}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground block">Tracking Source</span>
                    <span className="capitalize font-semibold text-primary">{order.shipment.tracking_source || "api"}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 bg-cyan-500/5 border border-cyan-500/10 rounded-xl">
                  <div>
                    <span className="text-[11px] text-muted-foreground block">COD Amount</span>
                    <span className="font-mono font-extrabold text-emerald-400">{formatCurrency(order.shipment.cod_amount ?? order.grand_total)}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground block">Delivery Fee</span>
                    <span className="font-mono font-bold text-white">{formatCurrency(order.shipment.delivery_fee ?? 0)}</span>
                  </div>
                  {order.shipment.recipient_name && (
                    <div className="col-span-2 pt-1.5 border-t border-white/10">
                      <span className="text-[11px] text-muted-foreground block">Recipient Details</span>
                      <span className="font-bold text-white">{order.shipment.recipient_name} ({order.shipment.recipient_phone})</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{order.shipment.recipient_address}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 pt-1 text-[11px]">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Booked At:</span>
                    <span className="text-white font-mono">{order.shipment.booked_at ? new Date(order.shipment.booked_at).toLocaleString() : 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Last Synced:</span>
                    <span className="text-white font-mono">{order.shipment.last_synced_at ? new Date(order.shipment.last_synced_at).toLocaleString() : 'Just now'}</span>
                  </div>
                </div>

                <button
                  onClick={async () => {
                    try {
                      if (!order.shipment) return;
                      const { apiClient } = await import("@/lib/api/client");
                      await apiClient.post(`/shipments/${order.shipment.id}/refresh`);
                      toast.success("Shipment status refreshed from Steadfast!");
                      await refetch();
                    } catch (e: any) {
                      toast.error(e.response?.data?.message || "Failed to refresh status.");
                    }
                  }}
                  className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold text-xs transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Refresh Status from Steadfast
                </button>
              </div>
              );
            })() : (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Order is unbooked. Click below to automatically send recipient info and COD amount to Steadfast Courier.
                </p>
                <button
                  disabled={createShipment.isPending}
                  onClick={() => handleCreateShipment('steadfast')}
                  className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {createShipment.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Booking with Steadfast...
                    </>
                  ) : (
                    <>
                      <Truck className="h-4 w-4" /> Book with Steadfast
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Customer & Address Details */}
          <div className="admin-card p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-border/50 pb-2">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" /> Customer & Shipping
              </h2>
              <button
                onClick={() => setIsEditModalOpen(true)}
                className="text-xs text-primary font-bold hover:underline flex items-center gap-1"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </button>
            </div>
            
            <div className="space-y-1 text-xs">
              <p className="font-bold text-sm text-foreground">{order.customer?.name || order.guest_name}</p>
              <p className="text-muted-foreground">{order.customer?.phone || order.guest_phone || "No phone number"}</p>
              <p className="text-muted-foreground">{order.customer?.email || order.guest_email || "No email"}</p>
            </div>

            <div className="pt-2 border-t border-border/50">
              <button
                onClick={() => setIsCourierModalOpen(true)}
                className="w-full py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <ShieldCheck className="h-4 w-4 text-cyan-400" /> Check BD Courier Risk & History
              </button>
            </div>

            {order.shipping_address && (
              <div className="pt-2 border-t border-border/50 text-xs space-y-1">
                <div className="flex justify-between items-center">
                  <p className="text-muted-foreground font-semibold">Shipping Address:</p>
                  {order.shipping_address.zone && (
                    <span className="text-[10px] uppercase font-bold text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                      {order.shipping_address.zone.replace("_", " ")}
                    </span>
                  )}
                </div>
                <p className="text-foreground">{order.shipping_address.line || order.shipping_address.address}</p>
                <p className="text-foreground">{order.shipping_address.city} {order.shipping_address.postcode}</p>
              </div>
            )}
            
            {order.notes && (
              <div className="pt-2 border-t border-border/50 p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20">
                <p className="text-[11px] font-bold text-amber-400 mb-0.5">Customer Note</p>
                <p className="text-xs text-amber-200/90">{order.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <EditOrderModal
        order={order}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />

      <BdCourierModal
        phone={order.shipping_address?.phone || order.guest_phone || order.customer?.phone || null}
        orderNumber={order.order_number}
        isOpen={isCourierModalOpen}
        onClose={() => setIsCourierModalOpen(false)}
      />

      <OrderInvoiceModal
        order={isInvoiceModalOpen ? order : null}
        onClose={() => setIsInvoiceModalOpen(false)}
      />

      <AdminImageLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
