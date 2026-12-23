"use client";

import { useEffect } from "react";
import { X, Printer, CheckCircle2, Phone, Mail, MapPin, ShieldCheck } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { formatVariantLabel } from "@/lib/utils/variantUtils";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";

export interface InvoiceOrderInput {
  id?: number | string;
  order_number?: string;
  created_at?: string;
  status?: string;
  payment_status?: string;
  payment_method?: string;
  guest_name?: string | null;
  guest_phone?: string | null;
  guest_email?: string | null;
  customer?: {
    name?: string | null;
    phone?: string | null;
    email?: string | null;
  } | null;
  shipping_address?: {
    name?: string;
    phone?: string;
    line?: string;
    address?: string;
    city?: string;
    district?: string;
    zone?: string;
  } | null;
  items?: Array<{
    id?: number | string;
    name_snapshot?: string;
    product_name?: string;
    name?: string;
    sku_snapshot?: string;
    variant_details?: string;
    variant?: {
      size?: string | null;
      color?: string | null;
      sku?: string | null;
      product?: { name?: string | null } | null;
    } | null;
    quantity?: number;
    unit_price?: number | string;
    price?: number | string;
    line_total?: number | string;
  }>;
  subtotal?: number | string;
  discount_amount?: number | string;
  shipping_fee?: number | string;
  grand_total?: number | string;
  notes?: string | null;
  shipment?: {
    tracking_code?: string | null;
    tracking_number?: string | null;
    consignment_id?: string | null;
    courier_name?: string | null;
  } | null;
}

interface OrderInvoiceModalProps {
  order: InvoiceOrderInput | null;
  onClose: () => void;
}

