"use client";

import { useStorefrontProduct, useStorefrontProducts, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { useCart } from "@/lib/context/CartContext";
import { formatCurrency, getImageUrl } from "@/lib/utils";
import {
  Loader2, Check, Star, Truck, ShieldCheck,
  Heart, X, ArrowLeft, ArrowRight, MessageCircle, ShoppingBag, Zap, FileText, Smartphone
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useMemo, useEffect } from "react";
import { trackFbEvent } from "@/components/storefront/FacebookPixel";
import ProductCard from "@/components/storefront/ProductCard";

function getWhatsAppUrl(phone?: string, productName?: string): string {
  let cleanPhone = (phone || "").replace(/[^0-9]/g, "");
  if (cleanPhone.startsWith("01")) {
    cleanPhone = "88" + cleanPhone;
  }
  if (!cleanPhone || cleanPhone.length < 10) {
    cleanPhone = "8801700000000";
  }

  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  const text = productName
    ? `Hi Stylish Case! I want to inquire/order: ${productName}\nLink: ${pageUrl}`
    : `Hi Stylish Case! I want to chat about phone accessories.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();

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

  const sitePhone = config?.general?.site_phone || config?.data?.general?.site_phone;

  // Extract models (stored in variant.size) and colors
  const models = useMemo(() =>
    Array.from(new Set(product?.variants?.map((v: any) => v.size).filter(Boolean) as string[])),
    [product]
  );
  const colors = useMemo(() =>
    Array.from(new Set(product?.variants?.map((v: any) => v.color).filter(Boolean) as string[])),
    [product]
  );

  // Auto-select first model & color when product loads
  useEffect(() => {
    if (models.length > 0 && !selectedSize) setSelectedSize(models[0]);
  }, [models]);
  useEffect(() => {
    if (colors.length > 0 && !selectedColor) setSelectedColor(colors[0]);
  }, [colors]);

  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return null;
    return product.variants.find((v: any) => {
      const modelMatch = models.length === 0 || v.size === selectedSize;
      const colorMatch = colors.length === 0 || v.color === selectedColor;
      return modelMatch && colorMatch;
    }) || product.variants[0] || null;
  }, [product, selectedSize, selectedColor, models, colors]);

  const totalStock = useMemo(() => {
    if (!selectedVariant) return 10;
    if (Array.isArray((selectedVariant as any).stocks)) {
      return (selectedVariant as any).stocks.reduce((acc: number, s: any) => acc + Number(s.quantity || 0), 0);
    }
    return 10;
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
  const savingsAmount = hasDiscount ? basePrice - currentPrice : 0;

  const rawImages: any[] = product?.images?.length
    ? product.images
    : (product?.primary_image ? [{ url: product.primary_image }] : []);
  const images: string[] = rawImages.length
    ? rawImages.map(img => getImageUrl(img)).filter(Boolean)
    : ["https://images.unsplash.com/photo-1578932750294-f5075e85f44a?q=80&w=600&auto=format&fit=crop"];

  const whatsappLink = getWhatsAppUrl(sitePhone, product?.name);

  const handleAddToCart = () => {
    if (!product) return;
    const variantToAdd = selectedVariant || product.variants?.[0] || {
      id: product.id,
      size: selectedSize || null,
      color: selectedColor || null,
      price: product.base_price,
      discount_price: product.discount_price,
    };

    addItem(product, variantToAdd as any, quantity);
    setAdded(true);
    setIsCartOpen(true);
    setTimeout(() => setAdded(false), 2000);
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

    if (typeof window !== "undefined") {
      sessionStorage.setItem("stylishcase_direct_buy", JSON.stringify({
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
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-800" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-6 p-4">
        <h1 className="text-xl font-bold text-neutral-900 tracking-wide uppercase">Product Not Found</h1>
        <Link href="/products" className="text-xs font-semibold border-b border-neutral-900 text-neutral-900 uppercase tracking-widest pb-1">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-4 sm:py-8 px-3 sm:px-6 lg:px-8 text-neutral-900 pb-28 md:pb-16">
      <div className="max-w-6xl mx-auto">

        {/* ── Breadcrumb Navigation ── */}
        <nav className="flex items-center gap-2 text-xs text-neutral-500 mb-4 sm:mb-6 flex-wrap">
          <Link href="/" className="hover:text-neutral-900 transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-neutral-900 transition-colors">Cases</Link>
          {product.category?.name && (
            <>
              <span>/</span>
              <span className="hover:text-neutral-900 transition-colors">{product.category.name}</span>
            </>
          )}
          <span>/</span>
          <span className="text-neutral-900 font-bold truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* ── Main Product Display Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">

          {/* LEFT: Image Gallery with Mobile Edge-to-Edge and Desktop Thumbnails */}
          <div className="w-full">
            <div className="relative aspect-square w-full rounded-2xl bg-neutral-50 overflow-hidden border border-neutral-200 flex items-center justify-center shadow-xs">
              <img
                key={activeImg}
                src={images[activeImg]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {hasDiscount && (
                <div className="absolute top-3 left-3 z-10">
                  <span className="bg-[#dc2626] text-white px-2.5 py-1 rounded text-xs font-bold tracking-wider uppercase shadow-xs">
                    -{discountPct}% OFF
                  </span>
                </div>
              )}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:bg-white z-10"
                    aria-label="Previous image"
                  >
                    <ArrowLeft className="w-4 h-4 text-neutral-900" />
                  </button>
                  <button
                    onClick={() => setActiveImg(i => (i + 1) % images.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:bg-white z-10"
                    aria-label="Next image"
                  >
                    <ArrowRight className="w-4 h-4 text-neutral-900" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {images.length > 1 && (
              <div className="flex gap-2.5 mt-3 overflow-x-auto pb-1 [scrollbar-width:none]">
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`relative w-16 h-16 rounded-xl border-2 overflow-hidden bg-neutral-50 shrink-0 transition-all ${
                      i === activeImg ? "border-[#e8590c] shadow-xs scale-105" : "border-neutral-200 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={src} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Selectors & Buy Box (Exact Reference Screenshot 4 Match) */}
          <div className="w-full space-y-4">

            {/* 1. Product Title */}
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-neutral-900 tracking-tight leading-snug">
              {product.name}
            </h1>

            {/* 2. Pricing Row with Orange Savings Pill */}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-bold text-[#dc2626] font-mono">
                {formatCurrency(currentPrice)}
              </span>
              {hasDiscount && (
                <span className="text-lg sm:text-xl text-neutral-400 line-through font-mono">
                  {formatCurrency(basePrice)}
                </span>
              )}
              {hasDiscount && (
                <span className="bg-[#e8590c] text-white text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                  Save {formatCurrency(savingsAmount)} ({discountPct}%)
                </span>
              )}
            </div>

            {/* 3. SKU Code & In Stock Availability */}
            <div className="space-y-1 text-xs sm:text-sm text-neutral-700 pt-1 pb-2 border-b border-neutral-100">
              <p>
                <span className="font-semibold text-neutral-900">Product Code:</span>{" "}
                <span className="font-mono text-neutral-600">{selectedVariant?.sku || product.sku_prefix || `SC-${product.id}`}</span>
              </p>
              <p>
                <span className="font-semibold text-neutral-900">Availability:</span>{" "}
                {isOutOfStock ? (
                  <span className="text-rose-600 font-bold">Out of Stock</span>
                ) : (
                  <span className="text-emerald-700 font-bold">In Stock</span>
                )}
              </p>
            </div>

            {/* 4. Model Selection Pills (* Model For iPhone / Device) */}
            {models.length > 0 && (
              <div className="space-y-2 pt-1">
                <label className="block text-xs sm:text-sm font-bold text-neutral-900">
                  <span className="text-[#dc2626] mr-1">*</span>Model For {product.category?.name?.includes("Samsung") ? "Samsung" : "iPhone"}
                </label>
                <div className="flex flex-wrap gap-2">
                  {models.map((model) => (
                    <button
                      key={model}
                      type="button"
                      onClick={() => setSelectedSize(model)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                        selectedSize === model
                          ? "bg-[#e8590c] text-white border-[#e8590c] shadow-xs ring-2 ring-[#e8590c]/20"
                          : "bg-white text-neutral-800 border-neutral-300 hover:border-neutral-500"
                      }`}
                    >
                      {model}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Color Option Selection Pills */}
            {colors.length > 0 && (
              <div className="space-y-2 pt-1">
                <label className="block text-xs sm:text-sm font-bold text-neutral-900">
                  <span className="text-[#dc2626] mr-1">*</span>Color Option
                </label>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                        selectedColor === color
                          ? "bg-[#e8590c] text-white border-[#e8590c] shadow-xs ring-2 ring-[#e8590c]/20"
                          : "bg-white text-neutral-800 border-neutral-300 hover:border-neutral-500"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 6. Quantity Stepper */}
            <div className="pt-2 flex items-center gap-3">
              <span className="text-xs sm:text-sm font-bold text-neutral-900">Quantity:</span>
              <div className="flex items-center border border-neutral-300 rounded-lg h-10 bg-neutral-50 px-2 w-28">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={isOutOfStock || quantity <= 1}
                  className="w-7 h-7 flex items-center justify-center font-bold text-neutral-800 hover:bg-white rounded transition-colors disabled:opacity-30"
                >
                  −
                </button>
                <span className="flex-1 text-center font-bold text-xs sm:text-sm text-neutral-900">
                  {isOutOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  disabled={isOutOfStock}
                  className="w-7 h-7 flex items-center justify-center font-bold text-neutral-800 hover:bg-white rounded transition-colors disabled:opacity-30"
                >
                  +
                </button>
              </div>
            </div>

            {/* 7. Action CTA Row Layout */}
            <div className="pt-3 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {/* Add to Cart Button */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={!canAddToCart}
                  className={`h-12 rounded-lg font-bold text-xs sm:text-sm border border-neutral-800 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    added
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : "bg-white text-neutral-900 hover:bg-neutral-50"
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{added ? "Added ✓" : "Add to Cart"}</span>
                </button>

                {/* Order Now Button (Deep Forest Green Direct Buy) */}
                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={!canAddToCart}
                  className="h-12 rounded-lg font-bold text-xs sm:text-sm bg-[#1a5d38] hover:bg-[#14462a] text-white transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                >
                  <Zap className="w-4 h-4 fill-current" />
                  <span>Order Now</span>
                </button>
              </div>

              {/* Direct WhatsApp Inquiry Button */}
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 rounded-lg border border-emerald-500/30 bg-emerald-50/50 hover:bg-emerald-100/60 flex items-center justify-center gap-2 text-emerald-800 transition-all text-xs sm:text-sm font-bold"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Order or Inquire via WhatsApp</span>
              </a>
            </div>

            {/* 8. Trust Highlights */}
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-neutral-100 text-xs text-neutral-600">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#e8590c] shrink-0" />
                <span>Fast Nationwide COD Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#e8590c] shrink-0" />
                <span>100% Precision Model Fit</span>
              </div>
            </div>

          </div>
        </div>

        {/* ── Product Description & Details Section ── */}
        <div className="mt-12 pt-8 border-t border-neutral-200 space-y-6">
          <div className="bg-neutral-50 rounded-xl p-5 sm:p-6 border border-neutral-200">
            <h2 className="text-base font-bold text-neutral-900 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#e8590c]" />
              <span>Product Specifications & Details</span>
            </h2>
            <div className="text-xs sm:text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
              {product.description || "Premium high-grade protective smartphone case with shock-absorbing corners, raised screen/camera lip, and precision cutouts."}
            </div>
          </div>

          <div className="bg-neutral-50 rounded-xl p-5 sm:p-6 border border-neutral-200">
            <h2 className="text-base font-bold text-neutral-900 mb-3 flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#e8590c]" />
              <span>Shipping & Delivery Policy</span>
            </h2>
            <div className="text-xs sm:text-sm text-neutral-700 leading-relaxed space-y-1.5">
              <p>• Fast delivery all over Bangladesh via Steadfast Courier.</p>
              <p>• Inside Dhaka: ৳70 (24–48 hours) | Outside Dhaka: ৳130 (48–72 hours).</p>
              <p>• Doorstep verification & Cash on Delivery (COD) supported.</p>
            </div>
          </div>
        </div>

        {/* ── Related Products ── */}
        <div className="mt-12 pt-8 border-t border-neutral-200">
          <h2 className="text-lg sm:text-xl font-serif font-bold text-neutral-900 mb-6 text-center">
            You May Also Like
          </h2>
          <RelatedCases currentSlug={slug} />
        </div>

      </div>

      {/* ── Bottom Floating Bar (Mobile Sticky) ── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-neutral-200 p-2.5 px-4 shadow-lg flex items-center gap-2">
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="w-11 h-11 rounded-lg border border-neutral-300 flex items-center justify-center text-neutral-800 shrink-0"
          title="WhatsApp Chat"
        >
          <MessageCircle className="w-5 h-5 text-[#25D366]" />
        </a>

        <button
          onClick={handleAddToCart}
          disabled={!canAddToCart}
          className="flex-1 h-11 rounded-lg border border-neutral-800 bg-white text-neutral-900 font-bold text-xs flex items-center justify-center gap-1"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{added ? "Added ✓" : "Add to Cart"}</span>
        </button>

        <button
          onClick={handleBuyNow}
          disabled={!canAddToCart}
          className="flex-1 h-11 rounded-lg bg-[#1a5d38] text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xs"
        >
          <Zap className="w-4 h-4 fill-current" />
          <span>Order Now</span>
        </button>
      </div>

    </div>
  );
}

function RelatedCases({ currentSlug }: { currentSlug: string }) {
  const { data, isLoading } = useStorefrontProducts();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse bg-neutral-100 rounded-xl" />
        ))}
      </div>
    );
  }

  const products = (data?.data || []).filter((p: any) => p.slug !== currentSlug).slice(0, 4);
  if (!products.length) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      {products.map((product: any) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
