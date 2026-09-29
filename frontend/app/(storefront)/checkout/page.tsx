"use client";

import { useCart, CartItem } from "@/lib/context/CartContext";
import { useCheckout, useValidateCoupon, useStorefrontConfig, useStorefrontProducts } from "@/lib/hooks/useStorefront";
import { formatCurrency, getImageUrl, PLACEHOLDER_PANJABI_SVG } from "@/lib/utils";
import {
  ChevronLeft,
  CheckCircle2,
  Loader2,
  CreditCard,
  Banknote,
  Tag,
  ShoppingBag,
  ShieldCheck,
  Truck,
  MapPin,
  Clock,
  ExternalLink,
  Sparkles,
  Lock,
  Star,
  RotateCcw,
  Check,
  User,
  Phone,
  Mail,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  BadgeCheck,
  Layers,
  Trash2,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useId, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { trackFbEvent } from "@/components/storefront/FacebookPixel";

const checkoutSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().regex(/^01[3-9]\d{8}$/, "Must be a valid Bangladeshi phone number (e.g. 01712345678)"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  address: z.string().min(5, "Street address must be at least 5 characters"),
  destination: z.enum(["inside_dhaka", "outside_dhaka"]),
  payment_method: z.enum(["cod", "pay_now"]),
  notes: z.string().optional(),
  agree_terms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Terms of Service to proceed." }),
  }),
  agree_privacy: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Privacy Policy to proceed." }),
  }),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