export default function OrderInvoiceModal({ order, onClose }: OrderInvoiceModalProps) {
  const { data: config } = useStorefrontConfig();

  useEffect(() => {
    if (!order) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("printing-invoice");
    };
  }, [order, onClose]);

  if (!order) return null;

  const general = config?.general || {};
  const storeName = general.store_name || "Stylish Case BD";
  const storePhone = general.support_phone || general.store_phone || "";
  const storeEmail = general.store_email || "support@stylishcasebd.com";
  const storeAddress = general.store_address || "Dhaka, Bangladesh";
  const courierTracking =
    order.shipment?.tracking_number ||
    order.shipment?.consignment_id ||
    order.shipment?.tracking_code ||
    "";

  const customerName =
    order.customer?.name ||
    order.guest_name ||
    order.shipping_address?.name ||
    "Valued Customer";
  const customerPhone =
    order.customer?.phone ||
    order.guest_phone ||
    order.shipping_address?.phone ||
    "";
  const customerEmail = order.customer?.email || order.guest_email || "";
  const addressLine =
    order.shipping_address?.line || order.shipping_address?.address || "";
  const addressCity = [
    order.shipping_address?.city,
    order.shipping_address?.district,
  ]
    .filter(Boolean)
    .join(", ");

  const items = order.items || [];
  const computedSubtotal = items.reduce((sum, it) => {
    const qty = Number(it.quantity || 1);
    const unit = Number(it.unit_price ?? it.price ?? 0);
    const line = it.line_total !== undefined ? Number(it.line_total) : qty * unit;
    return sum + line;
  }, 0);

  const subtotal =
    order.subtotal !== undefined && Number(order.subtotal) > 0
      ? Number(order.subtotal)
      : computedSubtotal;
  const discount = Number(order.discount_amount || 0);
  const shipping = Number(order.shipping_fee || 0);
  const grandTotal =
    order.grand_total !== undefined
      ? Number(order.grand_total)
      : Math.max(0, subtotal - discount + shipping);

  const formattedDate = order.created_at
    ? new Date(order.created_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

  const isPaid = String(order.payment_status || "").toLowerCase() === "paid";

  const handlePrint = () => {
    document.body.classList.add("printing-invoice");
    const cleanup = () => {
      document.body.classList.remove("printing-invoice");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 1500);
  };

  return (
    <div
      className="invoice-modal-backdrop fixed inset-0 z-[100] bg-black/65 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice for Order ${order.order_number || ""}`}
    >
      <div
        className="invoice-modal-shell w-full max-w-2xl max-h-[92vh] flex flex-col bg-white text-[#12231E] rounded-2xl sm:rounded-3xl shadow-2xl border border-[#EAE8E2] overflow-hidden my-auto animate-overlay"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Action Bar (hidden when printing) */}
        <div className="invoice-no-print shrink-0 flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-[#F8F7F4] border-b border-[#EAE8E2]">
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0E3A2F]">
              Order Invoice
            </p>
            <p className="text-[11px] text-[#5A6B65] truncate">
              #{order.order_number || order.id} · Print or choose &ldquo;Save as PDF&rdquo;
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="p-2 rounded-full text-[#5A6B65] hover:bg-[#EAE8E2] hover:text-[#12231E] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Sheet */}
        <div
          id="stylishcase-printable-invoice"
          className="flex-1 overflow-y-auto p-5 sm:p-8 bg-white text-[#12231E] space-y-5"
        >
          {/* Header: Brand + Invoice Meta */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-[#0E3A2F] pb-5">
            <div className="space-y-1">
              <h1 className="text-2xl font-serif font-bold tracking-tight text-[#0E3A2F]">
                {storeName}
              </h1>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#5A6B65]">
                Premium Mobile Accessories · Bangladesh
              </p>
              <div className="pt-1.5 space-y-0.5 text-xs text-[#5A6B65]">
                {storeAddress && (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 shrink-0 text-[#0E3A2F]" />
                    <span>{storeAddress}</span>
                  </p>
                )}
                {storePhone && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3 w-3 shrink-0 text-[#0E3A2F]" />
                    <span>{storePhone}</span>
                  </p>
                )}
                {storeEmail && (
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3 w-3 shrink-0 text-[#0E3A2F]" />
                    <span>{storeEmail}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E6F1ED] text-[#0E3A2F] text-[10px] font-extrabold uppercase tracking-widest">
                Sales Invoice
              </span>
              <p className="text-base font-mono font-extrabold text-[#12231E] pt-1">
                #{order.order_number || order.id}
              </p>
              <p className="text-xs text-[#5A6B65]">Date: {formattedDate}</p>
              <div className="pt-1">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    isPaid
                      ? "bg-[#E6F1ED] text-[#1D7A57]"
                      : "bg-[#EFE8DC] text-[#0E3A2F]"
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {isPaid ? "Paid" : "Cash on Delivery (COD)"}
                </span>
              </div>
            </div>
          </div>

          {/* Bill To + Delivery Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div className="min-w-0 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2] p-4 space-y-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5A6B65]">
                Billed &amp; Shipped To
              </p>
              <p className="text-sm font-bold text-[#12231E] break-words">{customerName}</p>
              {customerPhone && (
                <p className="font-mono text-[#12231E] break-all">{customerPhone}</p>
              )}
              {customerEmail && (
                <p className="text-[#5A6B65] break-all">{customerEmail}</p>
              )}
              {addressLine && (
                <p className="text-[#5A6B65] pt-0.5 leading-relaxed break-words">{addressLine}</p>
              )}
              {addressCity && (
                <p className="text-[#5A6B65] font-medium break-words">{addressCity}</p>
              )}
            </div>

            <div className="min-w-0 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2] p-4 space-y-1.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#5A6B65]">
                Order Summary
              </p>
              <div className="flex justify-between gap-2">
                <span className="text-[#5A6B65] shrink-0">Order Status:</span>
                <span className="font-bold capitalize text-[#12231E] text-right">
                  {order.status || "Pending"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5A6B65] shrink-0">Payment:</span>
                <span className="font-bold text-[#12231E] text-right">
                  {isPaid ? "Settled" : "Pay on Delivery"}
                </span>
              </div>
              {courierTracking && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#5A6B65] shrink-0">Courier Tracking:</span>
                  <span className="font-mono font-bold text-[#0E3A2F] break-all text-right">
                    {courierTracking}
                  </span>
                </div>
              )}
              {order.notes && (
                <div className="pt-1 border-t border-[#EAE8E2] text-[11px] text-[#5A6B65] break-words">
                  <span className="font-semibold text-[#12231E]">Note: </span>
                  {order.notes}
                </div>
              )}
            </div>
          </div>

          {/* Itemized Table */}
          <div className="border border-[#EAE8E2] rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#0E3A2F] text-white">
                  <th className="py-2.5 px-3 font-bold uppercase tracking-wider text-[10px] w-[50%]">
                    Item
                  </th>
                  <th className="py-2.5 px-2 font-bold uppercase tracking-wider text-[10px] text-center w-[12%]">
                    Qty
                  </th>
                  <th className="py-2.5 px-2.5 font-bold uppercase tracking-wider text-[10px] text-right w-[19%]">
                    Unit
                  </th>
                  <th className="py-2.5 px-3 font-bold uppercase tracking-wider text-[10px] text-right w-[19%]">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE8E2]">
                {items.map((item, idx) => {
                  const qty = Number(item.quantity || 1);
                  const unitPrice = Number(item.unit_price ?? item.price ?? 0);
                  const lineTotal =
                    item.line_total !== undefined
                      ? Number(item.line_total)
                      : qty * unitPrice;
                  const title =
                    item.name_snapshot ||
                    item.variant?.product?.name ||
                    item.product_name ||
                    item.name ||
                    "Stylish Case Accessory";
                  const variantMeta = item.variant ? formatVariantLabel(item.variant, "") : "";
                  const sub =
                    variantMeta || item.variant_details || item.sku_snapshot || "";

                  return (
                    <tr key={item.id ?? idx} className={idx % 2 === 1 ? "bg-[#FAF9F6]" : "bg-white"}>
                      <td className="py-2.5 px-3 align-top">
                        <p className="font-bold text-[#12231E] break-words leading-snug">{title}</p>
                        {sub && (
                          <p className="text-[11px] text-[#5A6B65] mt-0.5 break-words">{sub}</p>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-center align-top font-mono font-semibold text-[#12231E] whitespace-nowrap">
                        {qty}
                      </td>
                      <td className="py-2.5 px-2.5 text-right align-top font-mono text-[#5A6B65] whitespace-nowrap">
                        {formatCurrency(unitPrice)}
                      </td>
                      <td className="py-2.5 px-3 text-right align-top font-mono font-bold text-[#12231E] whitespace-nowrap">
                        {formatCurrency(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Box */}
          <div className="flex justify-end break-inside-avoid">
            <div className="w-full sm:w-72 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2] p-4 space-y-2 text-xs">
              <div className="flex justify-between gap-2 text-[#5A6B65]">
                <span>Subtotal</span>
                <span className="font-mono font-semibold text-[#12231E] whitespace-nowrap">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between gap-2 text-[#1D7A57]">
                  <span>Discount</span>
                  <span className="font-mono font-semibold whitespace-nowrap">
                    -{formatCurrency(discount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-2 text-[#5A6B65]">
                <span>Delivery Fee</span>
                <span className="font-mono font-semibold text-[#12231E] whitespace-nowrap">
                  {shipping === 0 ? "FREE" : formatCurrency(shipping)}
                </span>
              </div>
              <div className="pt-2.5 mt-1 border-t-2 border-[#0E3A2F] flex justify-between items-baseline gap-2">
                <span className="text-sm font-extrabold uppercase tracking-wider text-[#0E3A2F]">
                  Grand Total
                </span>
                <span className="text-lg font-mono font-extrabold text-[#0E3A2F] whitespace-nowrap">
                  {formatCurrency(grandTotal)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer Guarantee Note */}
          <div className="break-inside-avoid pt-4 border-t border-[#EAE8E2] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#5A6B65]">
            <p className="flex items-start sm:items-center gap-1.5 font-medium text-[#12231E] leading-snug">
              <ShieldCheck className="h-3.5 w-3.5 text-[#0E3A2F] shrink-0 mt-0.5 sm:mt-0" />
              <span>7-Day Easy Model Exchange · Inspect before paying on delivery.</span>
            </p>
            <p className="sm:text-right shrink-0">Thank you for shopping with {storeName}!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
