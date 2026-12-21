"use client";

import { useCart, CartItem, getVariantAvailableStock } from "@/lib/context/CartContext";
import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth";
import { useCheckout, useValidateCoupon, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { formatVariantLabel, getVariantImage } from "@/lib/utils/variantUtils";
import {
  CheckCircle2,
  Loader2,
  Banknote,
  ShoppingBag,
  ShieldCheck,
  Truck,
  MapPin,
  Clock,
  ExternalLink,
  Sparkles,
  Lock,
  Check,
  Phone,
  Mail,
  ArrowLeft,
  Trash2,
  FileText,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { trackFbEvent, getMetaBrowserIds } from "@/components/storefront/FacebookPixel";
import OrderInvoiceModal from "@/components/storefront/OrderInvoiceModal";

function normalizeBdPhone(raw: unknown): string {
  const digits = String(raw ?? "").replace(/[\s\-()]+/g, "").replace(/^\+?88/, "");
  return digits;
}

function getItemEffectivePrice(item: CartItem): number {
  const vDisc = Number(item.variant?.discount_price || 0);
  const vPrice = Number(item.variant?.price || 0);
  const pDisc = Number(item.product?.discount_price || 0);
  const pBase = Number(item.product?.base_price || 0);
  const base = vPrice > 0 ? vPrice : pBase;
  const disc = vDisc > 0 ? vDisc : (pDisc > 0 ? pDisc : 0);
  return disc > 0 && disc < base ? disc : base;
}

const checkoutSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.preprocess(
    normalizeBdPhone,
    z.string().regex(/^01[3-9]\d{8}$/, "Must be a valid Bangladeshi phone number (e.g. 01712345678)")
  ),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  address: z.string().min(5, "Street address must be at least 5 characters"),
  destination: z.enum(["inside_dhaka", "outside_dhaka"]),
  payment_method: z.enum(["cod", "pay_now"]),
  notes: z.string().optional(),
  agreeTerms: z.boolean().refine((v) => v === true, "Please accept the Terms & Privacy Policy to place your order"),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

const DELIVERY_TAGS = [
  "Call before arrival",
  "Leave with security",
  "Deliver after 4:00 PM",
  "Gift packaging",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, updateQuantity, removeItem, replaceVariant, setIsCartOpen } = useCart();
  const { user: customerUser } = useCustomerAuth();
  const checkout = useCheckout();
  const validateCoupon = useValidateCoupon();
  const { data: storefrontConfig } = useStorefrontConfig();

  const [successOrder, setSuccessOrder] = useState<any>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>("");

  // Direct checkout isolation & state (ONLY activates when ?mode=direct is present in URL)
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [isDirectBuy, setIsDirectBuy] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.currentTarget;
    target.onerror = null;
    target.src = PLACEHOLDER_PRODUCT_SVG;
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const isDirectMode = searchParams.get("mode") === "direct";

      if (isDirectMode) {
        const directRaw = sessionStorage.getItem("stylishcase_direct_buy");
        if (directRaw) {
          try {
            const parsed = JSON.parse(directRaw);
            // Support BOTH array format (ProductCard, BundleUpsellBox, Spotlight) AND single-object format (PDP)
            const normalizedList: CartItem[] = Array.isArray(parsed)
              ? parsed.filter((entry: any) => entry && entry.product && entry.variant)
              : parsed && parsed.product && parsed.variant
              ? [parsed]
              : [];

            if (normalizedList.length > 0) {
              setCheckoutItems(normalizedList);
              setIsDirectBuy(true);
              setIsInitialized(true);
              return;
            }
          } catch {}
        }
      } else {
        // Clear stale direct-buy session so it can never hijack normal Cart Checkout
        sessionStorage.removeItem("stylishcase_direct_buy");
      }

      setCheckoutItems(items);
      setIsDirectBuy(false);
      setIsInitialized(true);
    }
  }, [items]);

  useEffect(() => {
    if (isInitialized && checkoutItems.length > 0) {
      const total = checkoutItems.reduce((acc, item) => {
        const price = Number(
          item.variant?.discount_price ||
            item.variant?.price ||
            item.product?.discount_price ||
            item.product?.base_price ||
            0
        );
        return acc + price * item.quantity;
      }, 0);

      trackFbEvent("InitiateCheckout", {
        content_ids: Array.from(new Set(checkoutItems.map((i) => String(i.product?.id || i.variant?.id)))),
        content_type: "product",
        num_items: checkoutItems.reduce((sum, i) => sum + i.quantity, 0),
        value: total,
        currency: "BDT",
      });
    }
  }, [isInitialized]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      destination: "outside_dhaka",
      payment_method: "cod",
      email: "",
      notes: "",
      agreeTerms: true,
    },
  });

  const selectedDestination = watch("destination");
  const paymentMethod = watch("payment_method");
  const notesValue = watch("notes");

  // Auto-prefill logged-in customer details if fields are empty
  useEffect(() => {
    if (!customerUser) return;
    if (!watch("name") && customerUser.name) setValue("name", customerUser.name);
    if (!watch("phone") && customerUser.phone) setValue("phone", customerUser.phone);
    if (!watch("email") && customerUser.email) setValue("email", customerUser.email);
  }, [customerUser]);

  // Dynamic calculations based strictly on checkoutItems
  const checkoutSubtotal = checkoutItems.reduce(
    (acc, it) => acc + getItemEffectivePrice(it) * it.quantity,
    0
  );

  // Dynamic Shipping Fee Calculator synced from Admin Settings
  const insideDhakaFee = Number(storefrontConfig?.shipping?.inside_dhaka_fee ?? 70);
  const outsideDhakaFee = Number(storefrontConfig?.shipping?.outside_dhaka_fee ?? 130);
  const freeShippingThreshold = Number(storefrontConfig?.shipping?.free_shipping_threshold ?? 3000);
  const isFreeShippingUnlocked = freeShippingThreshold > 0 && checkoutSubtotal >= freeShippingThreshold;
  const shippingFee = isFreeShippingUnlocked
    ? 0
    : (selectedDestination === "inside_dhaka" ? insideDhakaFee : outsideDhakaFee);
  const grandTotal = Math.max(0, checkoutSubtotal + shippingFee - (appliedPromo?.discount || 0));

  const handleApplyPromo = async () => {
    setPromoError(null);
    if (!promoCode.trim()) return;
    try {
      const res = await validateCoupon.mutateAsync({
        code: promoCode.toUpperCase(),
        cart_total: checkoutSubtotal,
      });
      setAppliedPromo(res);
    } catch (e: any) {
      setPromoError(e.response?.data?.message || "Invalid promo code");
      setAppliedPromo(null);
    }
  };

  const handleAddDeliveryTag = (tag: string) => {
    const current = notesValue || "";
    if (current.includes(tag)) return;
    const separator = current.trim() ? " | " : "";
    setValue("notes", `${current.trim()}${separator}${tag}`);
  };

  const syncDirectBuySession = (nextItems: CartItem[]) => {
    if (!isDirectBuy || typeof window === "undefined") return;
    try {
      if (nextItems.length === 0) {
        sessionStorage.removeItem("stylishcase_direct_buy");
      } else {
        sessionStorage.setItem("stylishcase_direct_buy", JSON.stringify(nextItems));
      }
    } catch {}
  };

  const handleQtyChange = (currentItem: CartItem, delta: number) => {
    const newQty = currentItem.quantity + delta;
    if (newQty < 1) return;
    const maxStock = getVariantAvailableStock(currentItem.variant);
    if (delta > 0 && maxStock !== null && maxStock > 0 && newQty > maxStock) return;
    setCheckoutItems((prev) => {
      const next = prev.map((it) =>
        it.variant.id === currentItem.variant.id ? { ...it, quantity: newQty } : it
      );
      syncDirectBuySession(next);
      return next;
    });
    if (!isDirectBuy) {
      updateQuantity(currentItem.variant.id.toString(), newQty);
    }
    if (appliedPromo) {
      setAppliedPromo(null);
      setPromoError("Cart updated — please re-apply your promo code.");
    }
  };

  const handleVariantChange = (currentItem: CartItem, newVariantId: number) => {
    const variants: any[] = Array.isArray(currentItem.product?.variants)
      ? currentItem.product.variants
      : [];
    const nextVariant = variants.find((v: any) => Number(v.id) === Number(newVariantId));
    if (!nextVariant || Number(nextVariant.id) === Number(currentItem.variant.id)) return;

    setCheckoutItems((prev) => {
      const existingSame = prev.find((it) => Number(it.variant.id) === Number(nextVariant.id));
      let next: CartItem[];
      if (existingSame) {
        // Merge quantities cleanly if buyer switches to a variant already in checkout
        next = prev
          .filter((it) => Number(it.variant.id) !== Number(currentItem.variant.id))
          .map((it) =>
            Number(it.variant.id) === Number(nextVariant.id)
              ? { ...it, quantity: it.quantity + currentItem.quantity }
              : it
          );
      } else {
        next = prev.map((it) =>
          Number(it.variant.id) === Number(currentItem.variant.id)
            ? { ...it, id: String(nextVariant.id), variant: nextVariant }
            : it
        );
      }
      syncDirectBuySession(next);
      return next;
    });

    if (!isDirectBuy) {
      replaceVariant(currentItem.variant.id.toString(), nextVariant);
    }

    if (appliedPromo) {
      setAppliedPromo(null);
      setPromoError("Selection updated — please re-apply your promo code.");
    }
  };

  const handleRemoveCheckoutItem = (variantId: number | string) => {
    setCheckoutItems((prev) => {
      const next = prev.filter((it) => it.variant.id !== variantId);
      syncDirectBuySession(next);
      return next;
    });
    if (!isDirectBuy) {
      removeItem(variantId.toString());
    }
    if (appliedPromo) {
      setAppliedPromo(null);
    }
  };

  const onSubmit = async (data: CheckoutForm) => {
    if (checkoutItems.length === 0 || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitError(null);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    try {
      const metaIds = getMetaBrowserIds();
      const payload = {
        idempotency_key: idempotencyKeyRef.current,
        guest_name: data.name,
        guest_phone: data.phone,
        guest_email: data.email || null,
        shipping_address: {
          line: data.address,
          city: data.destination === "inside_dhaka" ? "Dhaka City" : "Outside Dhaka",
          division: data.destination === "inside_dhaka" ? "Dhaka" : "Outside Dhaka",
          zone: data.destination,
        },
        notes: data.notes || null,
        payment_method: "cod",
        shipping_fee: shippingFee,
        discount_total: appliedPromo?.discount || 0,
        coupon_code: appliedPromo?.code || null,
        fbp: metaIds.fbp || null,
        fbc: metaIds.fbc || null,
        event_source_url: metaIds.event_source_url || null,
        items: checkoutItems.map((i) => ({ variant_id: i.variant.id, quantity: i.quantity })),
      };

      const res = await checkout.mutateAsync(payload);
      idempotencyKeyRef.current = "";
      setSuccessOrder(res);

      // Deduplicate Browser Pixel Purchase with Server Meta CAPI via matching eventID
      const purchaseEventId = res?.meta_event_id || (res?.id ? `order_${res.id}_purchase` : undefined);
      const purchaseValue = Number(res?.meta_event_value ?? res?.grand_total ?? grandTotal);
      trackFbEvent(
        "Purchase",
        {
          content_ids: Array.from(new Set(checkoutItems.map((i) => String(i.product?.id || i.variant?.id)))),
          content_type: "product",
          num_items: checkoutItems.reduce((sum, i) => sum + i.quantity, 0),
          value: purchaseValue,
          currency: "BDT",
          order_id: res?.order_number || res?.id,
        },
        purchaseEventId ? { eventID: purchaseEventId } : undefined
      );

      if (isDirectBuy) {
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("stylishcase_direct_buy");
        }
      } else {
        clearCart();
      }
    } catch (err: any) {
      setSubmitError(err.response?.data?.message || err.message || "Failed to place order. Please try again.");
    } finally {
      submittingRef.current = false;
    }
  };

  /* ── 1. THANK YOU / ORDER SUCCESS SCREEN ───────────────────────────────── */
  if (successOrder) {
    const realTrackingCode =
      successOrder.shipment?.tracking_number ||
      successOrder.shipment?.consignment_id ||
      successOrder.consignment_id ||
      null;
    const thankYouTitle =
      storefrontConfig?.general?.thank_you_title || "Thank You For Your Order!";
    const thankYouSubtitle =
      storefrontConfig?.general?.thank_you_subtitle ||
      "We have received your order and are preparing it for shipment.";
    const thankYouNotice =
      storefrontConfig?.general?.thank_you_notice ||
      "Estimated Delivery: 24 to 72 Hours via Steadfast Courier";
    const fbGroupLabel =
      (storefrontConfig?.general?.thank_you_fb_group_label || "").trim() ||
      "Join Our Official Facebook Community";
    const fbGroupUrl = (storefrontConfig?.general?.thank_you_fb_group_url || "").trim();

    return (
      <div className="min-h-screen bg-[#F8F7F4] py-12 px-4 sm:px-6 pb-28 md:pb-14">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Hero Success Card */}
          <div className="bg-white rounded-3xl border border-[#EAE8E2] p-8 sm:p-10 text-center shadow-[0_8px_30px_rgba(14,58,47,0.06)] space-y-4">
            <div className="h-20 w-20 rounded-3xl bg-[#E6F1ED] border border-[#0E3A2F]/15 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-10 w-10 text-[#0E3A2F]" />
            </div>

            <div>
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#E6F1ED] text-[#0E3A2F] text-xs font-bold uppercase tracking-wider mb-2">
                {successOrder.merged ? "Order Merged & Confirmed" : "Order Confirmed"}
              </span>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#12231E] tracking-tight">
                {thankYouTitle}
              </h1>
              <p className="text-sm text-[#5A6B65] mt-1.5 max-w-xl mx-auto leading-relaxed">
                {thankYouSubtitle}{" "}
                <span className="font-bold text-[#12231E]">#{successOrder.order_number}</span>
              </p>
              {successOrder.merged && (
                <div className="mt-3 mx-auto max-w-lg rounded-2xl border border-[#1D7A57]/30 bg-[#E6F1ED] px-4 py-2.5 text-xs font-semibold text-[#0E3A2F]">
                  আপনার আগের পেন্ডিং অর্ডারের সাথে নতুন প্রোডাক্টটি যুক্ত করা হয়েছে — ডেলিভারি চার্জ একবারই প্রযোজ্য হবে। (Merged into your existing pending order with a single delivery fee.)
                </div>
              )}
            </div>

            {/* Estimated Delivery Pill */}
            <div className="inline-flex items-center gap-2 bg-[#F4F3EF] border border-[#EAE8E2] px-4 py-2 rounded-full text-xs font-semibold text-[#12231E]">
              <Clock className="h-4 w-4 text-[#0E3A2F] shrink-0" />
              <span>{thankYouNotice}</span>
            </div>

            {/* Official Facebook Group CTA (conditional on Admin Settings) */}
            {fbGroupUrl && (
              <div className="pt-2 flex flex-col items-center justify-center gap-2">
                <a
                  href={fbGroupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-[#1877F2] hover:bg-[#166fe5] text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span>{fbGroupLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
                <p className="text-[11px] text-[#5A6B65]">
                  Join our community for new case drops, exclusive offers &amp; accessory updates.
                </p>
              </div>
            )}
          </div>

          {/* VISUAL ORDER STATUS TIMELINE */}
          <div className="bg-white rounded-3xl border border-[#EAE8E2] p-6 sm:p-8 space-y-4 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#5A6B65] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0E3A2F]" /> Order Progress Timeline
            </h2>

            <div className="grid grid-cols-4 gap-2 text-center pt-2">
              <div className="space-y-2">
                <div className="h-10 w-10 rounded-2xl bg-[#0E3A2F] text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-bold text-[#12231E]">1. Placed</p>
                <p className="text-[10px] text-[#1D7A57] font-semibold">Confirmed</p>
              </div>

              <div className="space-y-2">
                <div className="h-10 w-10 rounded-2xl bg-[#EFE8DC] text-[#0E3A2F] border border-[#0E3A2F]/20 flex items-center justify-center mx-auto">
                  <Clock className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-bold text-[#12231E]">2. Processing</p>
                <p className="text-[10px] text-[#5A6B65] font-semibold">Packing</p>
              </div>

              <div className="space-y-2 opacity-55">
                <div className="h-10 w-10 rounded-2xl bg-[#F3F2EE] text-[#5A6B65] flex items-center justify-center mx-auto">
                  <Truck className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-bold text-[#12231E]">3. Shipped</p>
                <p className="text-[10px] text-[#5A6B65]">Steadfast</p>
              </div>

              <div className="space-y-2 opacity-55">
                <div className="h-10 w-10 rounded-2xl bg-[#F3F2EE] text-[#5A6B65] flex items-center justify-center mx-auto">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-bold text-[#12231E]">4. Delivered</p>
                <p className="text-[10px] text-[#5A6B65]">Doorstep</p>
              </div>
            </div>
          </div>

          {/* ORDER TRACKING & COURIER CARD */}
          <div className="bg-[#0E3A2F] text-white rounded-3xl p-6 sm:p-8 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#D6E2C5]">
                  Courier Partner
                </p>
                <h3 className="text-lg font-serif font-bold mt-0.5">Steadfast Logistics Courier</h3>
                {realTrackingCode ? (
                  <p className="text-xs text-[#E4ECDC]/80 mt-0.5">
                    Consignment ID:{" "}
                    <span className="font-mono text-white font-bold">{realTrackingCode}</span>
                  </p>
                ) : (
                  <p className="text-xs text-[#E4ECDC]/80 mt-0.5">
                    Order <span className="font-mono text-white font-bold">#{successOrder.order_number}</span> confirmed — courier tracking code will appear once dispatched.
                  </p>
                )}
              </div>

              {realTrackingCode ? (
                <a
                  href={`https://steadfast.com.bd/t/${realTrackingCode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-2.5 rounded-full bg-[#D6E2C5] hover:bg-white text-[#0E3A2F] font-bold text-xs tracking-wide transition-colors flex items-center justify-center gap-1.5"
                >
                  Track Delivery <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <Link
                  href={`/track-order?order=${encodeURIComponent(successOrder.order_number || "")}`}
                  className="px-5 py-2.5 rounded-full bg-[#D6E2C5] hover:bg-white text-[#0E3A2F] font-bold text-xs tracking-wide transition-colors flex items-center justify-center gap-1.5"
                >
                  Track Order Status
                </Link>
              )}
            </div>
          </div>

          {/* ORDER DETAILS SUMMARY */}
          <div className="bg-white rounded-3xl border border-[#EAE8E2] p-6 sm:p-8 space-y-6 shadow-sm">
            <h3 className="text-base font-serif font-bold text-[#12231E] border-b border-[#EAE8E2] pb-3">
              Order Details Breakdown
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-[#F8F7F4] rounded-2xl p-4 border border-[#EAE8E2] space-y-1">
                <p className="text-[10px] font-bold text-[#5A6B65] uppercase tracking-wider">
                  Payment Method
                </p>
                <p className="font-bold text-[#12231E] text-sm">Cash on Delivery (COD)</p>
                <p className="text-[#C94A3D] font-extrabold text-lg pt-1">
                  {formatCurrency(successOrder.grand_total)}
                </p>
              </div>

              <div className="bg-[#F8F7F4] rounded-2xl p-4 border border-[#EAE8E2] space-y-1">
                <p className="text-[10px] font-bold text-[#5A6B65] uppercase tracking-wider">
                  Delivery Destination
                </p>
                <p className="font-bold text-[#12231E]">
                  {successOrder.shipping_address?.line || successOrder.guest_name}
                </p>
                <p className="text-[#5A6B65]">{successOrder.shipping_address?.city || ""}</p>
                <p className="text-[#5A6B65] font-mono">{successOrder.guest_phone}</p>
              </div>
            </div>

            {successOrder.items && successOrder.items.length > 0 && (
              <div className="space-y-3 pt-2">
                <p className="text-xs font-bold text-[#5A6B65]">
                  Items Ordered ({successOrder.items.length})
                </p>
                <div className="divide-y divide-[#EAE8E2]">
                  {successOrder.items.map((item: any, idx: number) => {
                    const variantMeta = [item.variant?.size, item.variant?.color].filter(Boolean).join(" · ");
                    const itemImgRaw =
                      item.variant?.image_url ||
                      item.variant?.product?.images?.[0]?.url ||
                      item.variant?.product?.images?.[0]?.image_url ||
                      null;
                    const itemThumb = itemImgRaw ? getImageUrl(itemImgRaw) : PLACEHOLDER_PRODUCT_SVG;
                    return (
                      <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={itemThumb}
                            alt={item.name_snapshot || "Ordered item"}
                            className="h-12 w-12 rounded-xl object-cover bg-[#F4F3EF] border border-[#EAE8E2] shrink-0"
                            onError={handleImageError}
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-[#12231E] truncate">
                              {item.name_snapshot || item.variant?.product?.name || item.product_name || item.name || "Stylish Case Item"}
                            </p>
                            <p className="text-[11px] text-[#5A6B65]">
                              {variantMeta || item.variant_details || item.sku_snapshot || "Standard"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right font-mono font-bold text-[#12231E] shrink-0">
                          {item.quantity} x {formatCurrency(item.unit_price || item.price || 0)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#EAE8E2] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowInvoiceModal(true)}
                className="w-full h-12 rounded-full flex items-center justify-center gap-2 bg-[#F8F7F4] hover:bg-[#EAE8E2] border border-[#0E3A2F]/25 text-[#0E3A2F] text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
              >
                <FileText className="h-4 w-4" /> Download / Print Invoice
              </button>
              <Link
                href="/products"
                className="w-full h-12 rounded-full flex items-center justify-center gap-2 bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold tracking-wider uppercase transition-colors"
              >
                <ShoppingBag className="h-4 w-4" /> Continue Shopping
              </Link>
            </div>
          </div>
        </div>
        <OrderInvoiceModal
          order={showInvoiceModal ? successOrder : null}
          onClose={() => setShowInvoiceModal(false)}
        />
      </div>
    );
  }

  /* ── 2. EMPTY CART / INITIALIZATION SCREEN ───────────────────────────── */
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F]" />
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-sm bg-white rounded-3xl border border-[#EAE8E2] p-8 shadow-sm">
          <div className="h-20 w-20 rounded-3xl bg-[#F4F3EF] border border-dashed border-[#D8D4C9] flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="h-9 w-9 text-[#5A6B65]/60" />
          </div>
          <h1 className="text-xl font-serif font-bold text-[#12231E] mb-2">Your order is empty</h1>
          <p className="text-sm text-[#5A6B65] mb-7">
            Add items to your bag or select a product before proceeding to checkout.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold tracking-wider uppercase transition-colors"
          >
            Browse Accessories
          </Link>
        </div>
      </div>
    );
  }

  /* ── 3. MAIN CHECKOUT 3-SECTION LAYOUT ───────────────────────────────── */
  return (
    <div className="min-h-screen bg-[#F8F7F4] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 pb-32 md:pb-16 font-sans text-[#12231E]">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* ── Header Section ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => {
                router.back();
                setTimeout(() => setIsCartOpen(true), 100);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6B65] hover:text-[#0E3A2F] mb-2 transition-colors cursor-pointer bg-transparent border-none p-0"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Bag
            </button>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold tracking-tight text-[#12231E]">
              Checkout &amp; Fast Delivery
            </h1>
            <p className="text-xs sm:text-sm text-[#5A6B65] mt-1">
              Enter your delivery address to confirm your Cash on Delivery order nationwide.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-[#E6F1ED] border border-[#0E3A2F]/15 text-[#0E3A2F] px-4 py-2 rounded-full text-xs font-semibold shrink-0 self-start sm:self-auto">
            <ShieldCheck className="w-4 h-4 text-[#0E3A2F]" />
            <span>Encrypted &amp; Verified Order Flow</span>
          </div>
        </div>

        {/* ── Main Form Layout ── */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
        >
          {/* ── LEFT COLUMN: Sections 1, 2, 3 ── */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">
            {/* ── SECTION 1: Customer & Delivery Details ── */}
            <div className="bg-white border border-[#EAE8E2] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#EAE8E2] pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#0E3A2F] text-white font-bold text-xs flex items-center justify-center">
                    1
                  </span>
                  <h2 className="text-base sm:text-lg font-serif font-bold text-[#12231E]">
                    Customer &amp; Delivery Details <span className="font-sans text-xs sm:text-sm font-semibold text-[#5A6B65]">(ক্রেতা ও ডেলিভারির তথ্য)</span>
                  </h2>
                </div>
                <span className="text-xs font-semibold text-[#C94A3D] shrink-0">* Required (আবশ্যক)</span>
              </div>

              {/* FULL NAME */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#12231E] uppercase tracking-wider block">
                  Full Name <span className="normal-case font-semibold text-[#5A6B65]">(নাম)</span> *
                </label>
                <input
                  {...register("name")}
                  className="w-full bg-[#F8F7F4] border border-[#E7E5DF] rounded-2xl px-4 py-3 text-sm text-[#12231E] placeholder:text-[#5A6B65]/60 outline-none focus:bg-white focus:border-[#0E3A2F] focus:ring-2 focus:ring-[#0E3A2F]/15 transition-all"
                  placeholder="আপনার সম্পূর্ণ নাম দিন (যেমন: তানভীর আহমেদ)"
                />
                {errors.name && (
                  <p className="text-xs font-semibold text-[#D9534F] mt-1">{errors.name.message}</p>
                )}
              </div>

              {/* PHONE & EMAIL GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#12231E] uppercase tracking-wider block">
                    Phone Number <span className="normal-case font-semibold text-[#5A6B65]">(ফোন নং)</span> *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#5A6B65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      {...register("phone")}
                      className="w-full bg-[#F8F7F4] border border-[#E7E5DF] rounded-2xl pl-10 pr-4 py-3 text-sm text-[#12231E] placeholder:text-[#5A6B65]/60 outline-none focus:bg-white focus:border-[#0E3A2F] focus:ring-2 focus:ring-[#0E3A2F]/15 transition-all"
                      placeholder="আপনার ১১ ডিজিটের মোবাইল নাম্বার দিন (01XXXXXXXXX)"
                    />
                  </div>
                  <p className="text-[11px] text-[#5A6B65]">Our team will call to confirm (কনফার্ম করতে কল করা হবে)</p>
                  {errors.phone && (
                    <p className="text-xs font-semibold text-[#D9534F] mt-1">
                      {errors.phone.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-[#12231E] uppercase tracking-wider block">
                      Email Address <span className="normal-case font-semibold text-[#5A6B65]">(ইমেইল)</span>
                    </label>
                    <span className="text-[10px] text-[#5A6B65] font-semibold uppercase">
                      Optional <span className="normal-case">(ঐচ্ছিক)</span>
                    </span>
                  </div>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#5A6B65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      {...register("email")}
                      type="email"
                      className="w-full bg-[#F8F7F4] border border-[#E7E5DF] rounded-2xl pl-10 pr-4 py-3 text-sm text-[#12231E] placeholder:text-[#5A6B65]/60 outline-none focus:bg-white focus:border-[#0E3A2F] focus:ring-2 focus:ring-[#0E3A2F]/15 transition-all"
                      placeholder="আপনার ইমেইল দিন (ঐচ্ছিক)"
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs font-semibold text-[#D9534F] mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              {/* FULL DELIVERY ADDRESS */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#12231E] uppercase tracking-wider block">
                  Full Delivery Address <span className="normal-case font-semibold text-[#5A6B65]">(সম্পূর্ণ ডেলিভারি ঠিকানা)</span> *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#5A6B65] absolute left-3.5 top-3.5" />
                  <input
                    {...register("address")}
                    className="w-full bg-[#F8F7F4] border border-[#E7E5DF] rounded-2xl pl-10 pr-4 py-3 text-sm text-[#12231E] placeholder:text-[#5A6B65]/60 outline-none focus:bg-white focus:border-[#0E3A2F] focus:ring-2 focus:ring-[#0E3A2F]/15 transition-all"
                    placeholder="আপনার সম্পূর্ণ ডেলিভারি ঠিকানা দিন (বাসা/রোড, এলাকা/থানা, জেলা)"
                  />
                </div>
                {errors.address && (
                  <p className="text-xs font-semibold text-[#D9534F] mt-1">
                    {errors.address.message}
                  </p>
                )}
              </div>

              {/* ORDER NOTES / INSTRUCTIONS */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-[#12231E] uppercase tracking-wider block">
                    Order Notes / Instructions <span className="normal-case font-semibold text-[#5A6B65]">(অতিরিক্ত নির্দেশনা)</span>
                  </label>
                  <span className="text-[10px] text-[#5A6B65] font-semibold uppercase">
                    Optional <span className="normal-case">(ঐচ্ছিক)</span>
                  </span>
                </div>
                <input
                  {...register("notes")}
                  className="w-full bg-[#F8F7F4] border border-[#E7E5DF] rounded-2xl px-4 py-3 text-sm text-[#12231E] placeholder:text-[#5A6B65]/60 outline-none focus:bg-white focus:border-[#0E3A2F] focus:ring-2 focus:ring-[#0E3A2F]/15 transition-all"
                  placeholder="বিশেষ কোনো নির্দেশনা বা ফোন মডেল নোট লিখুন (ঐচ্ছিক)"
                />
              </div>

              {/* Quick instruction tags */}
              <div className="flex flex-wrap gap-2 pt-1">
                {DELIVERY_TAGS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleAddDeliveryTag(t)}
                    className="text-[11px] font-medium bg-[#F4F3EF] hover:bg-[#E6F1ED] border border-[#E7E5DF] hover:border-[#0E3A2F]/30 rounded-full px-3.5 py-1.5 text-[#12231E] transition-colors cursor-pointer"
                  >
                    + {t}
                  </button>
                ))}
              </div>
            </div>

            {/* ── SECTION 2: Select Delivery Region ── */}
            <div className="bg-white border border-[#EAE8E2] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#EAE8E2] pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#0E3A2F] text-white font-bold text-xs flex items-center justify-center">
                    2
                  </span>
                  <h2 className="text-base sm:text-lg font-serif font-bold text-[#12231E]">
                    Select Delivery Region <span className="font-sans text-xs sm:text-sm font-semibold text-[#5A6B65]">(ডেলিভারি এলাকা)</span>
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#5A6B65]">Standard Courier Rates</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Inside Dhaka */}
                <label
                  onClick={() => setValue("destination", "inside_dhaka")}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                    selectedDestination === "inside_dhaka"
                      ? "bg-[#E6F1ED]/40 border-[#0E3A2F] shadow-sm"
                      : "bg-[#F8F7F4]/60 border-[#EAE8E2] hover:border-[#0E3A2F]/35"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        checked={selectedDestination === "inside_dhaka"}
                        onChange={() => setValue("destination", "inside_dhaka")}
                        className="w-4 h-4 accent-[#0E3A2F] focus:ring-0 cursor-pointer"
                      />
                      <div>
                        <h3 className="font-bold text-sm text-[#12231E]">Inside Dhaka <span className="text-xs font-semibold text-[#5A6B65]">(ঢাকার ভেতরে)</span></h3>
                        <p className="text-[11px] text-[#5A6B65]">Dhaka Metropolitan Area</p>
                      </div>
                    </div>
                    <span className="bg-[#0E3A2F] text-white font-bold text-xs px-2.5 py-1 rounded-full">
                      {isFreeShippingUnlocked ? "FREE" : `৳${insideDhakaFee}`}
                    </span>
                  </div>
                  <p className="text-xs text-[#5A6B65]">
                    Delivered within 24 to 48 hours directly to your doorstep.
                  </p>
                </label>

                {/* Outside Dhaka */}
                <label
                  onClick={() => setValue("destination", "outside_dhaka")}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                    selectedDestination === "outside_dhaka"
                      ? "bg-[#E6F1ED]/40 border-[#0E3A2F] shadow-sm"
                      : "bg-[#F8F7F4]/60 border-[#EAE8E2] hover:border-[#0E3A2F]/35"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        checked={selectedDestination === "outside_dhaka"}
                        onChange={() => setValue("destination", "outside_dhaka")}
                        className="w-4 h-4 accent-[#0E3A2F] focus:ring-0 cursor-pointer"
                      />
                      <div>
                        <h3 className="font-bold text-sm text-[#12231E]">Outside Dhaka <span className="text-xs font-semibold text-[#5A6B65]">(ঢাকার বাইরে)</span></h3>
                        <p className="text-[11px] text-[#5A6B65]">All Bangladesh Districts</p>
                      </div>
                    </div>
                    <span className="bg-[#0E3A2F] text-white font-bold text-xs px-2.5 py-1 rounded-full">
                      {isFreeShippingUnlocked ? "FREE" : `৳${outsideDhakaFee}`}
                    </span>
                  </div>
                  <p className="text-xs text-[#5A6B65]">
                    Delivered within 2 to 4 business days via verified express courier.
                  </p>
                </label>
              </div>
            </div>

            {/* ── SECTION 3: Select Payment Method ── */}
            <div className="bg-white border border-[#EAE8E2] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#EAE8E2] pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#0E3A2F] text-white font-bold text-xs flex items-center justify-center">
                    3
                  </span>
                  <h2 className="text-base sm:text-lg font-serif font-bold text-[#12231E]">
                    Payment Method <span className="font-sans text-xs sm:text-sm font-semibold text-[#5A6B65]">(পেমেন্ট মাধ্যম)</span>
                  </h2>
                </div>
                <span className="text-xs font-medium text-[#5A6B65]">Safe &amp; Reliable</span>
              </div>

              <label
                onClick={() => setValue("payment_method", "cod")}
                className={`p-5 rounded-2xl border-2 transition-all cursor-pointer block space-y-2 ${
                  paymentMethod === "cod"
                    ? "bg-[#E6F1ED]/40 border-[#0E3A2F] shadow-sm"
                    : "bg-[#F8F7F4]/60 border-[#EAE8E2] hover:border-[#0E3A2F]/35"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="radio"
                      checked={paymentMethod === "cod"}
                      onChange={() => setValue("payment_method", "cod")}
                      className="w-4 h-4 accent-[#0E3A2F] focus:ring-0 cursor-pointer"
                    />
                    <div className="flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-[#0E3A2F]" />
                      <span className="font-bold text-sm text-[#12231E]">
                        Cash on Delivery (COD) <span className="text-xs font-semibold text-[#5A6B65]">(পণ্য হাতে পেয়ে টাকা দিন)</span>
                      </span>
                    </div>
                  </div>
                  <span className="bg-[#E4ECDC] text-[#0E3A2F] text-[11px] font-bold px-3 py-0.5 rounded-full">
                    Most Popular
                  </span>
                </div>
                <p className="text-xs text-[#5A6B65] pl-6 leading-relaxed">
                  Pay cash directly to the delivery rider after inspecting your mobile accessories at your doorstep.
                </p>
              </label>
            </div>
          </div>

          {/* ── RIGHT COLUMN: Sticky Order Summary Card ── */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="bg-white border border-[#EAE8E2] rounded-3xl p-6 sm:p-7 shadow-[0_8px_30px_rgba(14,58,47,0.06)] sticky top-24 space-y-6">
              {/* Summary Header */}
              <div className="flex items-center justify-between border-b border-[#EAE8E2] pb-4">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-5 h-5 text-[#0E3A2F]" />
                  <h2 className="text-lg font-serif font-bold text-[#12231E]">Order Summary <span className="font-sans text-xs font-semibold text-[#5A6B65]">(অর্ডারের সারাংশ)</span></h2>
                </div>
                <span className="bg-[#E6F1ED] text-[#0E3A2F] font-bold text-xs px-3 py-1 rounded-full">
                  {checkoutItems.reduce((a, b) => a + b.quantity, 0)} Item(s)
                </span>
              </div>

              {/* Cart Items List */}
              <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                {checkoutItems.map((item, i) => {
                  const imgUrl = getVariantImage(item.variant, item.product);
                  const unitPrice = getItemEffectivePrice(item);
                  const variantMeta = formatVariantLabel(item.variant);
                  const selectableVariants: any[] = Array.isArray(item.product?.variants)
                    ? item.product.variants.filter((v: any) => v.is_active !== false)
                    : [];

                  return (
                    <div
                      key={item.variant?.id || i}
                      className="flex gap-3 bg-[#F8F7F4] p-3 rounded-2xl border border-[#EAE8E2]"
                    >
                      <img
                        src={imgUrl}
                        alt={item.product?.name}
                        className="w-16 h-16 object-cover rounded-xl shrink-0 bg-[#F7F6F2] border border-[#EAE8E2]"
                        onError={handleImageError}
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-1">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="font-semibold text-xs text-[#12231E] line-clamp-1">
                            {item.product?.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => handleRemoveCheckoutItem(item.variant.id)}
                            className="text-[#5A6B65] hover:text-[#D9534F] transition-colors p-0.5 cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Clear Selected Variant Confirmation Badge */}
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F1ED] text-[#0E3A2F] text-[10.5px] font-bold w-fit max-w-full truncate">
                          <span>Selected:</span>
                          <span className="truncate">{variantMeta}</span>
                        </div>

                        {selectableVariants.length > 1 ? (
                          <select
                            aria-label={`Select variant for ${item.product?.name}`}
                            value={item.variant?.id || ""}
                            onChange={(e) => handleVariantChange(item, Number(e.target.value))}
                            className="w-full text-[11px] font-medium bg-white border border-[#DCD8CE] rounded-lg px-2 py-1 text-[#12231E] focus:outline-none focus:border-[#0E3A2F]"
                          >
                            {selectableVariants.map((v: any) => (
                              <option key={v.id} value={v.id}>
                                {formatVariantLabel(v)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <p className="text-[11px] text-[#5A6B65]">
                            {formatCurrency(unitPrice)} · {variantMeta}
                          </p>
                        )}

                        <div className="flex justify-between items-center mt-1">
                          <div className="flex items-center gap-1.5 bg-white border border-[#E7E5DF] rounded-full px-2.5 py-0.5">
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item, -1)}
                              className="text-[#12231E] font-bold text-xs px-1 hover:text-[#0E3A2F] cursor-pointer"
                            >
                              -
                            </button>
                            <span className="font-mono font-bold text-xs text-[#12231E]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item, 1)}
                              className="text-[#12231E] font-bold text-xs px-1 hover:text-[#0E3A2F] cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                          <span className="font-bold text-xs text-[#C94A3D]">
                            {formatCurrency(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo Code Input */}
              <div className="space-y-2 pt-3 border-t border-[#EAE8E2]">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value);
                      if (promoError) setPromoError(null);
                    }}
                    placeholder="কুপন কোড থাকলে এখানে লিখুন"
                    className={`flex-1 bg-[#F8F7F4] border rounded-full px-4 py-2.5 text-xs text-[#12231E] uppercase tracking-wider outline-none transition-colors ${
                      promoError
                        ? "border-[#D9534F] bg-[#F8EAE8] text-[#12231E]"
                        : "border-[#E7E5DF] focus:border-[#0E3A2F] focus:bg-white"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={validateCoupon.isPending}
                    className="bg-[#0E3A2F] hover:bg-[#0A2B23] text-white font-semibold text-xs px-5 py-2.5 rounded-full transition-colors shrink-0 cursor-pointer"
                  >
                    {validateCoupon.isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      "Apply (প্রয়োগ)"
                    )}
                  </button>
                </div>
                {appliedPromo && (
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#1D7A57] bg-[#E6F1ED] px-3 py-1.5 rounded-full">
                    <span className="flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Code {appliedPromo.code} applied (-
                      {formatCurrency(appliedPromo.discount)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoCode("");
                        setPromoError(null);
                      }}
                      className="text-[#0E3A2F] hover:text-[#D9534F] font-bold px-1 cursor-pointer"
                      aria-label="Remove coupon"
                      title="Remove coupon"
                    >
                      ✕
                    </button>
                  </div>
                )}
                {promoError && <p className="text-xs font-semibold text-[#D9534F]">{promoError}</p>}
              </div>

              {/* Price Calculations */}
              <div className="space-y-2.5 pt-3 border-t border-[#EAE8E2] text-xs font-medium text-[#5A6B65]">
                <div className="flex justify-between">
                  <span>Items Subtotal (পণ্যের দাম)</span>
                  <span className="font-semibold text-[#12231E]">
                    {formatCurrency(checkoutSubtotal)}
                  </span>
                </div>

                {appliedPromo && (
                  <div className="flex justify-between text-[#1D7A57]">
                    <span>Coupon Discount (কুপন ছাড়)</span>
                    <span className="font-semibold">
                      -{formatCurrency(appliedPromo.discount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>
                    Delivery (ডেলিভারি চার্জ — {selectedDestination === "inside_dhaka" ? "ঢাকার ভেতরে" : "ঢাকার বাইরে"})
                  </span>
                  <span className={`font-semibold ${isFreeShippingUnlocked ? "text-[#1D7A57]" : "text-[#12231E]"}`}>
                    {isFreeShippingUnlocked ? "FREE" : formatCurrency(shippingFee)}
                  </span>
                </div>

                <div className="flex justify-between items-baseline pt-3 border-t border-[#EAE8E2]">
                  <div>
                    <span className="text-base font-serif font-bold text-[#12231E] block">
                      Grand Total <span className="font-sans text-xs font-semibold text-[#5A6B65]">(সর্বমোট)</span>
                    </span>
                    <span className="text-[10px] text-[#5A6B65] font-normal block">
                      {isFreeShippingUnlocked ? "Free nationwide delivery applied" : "Includes delivery charge"}
                    </span>
                  </div>
                  <span className="text-2xl font-extrabold text-[#C94A3D]">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Terms & Privacy Policy Consent */}
              <div className="space-y-1.5">
                <label className="flex items-start gap-2.5 text-xs text-[#465952] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    {...register("agreeTerms")}
                    className="mt-0.5 h-4 w-4 rounded accent-[#0E3A2F] cursor-pointer shrink-0"
                  />
                  <span>
                    I agree to the{" "}
                    <Link href="/terms" target="_blank" className="text-[#0E3A2F] font-semibold underline hover:text-[#0A2B23]">
                      Terms &amp; Conditions
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" target="_blank" className="text-[#0E3A2F] font-semibold underline hover:text-[#0A2B23]">
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
                {errors.agreeTerms && (
                  <p className="text-xs font-semibold text-[#D9534F]">{errors.agreeTerms.message}</p>
                )}
              </div>

              {submitError && (
                <div className="rounded-2xl border border-[#D9534F]/40 bg-[#F8EAE8] px-4 py-3 text-xs font-semibold text-[#C94A3D]">
                  {submitError}
                </div>
              )}

              {/* Primary Action Submit Button */}
              <button
                type="submit"
                disabled={checkout.isPending || checkoutItems.length === 0}
                className="w-full py-4 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white font-bold text-sm tracking-wide transition-all shadow-md active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {checkout.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Place Order (অর্ডার কনফার্ম করুন) · {formatCurrency(grandTotal)}</span>
                  </>
                )}
              </button>

              {/* Bottom Trust Badge */}
              <div className="text-center pt-2 text-[11px] text-[#5A6B65] space-y-1 border-t border-[#EAE8E2]">
                <p className="font-semibold text-[#12231E] flex items-center justify-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#1D7A57]" /> Safe &amp; Verified Cash on Delivery
                </p>
                <p>Our team will contact you directly to confirm your order.</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
