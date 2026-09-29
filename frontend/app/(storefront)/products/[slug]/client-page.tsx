"use client";

import { useStorefrontProduct, useStorefrontProducts, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { useCart } from "@/lib/context/CartContext";
import { formatCurrency, getImageUrl, PLACEHOLDER_PANJABI_SVG } from "@/lib/utils";
import { getApiBaseUrl } from "@/lib/api/baseUrl";
import {
  Loader2, Check, Ruler, Star, Truck, ShieldCheck,
  Heart, X, ArrowLeft, ArrowRight, MessageCircle, ShoppingBag, Zap, FileText
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useMemo, useEffect } from "react";
import { trackFbEvent } from "@/components/storefront/FacebookPixel";

function getWhatsAppUrl(phone?: string, productName?: string): string {
  let cleanPhone = (phone || "").replace(/[^0-9]/g, "");
  if (cleanPhone.startsWith("01")) {
    cleanPhone = "88" + cleanPhone;
  }
  if (!cleanPhone || cleanPhone.length < 10) {
    cleanPhone = "8801404521721"; // Official store WhatsApp inbox phone
  }

  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  const text = productName
    ? `Hi! I am interested in inquiring/ordering: ${productName}\nLink: ${pageUrl}`
    : `Hi! I would like to chat with Habib Panjabi House.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

const COLOR_MAP: Record<string, string> = {
  black: "#1a1a1a", white: "#ffffff", navy: "#1e293b", olive: "#3f4e4f",
  maroon: "#800000", beige: "#f5f5dc", grey: "#808080", gray: "#808080",
  red: "#dc2626", blue: "#2563eb", green: "#16a34a", yellow: "#ca8a04",
  pink: "#db2777", purple: "#7c3aed",
};
const colorHex = (c: string) => COLOR_MAP[c?.toLowerCase()] || "#d1d5db";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();

  // Dual slug resolution: handles both pre-rendered static params and Apache dynamic rewrite
  const [actualSlug, setActualSlug] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/\/products\/([^\/\?#]+)/);
      if (match && match[1] && match[1] !== "item") {
        return decodeURIComponent(match[1]);
      }
    }
    return (params?.slug as string) || "";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/\/products\/([^\/\?#]+)/);
      if (match && match[1] && match[1] !== "item") {
        setActualSlug(decodeURIComponent(match[1]));
      } else if (params?.slug && params.slug !== "item") {
        setActualSlug(params.slug as string);
      }
    }
  }, [params]);

  const slug = actualSlug || (params?.slug as string) || "";
  const { data: product, isLoading } = useStorefrontProduct(slug);
  const { data: config } = useStorefrontConfig();
  const { addItem, setIsCartOpen } = useCart();

  useEffect(() => {
    if (product) {
      const price = Number(product.discount_price || product.base_price || 0);
      trackFbEvent("ViewContent", {
        content_ids: [product.id],
        content_name: product.name,
        value: price,
        currency: "BDT",
      });
    }
  }, [product]);

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wishlist, setWishlist] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const sitePhone = config?.general?.site_phone || config?.data?.general?.site_phone;

  const sizeGuideData = useMemo(() => {
    if (product?.size_guide) {
      try {
        const parsed = typeof product.size_guide === "string" ? JSON.parse(product.size_guide) : product.size_guide;
        if (parsed.rows && Array.isArray(parsed.rows)) return parsed;
      } catch (e) {}
    }
    const rawDefault = config?.general?.default_size_guide || config?.data?.general?.default_size_guide;
    if (rawDefault) {
      try {
        const parsed = typeof rawDefault === "string" ? JSON.parse(rawDefault) : rawDefault;
        if (parsed.rows && Array.isArray(parsed.rows)) return parsed;
      } catch (e) {}
    }
    return {
      rows: [
        { size: "S", chest: "38", length: "27", shoulder: "16.5" },
        { size: "M", chest: "40", length: "28", shoulder: "17.5" },
        { size: "L", chest: "42", length: "29", shoulder: "18.5" },
        { size: "XL", chest: "44", length: "30", shoulder: "19.5" },
      ],
      notes: "All measurements are listed in inches."
    };
  }, [product?.size_guide, config]);

  const sizes = useMemo(() =>
    Array.from(new Set(product?.variants?.map((v: any) => v.size).filter(Boolean) as string[])),
    [product]
  );
  const colors = useMemo(() =>
    Array.from(new Set(product?.variants?.map((v: any) => v.color).filter(Boolean) as string[])),
    [product]
  );

  // Auto-select first size & color when product loads
  useEffect(() => {
    if (sizes.length > 0 && !selectedSize) setSelectedSize(sizes[0]);
  }, [sizes]);
  useEffect(() => {
    if (colors.length > 0 && !selectedColor) setSelectedColor(colors[0]);
  }, [colors]);

  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return null;
    return product.variants.find((v: any) => {
      const sizeMatch = sizes.length === 0 || v.size === selectedSize;
      const colorMatch = colors.length === 0 || v.color === selectedColor;
      return sizeMatch && colorMatch;
    }) || product.variants[0] || null;
  }, [product, selectedSize, selectedColor, sizes, colors]);

  const getSizeStock = (size: string) => {
    if (!product?.variants?.length) return 0;
    const variant = product.variants.find((v: any) => {
      const colorMatch = colors.length === 0 || v.color === selectedColor;
      return v.size === size && colorMatch;
    });
    if (!variant || !Array.isArray((variant as any).stocks)) return 0;
    return (variant as any).stocks.reduce((acc: number, s: any) => acc + Number(s.quantity || 0), 0);
  };

  const totalStock = useMemo(() => {
    if (!selectedVariant) return 0;
    if (Array.isArray((selectedVariant as any).stocks)) {
      return (selectedVariant as any).stocks.reduce((acc: number, s: any) => acc + Number(s.quantity || 0), 0);
    }
    return 0;
  }, [selectedVariant]);

  const isOutOfStock = totalStock <= 0;
  const canAddToCart = !isOutOfStock;

  const rawVariantPrice = Number((selectedVariant as any)?.price) || 0;
  const rawVariantDiscount = Number((selectedVariant as any)?.discount_price) || 0;
  const rawProductBase = Number(product?.base_price) || 0;
  const rawProductDiscount = Number(product?.discount_price) || 0;

  const basePrice = rawVariantPrice > 0 ? rawVariantPrice : rawProductBase;
  const activeDiscount = rawVariantDiscount > 0 ? rawVariantDiscount : (rawProductDiscount > 0 ? rawProductDiscount : 0);
  const hasDiscount = activeDiscount > 0 && activeDiscount < basePrice;
  const currentPrice = hasDiscount ? activeDiscount : basePrice;
  const discountPct = (hasDiscount && basePrice > 0) ? Math.round((1 - currentPrice / basePrice) * 100) : 0;

  const rawImages: any[] = product?.images?.length
    ? product.images
    : (product?.primary_image ? [{ url: product.primary_image }] : []);
  const images: string[] = rawImages.length
    ? rawImages.map(img => getImageUrl(img)).filter(Boolean)
    : (product?.primary_image ? [getImageUrl(product.primary_image)] : [PLACEHOLDER_PANJABI_SVG]);

  const whatsappLink = getWhatsAppUrl(sitePhone, product?.name);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    const target = e.currentTarget;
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
    target.onerror = null;
    target.src = PLACEHOLDER_PANJABI_SVG;
  };

  const handleAddToCart = () => {
    if (!product) return;
    const variantToAdd = selectedVariant || product.variants?.[0] || null;
    if (!variantToAdd) {
      const synthetic = { id: product.id, size: null, color: null, price: product.base_price, discount_price: product.discount_price };
      addItem(product, synthetic as any, quantity);
      setAdded(true);
      setIsCartOpen(true);
      setTimeout(() => setAdded(false), 2500);
      return;
    }
    addItem(product, variantToAdd, quantity);
    setAdded(true);
    setIsCartOpen(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleBuyNow = () => {
    if (!product) return;
    const variantToAdd = selectedVariant || product.variants?.[0] || {
      id: product.id,
      size: selectedSize || null,
      color: selectedColor || null,
      price: product.base_price,
      discount_price: product.discount_price,
    };

    // 1. Store as isolated direct buy in sessionStorage (does NOT pull or contaminate general cart)
    if (typeof window !== "undefined") {
      sessionStorage.setItem("mirfashion_direct_buy", JSON.stringify({
        id: variantToAdd.id.toString(),
        product,
        variant: variantToAdd,
        quantity,
      }));
    }

    setIsCartOpen(false);
    router.push("/checkout?mode=direct");
  };

  if (isLoading) {
    return (
      <div style={{ backgroundColor: "#DEDCFF" }} className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#050315]" />
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ backgroundColor: "#DEDCFF" }} className="min-h-screen flex flex-col items-center justify-center gap-6">
        <h1 className="text-xl font-bold text-[#050315] tracking-widest uppercase">Product Not Found</h1>
        <Link href="/products" className="text-xs font-semibold border-b border-[#050315] text-[#050315] hover:text-[#57547A] uppercase tracking-widest pb-1 transition-colors">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: "#DEDCFF" }} className="min-h-screen py-4 sm:py-8 md:py-10 px-3 sm:px-6 lg:px-8 text-[#050315] pb-28 md:pb-12">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-7 md:p-10 shadow-sm border border-[#C7C2F5]/50">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold text-[#57547A] mb-4 sm:mb-6 flex-wrap">
          <Link href="/" className="hover:text-[#050315] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#050315] transition-colors">Products</Link>
          {product.category?.name && (
            <>
              <span>/</span>
              <span className="hover:text-[#050315] transition-colors">{product.category.name}</span>
            </>
          )}
          <span>/</span>
          <span className="text-[#050315] font-bold truncate max-w-[160px] sm:max-w-[240px]">{product.name}</span>
        </nav>

        {/* Main Grid: Image Gallery & Top Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-start">

          {/* LEFT: Image Gallery (Flush edges on mobile with thumbnails below) */}
          <div className="w-full">
            <div className="relative aspect-square -mx-4 sm:mx-0 w-[calc(100%+2rem)] sm:w-full rounded-none sm:rounded-2xl bg-[#F5F4FF] overflow-hidden border-y sm:border border-[#C7C2F5]/40 flex items-center justify-center">
              <img
                key={activeImg}
                src={images[activeImg]}
                alt={product.name}
                onError={handleImageError}
                className="w-full h-full object-cover"
              />
              {hasDiscount && (
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10">
                  <span className="bg-[#FF6F59] text-white px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-extrabold tracking-wider uppercase shadow-sm">
                    -{discountPct}% OFF
                  </span>
                </div>
              )}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                    className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:bg-white transition-all z-10 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#050315]" />
                  </button>
                  <button
                    onClick={() => setActiveImg(i => (i + 1) % images.length)}
                    className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:bg-white transition-all z-10 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4 text-[#050315]" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip Displayed Below Main Image */}
            {images.length > 1 && (
              <div className="flex gap-2.5 mt-3 overflow-x-auto pb-1 px-1 sm:px-0 [scrollbar-width:none]">
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`relative w-14 h-14 sm:w-16 sm:h-16 aspect-square rounded-xl border-2 overflow-hidden bg-[#F5F4FF] shrink-0 transition-all cursor-pointer ${
                      i === activeImg ? "border-[#050315] shadow-sm scale-105" : "border-[#C7C2F5]/50 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={src} alt={`View ${i + 1}`} onError={handleImageError} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Selectors & Buy Box */}
          <div className="w-full md:sticky md:top-8">

            {/* 1. Brand/Vendor tag */}
            {(product.brand || product.category?.name) && (
              <div className="mb-2">
                <span className="inline-block bg-[#F5F4FF] text-[#57547A] border border-[#C7C2F5]/50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  {product.brand || product.category?.name || "Mirfashion"}
                </span>
              </div>
            )}

            {/* 2. Product Title */}
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#050315] tracking-tight leading-tight mb-2.5">
              {product.name}
            </h1>

            {/* 3. Rating / Reviews */}
            <div className="flex items-center gap-2 mb-3.5">
              <div className="flex gap-1 text-[#050315]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-[#050315] text-[#050315]" />
                ))}
              </div>
              <span className="text-xs font-bold text-[#57547A]">(128 Verified Reviews)</span>
            </div>

            {/* 4. Price */}
            <div className="flex items-baseline gap-3 mb-5 sm:mb-6">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#050315] font-mono">{formatCurrency(currentPrice)}</span>
              {hasDiscount && (
                <span className="text-base sm:text-lg text-[#57547A] line-through font-medium font-mono">{formatCurrency(basePrice)}</span>
              )}
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                Cash on Delivery Available
              </span>
            </div>

            {/* Color Selector (if variants have color) */}
            {colors.length > 0 && (
              <div className="mb-4 sm:mb-5">
                <label className="block text-xs font-bold text-[#050315] uppercase tracking-wider mb-2">
                  Color: <span className="text-[#57547A] font-normal capitalize">{selectedColor || "Select Color"}</span>
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      title={color}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 transition-all cursor-pointer ${
                        selectedColor === color
                          ? "ring-2 ring-[#050315] ring-offset-2 scale-110 border-transparent"
                          : "border-[#C7C2F5] hover:border-[#050315]"
                      }`}
                      style={{ backgroundColor: colorHex(color) }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 5. Size Selector & Size Guide Link */}
            {sizes.length > 0 && (
              <div className="mb-5 sm:mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-[#050315] uppercase tracking-wider">
                    Size Selector
                  </label>
                  <button
                    onClick={() => setShowSizeGuide(true)}
                    className="flex items-center gap-1 text-xs font-semibold text-[#57547A] hover:text-[#050315] underline cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" /> Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map(size => {
                    const stockForSize = getSizeStock(size);
                    const isSizeOutOfStock = stockForSize <= 0;
                    
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`relative min-w-[46px] h-10 px-3.5 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                          selectedSize === size
                            ? "bg-[#050315] text-[#DEDCFF] shadow-sm scale-[1.02]"
                            : "bg-[#F5F4FF] text-[#050315] border border-[#C7C2F5]/60 hover:border-[#050315]"
                        } ${isSizeOutOfStock ? "opacity-50 overflow-hidden" : ""}`}
                      >
                        {size}
                        {isSizeOutOfStock && (
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-full h-[1.5px] bg-red-500/60 rotate-[-15deg] absolute transform origin-center shadow-sm"></div>
                            <span className="sr-only">Out of Stock</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 6. Stock Availability Badge */}
            <div className="mb-4">
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-bold uppercase tracking-wider border border-rose-200">
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" /> Out of Stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider border border-emerald-200">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" /> In Stock ({totalStock} available)
                </span>
              )}
            </div>

            {/* 7. Quantity Selector */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center border border-[#C7C2F5] rounded-xl h-11 bg-[#F5F4FF] px-2 w-32 shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={isOutOfStock || quantity <= 1}
                  className="w-8 h-8 flex items-center justify-center text-[#050315] font-bold text-base hover:bg-white rounded-lg transition-colors disabled:opacity-30 cursor-pointer"
                >
                  −
                </button>
                <span className="flex-1 text-center font-bold text-xs sm:text-sm text-[#050315]">
                  {isOutOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => (q < totalStock ? q + 1 : q))}
                  disabled={isOutOfStock || quantity >= totalStock}
                  className="w-8 h-8 flex items-center justify-center text-[#050315] font-bold text-base hover:bg-white rounded-lg transition-colors disabled:opacity-30 cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => setWishlist(!wishlist)}
                className={`h-11 px-4 rounded-xl border-2 border-[#050315] flex items-center gap-2 text-xs font-bold text-[#050315] hover:bg-[#050315] hover:text-[#DEDCFF] transition-all cursor-pointer ${
                  wishlist ? "bg-[#050315] text-[#DEDCFF]" : ""
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlist ? "fill-current" : ""}`} />
                <span>{wishlist ? "Saved" : "Wishlist"}</span>
              </button>
            </div>

            {/* 8. Call-to-Action (CTA) Row Layout */}
            {/* Top Row (Split 50/50): [ Add to Cart ] | [ Buy Now ] */}
            {/* Bottom Row (Full Width): [ Message us on WhatsApp ] */}
            <div className="space-y-3 mb-6">
              <div className="grid grid-cols-2 gap-3 w-full">
                <button
                  onClick={handleAddToCart}
                  disabled={!canAddToCart}
                  className={`h-12 sm:h-13 rounded-xl font-extrabold uppercase tracking-wider text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    !canAddToCart
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : added
                      ? "bg-green-700 text-white"
                      : "bg-[#F5F4FF] text-[#050315] border border-[#C7C2F5] hover:bg-[#DEDCFF] active:scale-[0.98]"
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>{added ? "Added ✓" : "Add to Cart"}</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={!canAddToCart}
                  className={`h-12 sm:h-13 rounded-xl font-extrabold uppercase tracking-wider text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    !canAddToCart
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-[#050315] text-[#DEDCFF] hover:bg-[#57547A] active:scale-[0.98]"
                  }`}
                >
                  <Zap className="w-4 h-4 fill-current shrink-0 text-[#FF6F59]" />
                  <span>BUY NOW</span>
                </button>
              </div>

              {/* Bottom Row: Full Width WhatsApp Button */}
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 rounded-xl border border-[#C7C2F5] bg-[#F5F4FF] hover:bg-[#DEDCFF] flex items-center justify-center gap-2 text-[#050315] transition-all text-xs sm:text-sm font-bold uppercase tracking-wider shadow-xs cursor-pointer active:scale-[0.99]"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Message us on WhatsApp</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 gap-2.5 p-3.5 sm:p-4 bg-[#F5F4FF] rounded-xl border border-[#C7C2F5]/40">
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-[#050315]">
                <Truck className="w-4 h-4 text-[#57547A] shrink-0" />
                <span>Fast Nationwide Shipping</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-[#050315]">
                <ShieldCheck className="w-4 h-4 text-[#57547A] shrink-0" />
                <span>100% Genuine Quality</span>
              </div>
            </div>

          </div>
        </div>

        {/* ── Product Description & Details Section ─────────── */}
        <div className="mt-10 sm:mt-14 pt-8 border-t border-[#C7C2F5]/50 space-y-6 sm:space-y-8">
          {/* Admin Panel Product Description */}
          <div className="bg-[#F5F4FF] rounded-2xl p-5 sm:p-8 border border-[#C7C2F5]/40 shadow-sm overflow-hidden">
            <h2 className="text-base sm:text-lg font-extrabold text-[#050315] mb-3 sm:mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-[#57547A]" />
              <span>Product Description</span>
            </h2>
            <div className="text-xs sm:text-sm text-[#57547A] leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere] max-w-full overflow-x-auto">
              {product.description || "No description provided for this product."}
            </div>
          </div>

          {/* Dynamic Shipping & Returns Policy (Editable from Admin Panel) */}
          <div className="bg-[#F5F4FF] rounded-2xl p-5 sm:p-8 border border-[#C7C2F5]/40 shadow-sm">
            <h2 className="text-base sm:text-lg font-extrabold text-[#050315] mb-3 sm:mb-4 flex items-center gap-2">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-[#57547A]" />
              <span>Shipping & Returns Policy</span>
            </h2>
            {config?.general?.shipping_return_policy || config?.data?.general?.shipping_return_policy ? (
              <div className="text-xs sm:text-sm text-[#57547A] leading-relaxed whitespace-pre-line break-words">
                {config?.general?.shipping_return_policy || config?.data?.general?.shipping_return_policy}
              </div>
            ) : (
              <div className="text-xs sm:text-sm text-[#57547A] leading-relaxed space-y-2">
                <p>• Nationwide fast delivery available across Bangladesh via Steadfast Courier.</p>
                <p>• Delivery Charges: Outside Dhaka ৳130 (48–72 hrs) | Inside Dhaka ৳70 (24–48 hrs).</p>
                <p>• 7-day hassle-free return & replacement guarantee. Items must be unworn with original tags attached.</p>
              </div>
            )}
          </div>
        </div>

        {/* Related Products Section */}
        <div className="mt-10 sm:mt-14 pt-8 border-t border-[#C7C2F5]/50">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#050315] mb-6 text-center tracking-tight font-serif-brand uppercase">
            You May Also Like
          </h2>
          <RelatedProducts currentSlug={slug} />
        </div>

      </div>

      {/* ── Bottom Floating Action Navbar (ALWAYS VISIBLE ON MOBILE) ──────── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 w-full z-[9999] bg-white/95 backdrop-blur-md border-t border-[#C7C2F5]/60 shadow-[0_-4px_25px_rgba(5,3,21,0.15)] py-2.5 px-4 pb-[calc(env(safe-area-inset-bottom)+0.625rem)]">
        <div className="flex items-center gap-2.5">
          {/* 1. Direct Inbox Message Icon Button */}
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 rounded-2xl border-2 border-[#C7C2F5] bg-[#F5F4FF] flex items-center justify-center text-[#050315] shrink-0"
            title="Message Us on WhatsApp"
          >
            <MessageCircle className="w-5 h-5 text-[#25D366]" />
          </a>

          {/* 2. Add to Cart Icon Button */}
          <button
            onClick={handleAddToCart}
            disabled={!canAddToCart}
            className={`w-12 h-12 rounded-2xl border-2 transition-all flex items-center justify-center shrink-0 ${
              !canAddToCart
                ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                : added
                ? "bg-green-700 border-green-700 text-white"
                : "bg-[#F5F4FF] border-[#C7C2F5] text-[#050315]"
            }`}
            title="Add to Cart"
          >
            {added ? <Check className="w-5 h-5 text-white" /> : <ShoppingBag className="w-5 h-5 text-[#050315]" />}
          </button>

          {/* 3. Buy Now Button */}
          <button
            onClick={handleBuyNow}
            disabled={!canAddToCart}
            className={`flex-1 h-12 rounded-2xl font-extrabold uppercase tracking-wider text-xs shadow-lg transition-all flex items-center justify-center gap-2 ${
              !canAddToCart
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-[#050315] text-[#DEDCFF] active:scale-[0.99]"
            }`}
          >
            <Zap className="w-4 h-4 fill-current shrink-0 text-[#FF6F59]" />
            <span>BUY NOW</span>
          </button>
        </div>
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#050315]/40 backdrop-blur-sm" onClick={() => setShowSizeGuide(false)} />
          <div className="relative bg-white rounded-2xl border border-[#C7C2F5] p-5 sm:p-8 max-w-lg w-full shadow-2xl">
            <button onClick={() => setShowSizeGuide(false)} className="absolute top-4 right-4 text-[#57547A] hover:text-[#050315]">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-[#050315] mb-4">Size Guide</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#050315] uppercase tracking-wider font-bold text-[#050315]">
                    <th className="pb-3">Size</th>
                    <th className="pb-3">Chest (in)</th>
                    <th className="pb-3">Length (in)</th>
                    <th className="pb-3">Shoulder (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C7C2F5]/50 text-[#57547A]">
                  {sizeGuideData.rows?.map((row: any, idx: number) => (
                    <tr key={idx}>
                      <td className="py-3 font-bold text-[#050315] uppercase">{row.size}</td>
                      <td className="py-3">{row.chest}</td>
                      <td className="py-3">{row.length}</td>
                      <td className="py-3">{row.shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {sizeGuideData.notes && (
              <p className="text-[11px] text-[#57547A] mt-4 pt-3 border-t border-[#C7C2F5]/40 italic">
                * {sizeGuideData.notes}
              </p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

function RelatedProducts({ currentSlug }: { currentSlug: string }) {
  const { data, isLoading } = useStorefrontProducts();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex flex-col space-y-3">
            <div className="aspect-square animate-pulse bg-[#C7C2F5] rounded-2xl" />
            <div className="h-3.5 w-2/3 animate-pulse bg-[#C7C2F5] rounded-md" />
            <div className="h-3.5 w-1/3 animate-pulse bg-[#C7C2F5] rounded-md" />
          </div>
        ))}
      </div>
    );
  }

  const products = (data?.data || []).filter((p: any) => p.slug !== currentSlug).slice(0, 12);
  if (!products.length) return null;

  return (
    <div className="storefront-grid" data-rows="1">
      {products.map((product: any) => {
        const currentPrice = product.discount_price ?? product.base_price ?? 0;
        const basePrice = product.base_price ?? 0;
        const hasDiscount = currentPrice < basePrice;
        const discountPercentage = hasDiscount ? Math.round((1 - currentPrice / basePrice) * 100) : 0;
        const rawImg = product.images?.find((i: any) => i.is_primary)?.url || product.images?.[0]?.url || product.primary_image || "";
        const img = getImageUrl(rawImg);

        return (
          <div
            key={product.id}
            className="group flex flex-col bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 overflow-hidden border border-[#C7C2F5]/40"
          >
            {/* Image — true 1:1 square matching homepage */}
            <Link href={`/products/${product.slug}`} className="block relative aspect-square w-full overflow-hidden bg-[#F5F4FF] shrink-0">
              {img ? (
                <img
                  src={img}
                  alt={product.name}
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (!target.dataset.triedFallback && target.src) {
                      target.dataset.triedFallback = "true";
                      if (target.src.includes("mirfashion.shop.mirhost.xyz")) {
                        target.src = target.src.replace("mirfashion.shop.mirhost.xyz", "portal.mirfashion.mirhost.xyz");
                      } else if (target.src.startsWith("/")) {
                        target.src = `https://portal.mirfashion.mirhost.xyz${target.src}`;
                      }
                    }
                  }}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-xs">No Photo</div>
              )}
              {hasDiscount ? (
                <span className="absolute top-2.5 right-2.5 bg-[#FF6F59] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm z-10">
                  -{discountPercentage}%
                </span>
              ) : (
                <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded text-[8px] sm:text-[9px] font-extrabold tracking-widest text-[#050315] uppercase shadow-sm z-10">
                  NEW
                </span>
              )}
            </Link>

            {/* Info matching homepage card */}
            <div className="p-3 sm:p-4 flex flex-col flex-1 min-w-0 w-full">
              <Link href={`/products/${product.slug}`} className="block flex-1 min-w-0 w-full">
                <h3 style={{ color: "#050315" }} className="text-xs sm:text-sm font-bold tracking-wide mb-1 truncate group-hover:text-[#57547A] transition-colors w-full">
                  {product.name}
                </h3>
                <div className="flex items-center gap-1.5 mb-3">
                  <p style={{ color: "#050315" }} className="text-sm sm:text-base font-extrabold">{formatCurrency(currentPrice)}</p>
                  {hasDiscount && (
                    <span className="text-[10px] text-[#57547A] line-through font-medium">
                      {formatCurrency(basePrice)}
                    </span>
                  )}
                </div>
              </Link>
              <Link
                href={`/products/${product.slug}`}
                style={{ backgroundColor: "#050315", color: "#DEDCFF" }}
                className="w-full py-2.5 mt-auto text-[10px] sm:text-xs font-extrabold tracking-wider uppercase hover:bg-[#57547A] transition-all rounded-xl shadow-sm text-center block"
              >
                BUY NOW
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
