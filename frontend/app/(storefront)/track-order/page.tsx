"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useTrackOrder } from "@/lib/hooks/useStorefront";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  Loader2,
  ExternalLink,
  ChevronLeft,
  ShieldCheck,
  MapPin,
} from "lucide-react";

const STATUS_META: Record<string, { label: string; color: string; step: number }> = {
  pending:    { label: "Order Placed",    color: "bg-[#EFE8DC] text-[#465952]", step: 1 },
  on_hold:    { label: "On Hold",         color: "bg-amber-100 text-amber-800", step: 1 },
  confirmed:  { label: "Confirmed",       color: "bg-[#E4ECDC] text-[#0E3A2F]", step: 2 },
  processing: { label: "Processing",      color: "bg-[#E4ECDC] text-[#0E3A2F]", step: 2 },
  packed:     { label: "Packed",          color: "bg-[#E4ECDC] text-[#0E3A2F]", step: 2 },
  shipped:    { label: "In Transit",      color: "bg-[#DDEAF0] text-[#0E3A2F]", step: 3 },
  delivered:  { label: "Delivered",       color: "bg-[#E6F1ED] text-[#1D7A57]", step: 4 },
  completed:  { label: "Delivered",       color: "bg-[#E6F1ED] text-[#1D7A57]", step: 4 },
  cancelled:  { label: "Cancelled",       color: "bg-[#F8EAE8] text-[#C94A3D]", step: 0 },
  returned:   { label: "Returned",        color: "bg-[#F8EAE8] text-[#C94A3D]", step: 0 },
  refunded:   { label: "Refunded",        color: "bg-[#F3F2EE] text-[#5A6B65]", step: 0 },
};

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const trackOrder = useTrackOrder();

  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") || "");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const initialOrder = searchParams.get("order");
    if (initialOrder) setOrderNumber(initialOrder);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResult(null);

    if (!orderNumber.trim() || !phone.trim()) {
      setErrorMsg("Please enter both your Order Number and the phone number used at checkout.");
      return;
    }

    try {
      const data = await trackOrder.mutateAsync({
        order_number: orderNumber.trim(),
        phone: phone.trim(),
      });
      setResult(data);
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || "No order found matching that Order Number and phone number."
      );
    }
  };

  const meta = result ? STATUS_META[result.status] || STATUS_META.pending : null;
  const isTerminated = result && ["cancelled", "returned", "refunded"].includes(result.status);
  const realTrackingCode = result?.shipment?.tracking_number || result?.shipment?.consignment_id || null;

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-10 sm:py-14 px-4 sm:px-6 pb-28 md:pb-16 text-[#12231E]">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6B65] hover:text-[#0E3A2F] transition-colors"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Shop
        </Link>

        {/* Search Card */}
        <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-sm p-6 sm:p-9 space-y-6">
          <div className="text-center space-y-2">
            <div className="h-14 w-14 rounded-2xl bg-[#E6F1ED] text-[#0E3A2F] flex items-center justify-center mx-auto">
              <Truck className="h-7 w-7" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#12231E]">
              Track Your Order
            </h1>
            <p className="text-xs sm:text-sm text-[#5A6B65] max-w-md mx-auto">
              Enter your Order Number (e.g., <span className="font-mono font-semibold text-[#12231E]">ORD-XXXXXXXX</span>) and checkout phone number to check live delivery progress — no account required.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#12231E] block">Order Number *</label>
                <input
                  type="text"
                  required
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="ORD-XXXXXXXX"
                  className="w-full rounded-2xl border border-[#E0DDD5] bg-[#F8F7F4] px-4 py-3 text-sm font-mono uppercase text-[#12231E] outline-none focus:border-[#0E3A2F] focus:bg-white transition-colors"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#12231E] block">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-2xl border border-[#E0DDD5] bg-[#F8F7F4] px-4 py-3 text-sm font-mono text-[#12231E] outline-none focus:border-[#0E3A2F] focus:bg-white transition-colors"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-2xl border border-[#D9534F]/35 bg-[#F8EAE8] px-4 py-3 text-xs font-semibold text-[#C94A3D] flex items-center gap-2">
                <XCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={trackOrder.isPending}
              className="w-full h-12 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              {trackOrder.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Checking Order...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Track Order Status</span>
                </>
              )}
            </button>
          </form>

          <p className="text-center text-[11px] text-[#5A6B65]">
            Have an account?{" "}
            <Link href="/account" className="text-[#0E3A2F] font-semibold underline">
              Sign in to view all past orders
            </Link>
          </p>
        </div>

        {/* Live Result Card */}
        {result && meta && (
          <div className="space-y-5">
            <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE8E2] pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-[#5A6B65]">
                    Order Number
                  </p>
                  <h2 className="text-xl font-serif font-bold text-[#12231E] font-mono">
                    #{result.order_number}
                  </h2>
                </div>
                <span className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase ${meta.color}`}>
                  {meta.label}
                </span>
              </div>

              {/* Progress Steps */}
              {!isTerminated ? (
                <div className="grid grid-cols-4 gap-2 text-center">
                  {[
                    { num: 1, label: "Placed", Icon: Clock },
                    { num: 2, label: "Confirmed", Icon: Package },
                    { num: 3, label: "Shipped", Icon: Truck },
                    { num: 4, label: "Delivered", Icon: CheckCircle2 },
                  ].map(({ num, label, Icon }) => {
                    const active = meta.step >= num;
                    return (
                      <div key={num} className={`space-y-1.5 ${active ? "" : "opacity-45"}`}>
                        <div
                          className={`h-10 w-10 rounded-2xl mx-auto flex items-center justify-center ${
                            active ? "bg-[#0E3A2F] text-white" : "bg-[#F3F2EE] text-[#5A6B65]"
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <p className="text-[11px] font-bold text-[#12231E]">{label}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#F8EAE8] border border-[#D9534F]/25 p-4 text-xs text-[#C94A3D] font-semibold flex items-center gap-2">
                  <XCircle className="h-4 w-4 shrink-0" />
                  <span>This order is currently marked as {meta.label}. Contact support if you need assistance.</span>
                </div>
              )}

              {/* Courier Tracking Banner */}
              {realTrackingCode && (
                <div className="rounded-2xl bg-[#0E3A2F] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#D6E2C5]">
                      Courier Consignment
                    </p>
                    <p className="text-sm font-bold mt-0.5 capitalize">
                      {result.shipment?.courier || "Steadfast"} ·{" "}
                      <span className="font-mono">{realTrackingCode}</span>
                    </p>
                  </div>
                  <a
                    href={`https://steadfast.com.bd/t/${realTrackingCode}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-full bg-[#D6E2C5] hover:bg-white text-[#0E3A2F] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    Live Courier Track <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}

              {/* Items */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A6B65]">
                  Ordered Items
                </h3>
                <div className="divide-y divide-[#EAE8E2] border-y border-[#EAE8E2]">
                  {(result.items || []).map((item: any, idx: number) => {
                    const thumb = item.image_url ? getImageUrl(item.image_url) : PLACEHOLDER_PRODUCT_SVG;
                    return (
                      <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={thumb}
                            alt={item.name || "Ordered item"}
                            className="h-11 w-11 rounded-xl object-cover bg-[#F4F3EF] border border-[#EAE8E2] shrink-0"
                            onError={(e) => {
                              const t = e.currentTarget as HTMLImageElement;
                              t.onerror = null;
                              t.src = PLACEHOLDER_PRODUCT_SVG;
                            }}
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#12231E] truncate">{item.name}</p>
                            <p className="text-[11px] text-[#5A6B65]">{item.variant}</p>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-[#12231E] shrink-0">
                          {item.quantity} × {formatCurrency(item.unit_price)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Totals */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#F8F7F4] rounded-2xl p-4 border border-[#EAE8E2] text-xs">
                <div className="space-y-1">
                  {result.city && (
                    <p className="text-[#5A6B65] flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#0E3A2F]" />
                      <span>Destination: <strong className="text-[#12231E]">{result.city}</strong></span>
                    </p>
                  )}
                  <p className="text-[#5A6B65] flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#0E3A2F]" />
                    <span>Payment: <strong className="text-[#12231E] uppercase">{result.payment_status}</strong></span>
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[11px] text-[#5A6B65]">Grand Total</p>
                  <p className="text-xl font-extrabold text-[#C94A3D]">
                    {formatCurrency(result.grand_total)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F]" />
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