const DELIVERY_TAGS = [
  "📞 Call before arrival",
  "🏢 Leave with security",
  "⏰ Deliver after 4:00 PM",
  "📦 Urgent gift packaging",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, setIsCartOpen } = useCart();
  const checkout = useCheckout();
  const validateCoupon = useValidateCoupon();
  const { data: storefrontConfig } = useStorefrontConfig();
  const { data: catalogResponse } = useStorefrontProducts();

  const destinationSelectId = useId();

  const [successOrder, setSuccessOrder] = useState<any>(null);
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Direct checkout isolation & state (does NOT pull general cart when user clicked Buy Now)
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [isDirectBuy, setIsDirectBuy] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [selectedAddSizes, setSelectedAddSizes] = useState<Record<string | number, string>>({});

  // Top Product Details Showcase state
  const [featuredItemIndex, setFeaturedItemIndex] = useState(0);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [showAddMoreShelf, setShowAddMoreShelf] = useState(false);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.currentTarget;
    // Tier 1: Try switching to portal API domain if URL was relative or on mirfashion.shop
    if (!target.dataset.triedPortal && target.src) {
      target.dataset.triedPortal = "true";
      if (target.src.includes("mirfashion.shop.mirhost.xyz")) {
        target.src = target.src.replace("mirfashion.shop.mirhost.xyz", "portal.mirfashion.mirhost.xyz");
        return;
      } else if (target.src.startsWith("/")) {
        target.src = `https://portal.mirfashion.mirhost.xyz${target.src}`;
        return;
      }
    }
    // Tier 2: If image fails on portal (file missing on disk) or already attempted, fallback immediately to luxury brand SVG
    target.onerror = null;
    target.src = PLACEHOLDER_PANJABI_SVG;
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const directRaw = sessionStorage.getItem("mirfashion_direct_buy");
      if (directRaw) {
        try {
          const parsed = JSON.parse(directRaw);
          if (parsed && parsed.product && parsed.variant) {
            setCheckoutItems([parsed]);
            setIsDirectBuy(true);
            setIsInitialized(true);
            return;
          }
        } catch (e) {}
      }

      setCheckoutItems(items);
      setIsDirectBuy(false);
      setIsInitialized(true);
    }
  }, [items]);

  useEffect(() => {
    if (isInitialized && checkoutItems.length > 0) {
      const total = checkoutItems.reduce((acc, item) => {
        const price = Number(item.variant?.discount_price || item.variant?.price || item.product?.discount_price || item.product?.base_price || 0);
        return acc + price * item.quantity;
      }, 0);

      trackFbEvent("InitiateCheckout", {
        content_ids: checkoutItems.map((i) => i.variant?.id || i.product?.id),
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
      agree_terms: true,
      agree_privacy: true,
    },
  });

  const selectedDestination = watch("destination");
  const paymentMethod = watch("payment_method");
  const notesValue = watch("notes");

  // Dynamic calculations based strictly on checkoutItems
  const checkoutSubtotal = checkoutItems.reduce((acc, it) => {
    const price = it.variant?.discount_price || it.variant?.price || it.product?.discount_price || it.product?.base_price || 0;
    return acc + price * it.quantity;
  }, 0);

  // Dynamic Shipping Fee Calculator: Inside Dhaka = 70 Tk, Outside Dhaka = 130 Tk
  const shippingFee = selectedDestination === "inside_dhaka" ? 70 : 130;
  const grandTotal = Math.max(0, checkoutSubtotal + shippingFee - (appliedPromo?.discount || 0));

  const handleApplyPromo = async () => {
    setPromoError(null);
    if (!promoCode.trim()) return;
    try {
      const res = await validateCoupon.mutateAsync({ code: promoCode.toUpperCase(), cart_total: checkoutSubtotal });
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

  const handleSwitchVariant = (currentItem: CartItem, newVariant: any) => {
    if (currentItem.variant.id === newVariant.id) return;
    setCheckoutItems(prev => prev.map(it => it.variant.id === currentItem.variant.id ? { ...it, variant: newVariant, id: newVariant.id.toString() } : it));
  };

  const handleQtyChange = (currentItem: CartItem, delta: number) => {
    const newQty = currentItem.quantity + delta;
    if (newQty < 1) return;
    setCheckoutItems(prev => prev.map(it => it.variant.id === currentItem.variant.id ? { ...it, quantity: newQty } : it));
  };

  const handleRemoveCheckoutItem = (variantId: number | string) => {
    setCheckoutItems(prev => prev.filter(it => it.variant.id !== variantId));
  };

  const handleAddProductToOrder = (prod: any, chosenVariant?: any) => {
    const v = chosenVariant || prod.variants?.[0] || {
      id: prod.id,
      size: null,
      color: null,
      price: prod.base_price,
      discount_price: prod.discount_price,
    };

    setCheckoutItems(prev => {
      const existing = prev.find(it => it.variant.id === v.id);
      if (existing) {
        return prev.map(it => it.variant.id === v.id ? { ...it, quantity: it.quantity + 1 } : it);
      }
      return [...prev, {
        id: v.id.toString(),
        product: prod,
        variant: v,
        quantity: 1,
      }];
    });
  };

  const handleImportSavedCart = () => {
    if (!items.length) return;
    setCheckoutItems(prev => {
      const merged = [...prev];
      for (const cartIt of items) {
        const exists = merged.some(m => m.variant.id === cartIt.variant.id);
        if (!exists) {
          merged.push(cartIt);
        }
      }
      return merged;
    });
  };

  const onSubmit = async (data: CheckoutForm) => {
    if (checkoutItems.length === 0) return;

    try {
      const payload = {
        guest_name: data.name,
        guest_phone: data.phone,
        guest_email: data.email || null,
        shipping_address: {
          line: data.address,
          city: data.destination === "inside_dhaka" ? "Dhaka City" : "Outside Dhaka",
          division: "Dhaka",
          zone: data.destination,
        },
        notes: data.notes || null,
        payment_method: "cod",
        shipping_fee: shippingFee,
        discount_total: appliedPromo?.discount || 0,
        coupon_code: appliedPromo?.code || null,
        items: checkoutItems.map((i) => ({ variant_id: i.variant.id, quantity: i.quantity })),
      };

      const res = await checkout.mutateAsync(payload);
      setSuccessOrder(res);

      trackFbEvent("Purchase", {
        content_ids: checkoutItems.map((i) => i.variant?.id || i.product?.id),
        value: grandTotal,
        currency: "BDT",
        order_id: res?.id || res?.order_number,
      });

      if (isDirectBuy) {
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("mirfashion_direct_buy");
        }
      } else {
        clearCart();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || "Failed to place order. Please try again.");
    }
  };

  /* ── 1. THANK YOU / ORDER SUCCESS SCREEN ───────────────────────────────── */
  if (successOrder) {
    const consignmentId = successOrder.shipment?.consignment_id || successOrder.consignment_id || `STEAD-${successOrder.order_number}`;
    const thankYouTitle = storefrontConfig?.general?.thank_you_title || "Thank You For Your Order!";
    const thankYouSubtitle = storefrontConfig?.general?.thank_you_subtitle || `We have received your order and are preparing it for shipment.`;
    const thankYouNotice = storefrontConfig?.general?.thank_you_notice || "Estimated Delivery: 24 to 72 Hours via Steadfast Courier";
    const thankYouSupport = storefrontConfig?.general?.thank_you_support_text || "Need urgent assistance? Reach out to our customer care team or join our community.";
    const fbGroupLabel = storefrontConfig?.general?.thank_you_fb_group_label || "Join Our Official Facebook Group";
    const fbGroupUrl = storefrontConfig?.general?.thank_you_fb_group_url || "https://facebook.com/groups/mirfashion";

    return (
      <div className="min-h-screen bg-[#F5F4FF] py-12 px-4 sm:px-6 pb-28 md:pb-12">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Hero Success Badge */}
          <div className="bg-white rounded-3xl border border-[#C7C2F5] p-8 sm:p-10 text-center shadow-lg space-y-4">
            <div className="h-20 w-20 rounded-3xl bg-emerald-50 border-2 border-emerald-300 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 animate-bounce" />
            </div>

            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
                Order Confirmed
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#050315] uppercase tracking-tight">
                {thankYouTitle}
              </h1>
              <p className="text-sm text-[#57547A] mt-1 max-w-xl mx-auto leading-relaxed">
                {thankYouSubtitle} <span className="font-extrabold text-[#050315]">#{successOrder.order_number}</span>
              </p>
            </div>

            {/* Estimated Delivery Banner */}
            <div className="inline-flex items-center gap-2 bg-[#F5F4FF] border border-[#C7C2F5] px-4 py-2 rounded-2xl text-xs font-semibold text-[#050315]">
              <Clock className="h-4 w-4 text-indigo-600 shrink-0" />
              <span>{thankYouNotice}</span>
            </div>

            {/* Official Facebook Group Community CTA Button */}
            <div className="pt-2 flex flex-col items-center justify-center gap-2">
              <a
                href={fbGroupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#1877F2] hover:bg-[#166fe5] text-white font-extrabold text-xs sm:text-sm tracking-wide shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span>{fbGroupLabel}</span>
                <ExternalLink className="w-4 h-4 opacity-80" />
              </a>
              <p className="text-[11px] text-[#57547A]">
                Join our VIP customer community for styling tips, exclusive giveaways & special releases.
              </p>
            </div>
          </div>

          {/* VISUAL ORDER STATUS TIMELINE */}
          <div className="bg-white rounded-3xl border border-[#C7C2F5] p-6 sm:p-8 space-y-4 shadow-sm">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-[#57547A] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600" /> Order Progress Timeline
            </h2>

            <div className="grid grid-cols-4 gap-2 text-center pt-2">
              <div className="space-y-2">
                <div className="h-10 w-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-extrabold text-[#050315]">1. Placed</p>
                <p className="text-[10px] text-emerald-600 font-bold">Confirmed</p>
              </div>

              <div className="space-y-2">
                <div className="h-10 w-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center mx-auto shadow-md animate-pulse">
                  <Clock className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-extrabold text-[#050315]">2. Processing</p>
                <p className="text-[10px] text-amber-600 font-bold">Packing</p>
              </div>

              <div className="space-y-2 opacity-50">
                <div className="h-10 w-10 rounded-2xl bg-gray-200 text-gray-500 flex items-center justify-center mx-auto">
                  <Truck className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-extrabold text-[#050315]">3. Shipped</p>
                <p className="text-[10px] text-gray-500">Steadfast</p>
              </div>

              <div className="space-y-2 opacity-50">
                <div className="h-10 w-10 rounded-2xl bg-gray-200 text-gray-500 flex items-center justify-center mx-auto">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-extrabold text-[#050315]">4. Delivered</p>
                <p className="text-[10px] text-gray-500">Doorstep</p>
              </div>
            </div>
          </div>

          {/* STEADFAST CONSIGNMENT & TRACKING CARD */}
          <div className="bg-gradient-to-r from-[#050315] to-[#1E1B4B] text-white rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-300">Courier Partner</p>
                <h3 className="text-lg font-extrabold">Steadfast Logistics Courier</h3>
                <p className="text-xs text-indigo-200/80 mt-0.5">Consignment ID: <span className="font-mono text-white font-bold">{consignmentId}</span></p>
              </div>

              <a
                href={`https://steadfast.com.bd/t/${consignmentId}`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 shadow-lg"
              >
                Track Delivery <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* ORDER DETAILS SUMMARY */}
          <div className="bg-white rounded-3xl border border-[#C7C2F5] p-6 sm:p-8 space-y-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-[#050315] uppercase tracking-wider border-b border-[#C7C2F5] pb-3">Order Details Breakdown</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-[#F5F4FF] rounded-2xl p-4 border border-[#C7C2F5]/60 space-y-1">
                <p className="text-[10px] font-extrabold text-[#57547A] uppercase tracking-wider">Payment Method</p>
                <p className="font-bold text-[#050315] text-sm">Cash on Delivery (COD)</p>
                <p className="text-emerald-600 font-extrabold text-lg pt-1">{formatCurrency(successOrder.grand_total)}</p>
              </div>

              <div className="bg-[#F5F4FF] rounded-2xl p-4 border border-[#C7C2F5]/60 space-y-1">
                <p className="text-[10px] font-extrabold text-[#57547A] uppercase tracking-wider">Delivery Destination</p>
                <p className="font-bold text-[#050315]">{successOrder.shipping_address?.line || successOrder.guest_name}</p>
                <p className="text-[#57547A]">{successOrder.shipping_address?.city || ""}</p>
                <p className="text-[#57547A] font-mono">{successOrder.guest_phone}</p>
              </div>
            </div>

            {/* Purchased Items List */}
            {successOrder.items && successOrder.items.length > 0 && (
              <div className="space-y-3 pt-2">
                <p className="text-xs font-bold text-[#57547A]">Items Ordered ({successOrder.items.length})</p>
                <div className="divide-y divide-[#C7C2F5]">
                  {successOrder.items.map((item: any, idx: number) => (
                    <div key={idx} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-bold text-[#050315]">{item.product_name || item.name || "Panjabi Item"}</p>
                        <p className="text-[11px] text-[#57547A]">{item.variant_details || item.size || "Standard"}</p>
                      </div>
                      <div className="text-right font-mono font-bold text-[#050315]">
                        {item.quantity} x {formatCurrency(item.unit_price || item.price || 0)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Continue Shopping CTA */}
            <div className="pt-4 border-t border-[#C7C2F5]">
              <Link
                href="/products"
                className="w-full h-14 rounded-2xl flex items-center justify-center gap-2 bg-[#050315] text-[#DEDCFF] text-xs font-extrabold tracking-widest uppercase hover:bg-[#57547A] transition-all shadow-md"
              >
                <ShoppingBag className="h-4 w-4" /> Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── 2. EMPTY CART / INITIALIZATION SCREEN ───────────────────────────── */
  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-[#F5F4FF] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#050315]" />
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#F5F4FF] flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-sm">
          <div className="h-24 w-24 rounded-3xl bg-white border-2 border-dashed border-[#C7C2F5] flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="h-10 w-10 text-[#C7C2F5]" />
          </div>
          <h1 className="text-xl font-extrabold text-[#050315] uppercase tracking-tight mb-2">Your order is empty</h1>
          <p className="text-sm text-[#57547A] mb-8">Add items to your bag or select a product before proceeding to checkout.</p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-[#050315] text-[#DEDCFF] text-xs font-extrabold tracking-widest uppercase hover:bg-[#57547A] transition-all"
          >
            Browse Panjabi Collection
          </Link>
        </div>
      </div>
    );
  }

  // Active item in the Top Product Details Showcase
  const safeFeaturedIndex = Math.min(featuredItemIndex, Math.max(0, checkoutItems.length - 1));
  const featuredItem = checkoutItems[safeFeaturedIndex] || checkoutItems[0];
  const featuredProduct = featuredItem?.product;
  const featuredVariant = featuredItem?.variant;

  // Resolve Images for Top Product Showcase (Matching PDP Gallery)
  const rawImages = (featuredProduct?.images && featuredProduct.images.length > 0)
    ? featuredProduct.images
    : ((featuredProduct as any)?.primary_image ? [{ url: (featuredProduct as any).primary_image }] : [{ url: featuredVariant?.image_url || "" }]);
  const images = rawImages.map((img: any) => getImageUrl(img?.url || img)).filter(Boolean);
  const currentPreviewImg = images[activeImgIndex] || images[0] || "";

  const currentPrice = featuredVariant?.discount_price || featuredVariant?.price || featuredProduct?.discount_price || featuredProduct?.base_price || 0;
  const basePrice = featuredVariant?.price || featuredProduct?.base_price || currentPrice;
  const hasDiscount = currentPrice < basePrice;
  const discountPercent = hasDiscount ? Math.round((1 - currentPrice / basePrice) * 100) : 0;

  // Variants list for size switcher
  const availableVariants = (featuredProduct?.variants && featuredProduct.variants.length > 0)
    ? featuredProduct.variants
    : [featuredVariant];

  // Catalog products for "Add More Products to This Order"
  const rawCatalogList = (catalogResponse as any)?.data || (Array.isArray(catalogResponse) ? catalogResponse : []);
  const availableRecommendations = (Array.isArray(rawCatalogList) ? rawCatalogList : [])
    .filter((p: any) => !checkoutItems.some((ci) => ci.product?.id === p.id))
    .slice(0, 4);

  const fc = "w-full rounded-2xl border border-[#C7C2F5] bg-white pl-11 pr-4 py-3.5 text-sm text-[#050315] outline-none focus:ring-2 focus:ring-[#050315]/15 focus:border-[#050315] transition-all placeholder:text-[#57547A]/60 shadow-xs";
  const fcErr = "w-full rounded-2xl border border-red-400 bg-red-50 pl-11 pr-4 py-3.5 text-sm text-[#050315] outline-none focus:ring-2 focus:ring-red-200 transition-all placeholder:text-red-300 shadow-xs";

  /* ── 3. MAIN CHECKOUT WITH REFERENCE 3-SECTION LAYOUT ─────────────────── */
  return (
    <div style={{ backgroundColor: "#DEDCFF" }} className="min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8 pb-32 md:pb-16 font-sans text-[#050315]">
      <div className="max-w-[1400px] mx-auto space-y-6">

        {/* ── Header Section ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button 
              onClick={() => {
                router.push("/");
                setTimeout(() => setIsCartOpen(true), 100);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#57547A] hover:text-[#050315] mb-2 uppercase tracking-wider transition-colors cursor-pointer bg-transparent border-none p-0"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Bag
            </button>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-extrabold tracking-tight text-[#050315]">
              Checkout &amp; Fast Delivery
            </h1>
            <p className="text-xs sm:text-sm text-[#57547A] font-medium mt-1">
              Please enter your delivery address to place your order with fast nationwide courier shipping.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-400 px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 self-start sm:self-auto shadow-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Encrypted &amp; Verified Order Flow</span>
          </div>
        </div>

        {/* ── Main Form Layout ── */}
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

          {/* ── LEFT COLUMN: Sections 1, 2, 3 ── */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-6">

            {/* ── SECTION 1: Customer & Delivery Details ── */}
            <div className="bg-[#F5F4FF] border border-[#C7C2F5] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#C7C2F5]/60 pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#050315] text-[#DEDCFF] font-extrabold text-xs flex items-center justify-center">1</span>
                  <h2 className="text-base sm:text-lg font-bold text-[#050315]">Customer &amp; Delivery Details</h2>
                </div>
                <span className="text-xs font-semibold text-[#FF6F59]">* Required fields</span>
              </div>

              {/* FULL NAME */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#050315] uppercase tracking-wider block">FULL NAME *</label>
                <input
                  {...register("name")}
                  className="w-full bg-white border border-[#C7C2F5] rounded-xl px-4 py-3 text-sm text-[#050315] placeholder:text-[#57547A]/60 outline-none focus:border-[#050315] focus:ring-1 focus:ring-[#050315] transition-all shadow-xs"
                  placeholder="e.g. Tanvir Ahmed"
                />
                {errors.name && <p className="text-xs font-semibold text-rose-500 mt-1">{errors.name.message}</p>}
              </div>

              {/* PHONE & EMAIL GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#050315] uppercase tracking-wider block">PHONE NUMBER *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#57547A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      {...register("phone")}
                      className="w-full bg-white border border-[#C7C2F5] rounded-xl pl-10 pr-4 py-3 text-sm text-[#050315] placeholder:text-[#57547A]/60 outline-none focus:border-[#050315] focus:ring-1 focus:ring-[#050315] transition-all shadow-xs"
                      placeholder="01XXXXXXXXX"
                    />
                  </div>
                  <p className="text-[11px] text-[#57547A] font-medium">Our agent will call to confirm</p>
                  {errors.phone && <p className="text-xs font-semibold text-rose-500 mt-1">{errors.phone.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-[#050315] uppercase tracking-wider block">EMAIL ADDRESS</label>
                    <span className="text-[10px] text-[#57547A] font-semibold uppercase">OPTIONAL</span>
                  </div>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#57547A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      {...register("email")}
                      type="email"
                      className="w-full bg-white border border-[#C7C2F5] rounded-xl pl-10 pr-4 py-3 text-sm text-[#050315] placeholder:text-[#57547A]/60 outline-none focus:border-[#050315] focus:ring-1 focus:ring-[#050315] transition-all shadow-xs"
                      placeholder="example@gmail.com"
                    />
                  </div>
                  {errors.email && <p className="text-xs font-semibold text-rose-500 mt-1">{errors.email.message}</p>}
                </div>
              </div>

              {/* FULL DELIVERY ADDRESS */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#050315] uppercase tracking-wider block">FULL DELIVERY ADDRESS *</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#57547A] absolute left-3.5 top-3.5" />
                  <input
                    {...register("address")}
                    className="w-full bg-white border border-[#C7C2F5] rounded-xl pl-10 pr-4 py-3 text-sm text-[#050315] placeholder:text-[#57547A]/60 outline-none focus:border-[#050315] focus:ring-1 focus:ring-[#050315] transition-all shadow-xs"
                    placeholder="House / Flat No., Road No., Area / Village, District"
                  />
                </div>
                {errors.address && <p className="text-xs font-semibold text-rose-500 mt-1">{errors.address.message}</p>}
              </div>

              {/* ORDER NOTES / INSTRUCTIONS */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-[#050315] uppercase tracking-wider block">ORDER NOTES / INSTRUCTIONS</label>
                  <span className="text-[10px] text-[#57547A] font-semibold uppercase">OPTIONAL</span>
                </div>
                <input
                  {...register("notes")}
                  className="w-full bg-white border border-[#C7C2F5] rounded-xl px-4 py-3 text-sm text-[#050315] placeholder:text-[#57547A]/60 outline-none focus:border-[#050315] focus:ring-1 focus:ring-[#050315] transition-all shadow-xs"
                  placeholder="e.g. Call before delivery, gate code, or specific instructions"
                />
              </div>

              {/* Quick instruction tags */}
              <div className="flex flex-wrap gap-2 pt-1">
                {DELIVERY_TAGS.map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleAddDeliveryTag(t)}
                    className="text-[11px] font-semibold bg-white hover:bg-[#DEDCFF] border border-[#C7C2F5] rounded-full px-3 py-1 text-[#050315] transition-colors cursor-pointer"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* ── SECTION 2: Select Delivery Region ── */}
            <div className="bg-[#F5F4FF] border border-[#C7C2F5] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#C7C2F5]/60 pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#050315] text-[#DEDCFF] font-extrabold text-xs flex items-center justify-center">2</span>
                  <h2 className="text-base sm:text-lg font-bold text-[#050315]">Select Delivery Region</h2>
                </div>
                <span className="text-xs font-semibold text-[#57547A]">Admin Configured Rates</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Inside Dhaka */}
                <label
                  onClick={() => setValue("destination", "inside_dhaka")}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 relative ${
                    selectedDestination === "inside_dhaka"
                      ? "bg-white border-[#050315] shadow-md"
                      : "bg-white/60 border-[#C7C2F5] hover:border-[#050315]/40"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        checked={selectedDestination === "inside_dhaka"}
                        onChange={() => setValue("destination", "inside_dhaka")}
                        className="w-4 h-4 text-[#050315] accent-[#050315] focus:ring-0 cursor-pointer"
                      />
                      <div>
                        <h3 className="font-bold text-sm text-[#050315]">Inside Dhaka</h3>
                        <p className="text-[11px] text-[#57547A] font-medium">Dhaka Metropolitan Area</p>
                      </div>
                    </div>
                    <span className="bg-[#FF6F59]/15 text-[#FF6F59] font-black text-xs px-2.5 py-1 rounded-full border border-[#FF6F59]/30">
                      ৳70
                    </span>
                  </div>
                  <p className="text-xs text-[#57547A] font-medium">
                    Delivered within 24 to 48 hours directly to your doorstep.
                  </p>
                </label>

                {/* Outside Dhaka */}
                <label
                  onClick={() => setValue("destination", "outside_dhaka")}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between space-y-3 relative ${
                    selectedDestination === "outside_dhaka"
                      ? "bg-white border-[#050315] shadow-md"
                      : "bg-white/60 border-[#C7C2F5] hover:border-[#050315]/40"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        checked={selectedDestination === "outside_dhaka"}
                        onChange={() => setValue("destination", "outside_dhaka")}
                        className="w-4 h-4 text-[#050315] accent-[#050315] focus:ring-0 cursor-pointer"
                      />
                      <div>
                        <h3 className="font-bold text-sm text-[#050315]">Outside Dhaka</h3>
                        <p className="text-[11px] text-[#57547A] font-medium">All Bangladesh Districts</p>
                      </div>
                    </div>
                    <span className="bg-[#FF6F59]/15 text-[#FF6F59] font-black text-xs px-2.5 py-1 rounded-full border border-[#FF6F59]/30">
                      ৳130
                    </span>
                  </div>
                  <p className="text-xs text-[#57547A] font-medium">
                    Delivered within 2 to 4 business days via verified express courier.
                  </p>
                </label>
              </div>
            </div>

            {/* ── SECTION 3: Select Payment Method ── */}
            <div className="bg-[#F5F4FF] border border-[#C7C2F5] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[#C7C2F5]/60 pb-4">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#050315] text-[#DEDCFF] font-extrabold text-xs flex items-center justify-center">3</span>
                  <h2 className="text-base sm:text-lg font-bold text-[#050315]">Select Payment Method</h2>
                </div>
                <span className="text-xs font-semibold text-[#57547A]">Safe &amp; Reliable</span>
              </div>

              <div className="space-y-3">
                {/* COD */}
                <label
                  onClick={() => setValue("payment_method", "cod")}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer block space-y-2 ${
                    paymentMethod === "cod"
                      ? "bg-white border-[#050315] shadow-md"
                      : "bg-white/60 border-[#C7C2F5] hover:border-[#050315]/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        checked={paymentMethod === "cod"}
                        onChange={() => setValue("payment_method", "cod")}
                        className="w-4 h-4 text-[#050315] accent-[#050315] focus:ring-0 cursor-pointer"
                      />
                      <div className="flex items-center gap-2">
                        <Banknote className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold text-sm text-[#050315]">Cash on Delivery (COD)</span>
                      </div>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                      Most Popular
                    </span>
                  </div>
                  <p className="text-xs text-[#57547A] font-medium pl-6">
                    Pay cash directly to the courier agent when inspecting and receiving your package.
                  </p>
                </label>

                {/* Pay Now (Disabled) */}
                <div className="p-5 rounded-2xl border border-[#C7C2F5]/70 bg-white/40 space-y-2 opacity-65 cursor-not-allowed select-none">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <input type="radio" disabled className="w-4 h-4 cursor-not-allowed" />
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-slate-400" />
                        <span className="font-bold text-sm text-slate-500">Pay Now (Online Card & Mobile Banking)</span>
                      </div>
                    </div>
                    <span className="bg-slate-200 text-slate-600 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Disabled / Coming Soon
                    </span>
                  </div>
                  <p className="text-xs text-[#57547A]/80 font-medium pl-6">
                    Online payment gateway (Pay Now) is currently disabled. Please select Cash on Delivery to place your order.
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* ── RIGHT COLUMN: Sticky Order Summary Card ── */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="bg-[#F5F4FF] border border-[#C7C2F5] rounded-3xl p-6 sm:p-7 shadow-lg sticky top-20 space-y-6">

              {/* Summary Header */}
              <div className="flex items-center justify-between border-b border-[#C7C2F5]/60 pb-4">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-5 h-5 text-[#050315]" />
                  <h2 className="text-lg font-bold text-[#050315]">Order Summary</h2>
                </div>
                <span className="bg-[#DEDCFF] text-[#050315] font-extrabold text-xs px-2.5 py-1 rounded-full border border-[#C7C2F5]">
                  {checkoutItems.reduce((a, b) => a + b.quantity, 0)} Item(s)
                </span>
              </div>

              {/* Cart Items List */}
              <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                {checkoutItems.map((item, i) => {
                  const imgUrl = getImageUrl(item.variant?.image_url || item.product?.images?.[0] || (item.product as any)?.image_url || (item.product as any)?.primary_image);
                  const unitPrice = item.variant?.discount_price || item.variant?.price || item.product?.discount_price || item.product?.base_price || 0;
                  const sizeLabel = item.variant?.size || "Regular";

                  return (
                    <div key={item.variant?.id || i} className="flex gap-3 bg-white p-3 rounded-2xl border border-[#C7C2F5]/70 shadow-xs">
                      <img
                        src={imgUrl}
                        alt={item.product?.name}
                        className="w-16 h-16 object-cover rounded-xl shrink-0 bg-[#DEDCFF]/40 border border-[#C7C2F5]"
                        onError={handleImageError}
                      />
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="font-bold text-xs text-[#050315] line-clamp-1">{item.product?.name}</h4>
                          <button
                            type="button"
                            onClick={() => handleRemoveCheckoutItem(item.variant.id)}
                            className="text-[#57547A] hover:text-rose-600 transition-colors p-0.5 cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-[11px] text-[#57547A] font-semibold">
                          Unit: {formatCurrency(unitPrice)} | Size: {sizeLabel}
                        </p>

                        <div className="flex justify-between items-center mt-1">
                          {/* Stepper */}
                          <div className="flex items-center gap-1.5 bg-[#F5F4FF] border border-[#C7C2F5] rounded-lg px-2 py-0.5">
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item, -1)}
                              className="text-[#050315] font-bold text-xs px-1 hover:opacity-70 cursor-pointer"
                            >
                              -
                            </button>
                            <span className="font-mono font-bold text-xs text-[#050315]">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => handleQtyChange(item, 1)}
                              className="text-[#050315] font-bold text-xs px-1 hover:opacity-70 cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                          <span className="font-mono font-extrabold text-xs text-[#050315]">
                            {formatCurrency(unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promo Code Input */}
              <div className="space-y-2 pt-2 border-t border-[#C7C2F5]/60">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={e => { setPromoCode(e.target.value); if(promoError) setPromoError(null); }}
                    placeholder="Promo Code"
                    className={`flex-1 bg-white border rounded-xl px-3.5 py-2 text-xs text-[#050315] uppercase tracking-wider outline-none transition-colors ${
                      promoError 
                        ? "border-red-400 focus:border-red-500 bg-red-50 text-red-900" 
                        : "border-[#C7C2F5] focus:border-[#050315]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={validateCoupon.isPending}
                    className="bg-[#050315] hover:bg-[#57547A] text-[#DEDCFF] font-bold text-xs px-4 py-2 rounded-xl transition-colors shrink-0 cursor-pointer"
                  >
                    {validateCoupon.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Apply"}
                  </button>
                </div>
                {appliedPromo && (
                  <p className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Code {appliedPromo.code} applied (-{formatCurrency(appliedPromo.discount)})
                  </p>
                )}
                {promoError && <p className="text-xs font-semibold text-rose-500">{promoError}</p>}
              </div>

              {/* Price Calculations */}
              <div className="space-y-2.5 pt-2 border-t border-[#C7C2F5]/60 text-xs font-semibold text-[#57547A]">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-mono text-[#050315] font-bold">{formatCurrency(checkoutSubtotal)}</span>
                </div>

                {appliedPromo && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount</span>
                    <span className="font-mono font-bold">-{formatCurrency(appliedPromo.discount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Delivery ({selectedDestination === "inside_dhaka" ? "Inside Dhaka" : "Outside Dhaka"})</span>
                  <span className="font-mono text-[#050315] font-bold">{formatCurrency(shippingFee)}</span>
                </div>

                <div className="flex justify-between items-baseline pt-3 border-t border-[#C7C2F5]">
                  <div>
                    <span className="text-base font-extrabold text-[#050315] block">Grand Total</span>
                    <span className="text-[10px] text-[#57547A] font-normal block">Includes VAT &amp; Delivery</span>
                  </div>
                  <span className="font-mono text-2xl font-black text-[#FF6F59]">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Primary Action Submit Button */}
              <button
                type="submit"
                disabled={checkout.isPending || checkoutItems.length === 0}
                className="w-full py-4 rounded-2xl bg-[#FF6F59] hover:bg-[#ff573f] text-white font-black text-sm uppercase tracking-wider transition-all shadow-lg shadow-[#FF6F59]/30 active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2"
              >
                {checkout.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Place Order • {formatCurrency(grandTotal)}</span>
                  </>
                )}
              </button>

              {/* Mandatory Checkboxes */}
              <div className="space-y-2 pt-2 border-t border-[#C7C2F5]/60 text-xs">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("agree_terms")}
                    className="mt-0.5 rounded border-[#C7C2F5] text-[#050315] focus:ring-0 cursor-pointer"
                  />
                  <span className="text-[#57547A]">
                    I agree to the{" "}
                    <Link href="/terms" target="_blank" className="underline font-bold text-[#050315]">
                      Terms of Service
                    </Link>
                  </span>
                </label>
                {errors.agree_terms && <p className="text-xs font-semibold text-rose-500">{errors.agree_terms.message}</p>}

                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register("agree_privacy")}
                    className="mt-0.5 rounded border-[#C7C2F5] text-[#050315] focus:ring-0 cursor-pointer"
                  />
                  <span className="text-[#57547A]">
                    I agree to the{" "}
                    <Link href="/privacy" target="_blank" className="underline font-bold text-[#050315]">
                      Privacy Policy
                    </Link>
                  </span>
                </label>
                {errors.agree_privacy && <p className="text-xs font-semibold text-rose-500">{errors.agree_privacy.message}</p>}
              </div>

              {/* Bottom Trust Badge */}
              <div className="text-center pt-2 text-[11px] text-[#57547A] font-medium space-y-1 border-t border-[#C7C2F5]/60">
                <p className="font-bold text-[#050315] flex items-center justify-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" /> Safe &amp; Verified Order with Cash on Delivery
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
