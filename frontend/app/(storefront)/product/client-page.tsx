"use client";

import { useStorefrontProduct, useStorefrontProducts } from "@/lib/hooks/useStorefront";
import { useCart } from "@/lib/context/CartContext";
import { formatCurrency } from "@/lib/utils";
import {
  Loader2, Check, Ruler, Star, Truck, ShieldCheck,
  Heart, X, ArrowLeft, ArrowRight, MessageCircle, ShoppingBag, Zap, FileText
} from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useMemo } from "react";

// Resolve image URL — handles string, {url:...}, {resolved_url:...} shapes
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/v1\/?$/, "");
const PLACEHOLDER_IMG = "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?q=80&w=1200&auto=format&fit=crop";

function resolveImage(img: any): string {
  if (!img) return PLACEHOLDER_IMG;

  let raw = "";
  if (typeof img === "string") {
    raw = img;
  } else {
    raw = img.resolved_url || img.url || img.path || img.src || "";
  }

  if (!raw || !raw.trim()) return PLACEHOLDER_IMG;

  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;

  let path = raw;
  if (path.startsWith("/storage/")) path = path.slice("/storage/".length);
  else if (path.startsWith("storage/")) path = path.slice("storage/".length);
  else path = path.replace(/^\//, "");

  return `${API_BASE}/storage/${path}`;
}

const COLOR_MAP: Record<string, string> = {
  black: "#1a1a1a", white: "#ffffff", navy: "#1e293b", olive: "#3f4e4f",
  maroon: "#800000", beige: "#f5f5dc", grey: "#808080", gray: "#808080",
  red: "#dc2626", blue: "#2563eb", green: "#16a34a", yellow: "#ca8a04",
  pink: "#db2777", purple: "#7c3aed",
};
const colorHex = (c: string) => COLOR_MAP[c?.toLowerCase()] || "#d1d5db";

export default function ProductDetailPage() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") || "";
  const router = useRouter();
  const { data: product, isLoading } = useStorefrontProduct(slug);
  const { addItem, setIsCartOpen } = useCart();

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wishlist, setWishlist] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const sizes = useMemo(() =>
    Array.from(new Set(product?.variants?.map((v: any) => v.size).filter(Boolean) as string[])),
    [product]
  );
  const colors = useMemo(() =>
    Array.from(new Set(product?.variants?.map((v: any) => v.color).filter(Boolean) as string[])),
    [product]
  );

  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return null;
    return product.variants.find((v: any) => {
      const sizeMatch = sizes.length === 0 || v.size === selectedSize;
      const colorMatch = colors.length === 0 || v.color === selectedColor;
      return sizeMatch && colorMatch;
    }) || null;
  }, [product, selectedSize, selectedColor, sizes, colors]);

  const totalStock = (selectedVariant as any)?.stocks?.reduce((acc: number, s: any) => acc + Number(s.quantity), 0) || 0;
  const isOutOfStock = totalStock <= 0 && !!selectedVariant;
  const needsSize = sizes.length > 0 && !selectedSize;
  const needsColor = colors.length > 0 && !selectedColor;
  const canAddToCart = !needsSize && !needsColor && !isOutOfStock && (!!selectedVariant || (!sizes.length && !colors.length));

  const basePrice = (selectedVariant as any)?.price ?? product?.base_price ?? 0;
  const currentPrice = (selectedVariant as any)?.discount_price ?? product?.discount_price ?? basePrice;
  const hasDiscount = currentPrice < basePrice;
  const discountPct = hasDiscount ? Math.round((1 - currentPrice / basePrice) * 100) : 0;

  const rawImages: any[] = product?.images?.length ? product.images : [];
  const images: string[] = rawImages.length ? rawImages.map(resolveImage) : [PLACEHOLDER_IMG];

  const handleAddToCart = () => {
    if (!product) return;
    const variantToAdd = selectedVariant || (product.variants?.[0] ?? null);
    if (!variantToAdd) return;
    addItem(product, variantToAdd, quantity);
    setAdded(true);
    setIsCartOpen(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleBuyNow = () => {
    if (!product) return;
    const variantToAdd = selectedVariant || (product.variants?.[0] ?? null);
    if (!variantToAdd) return;
    addItem(product, variantToAdd, quantity);
    setIsCartOpen(false);
    router.push("/checkout");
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
    <div style={{ backgroundColor: "#DEDCFF" }} className="min-h-screen py-4 sm:py-8 md:py-10 px-3 sm:px-6 lg:px-8 text-[#050315] pb-24 md:pb-12">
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

          {/* LEFT: Image Gallery (Square container, crisp image fit) */}
          <div className="w-full">
            <div className="relative aspect-square w-full rounded-2xl bg-[#F5F4FF] overflow-hidden border border-[#C7C2F5]/40 flex items-center justify-center">
              <img
                key={activeImg}
                src={images[activeImg]}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={e => { e.currentTarget.src = PLACEHOLDER_IMG; }}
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
                    className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:bg-white transition-all z-10"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#050315]" />
                  </button>
                  <button
                    onClick={() => setActiveImg(i => (i + 1) % images.length)}
                    className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center hover:bg-white transition-all z-10"
                  >
                    <ArrowRight className="w-4 h-4 text-[#050315]" />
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
                    className={`relative w-14 h-14 sm:w-16 sm:h-16 aspect-square rounded-xl border-2 overflow-hidden bg-[#F5F4FF] shrink-0 transition-all ${
                      i === activeImg ? "border-[#050315] shadow-sm scale-105" : "border-[#C7C2F5]/50 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={src} alt={`View ${i + 1}`} className="w-full h-full object-cover" onError={e => { e.currentTarget.src = PLACEHOLDER_IMG; }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Selectors & Buy Box */}
          <div className="w-full md:sticky md:top-8">

            {/* Category / Brand Badge */}
            {(product.category?.name || product.brand) && (
              <div className="mb-2">
                <span className="inline-block bg-[#F5F4FF] text-[#57547A] border border-[#C7C2F5]/50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  {product.brand || product.category?.name}
                </span>
              </div>
            )}

            {/* Title */}
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#050315] tracking-tight leading-tight mb-2.5">
              {product.name}
            </h1>

            {/* Reviews */}
            <div className="flex items-center gap-2 mb-3.5">
              <div className="flex gap-1 text-[#050315]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-[#050315] text-[#050315]" />
                ))}
              </div>
              <span className="text-xs font-bold text-[#57547A]">(128 Reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-5 sm:mb-6">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#050315]">{formatCurrency(currentPrice)}</span>
              {hasDiscount && (
                <span className="text-base sm:text-lg text-[#57547A] line-through font-medium">{formatCurrency(basePrice)}</span>
              )}
            </div>

            {/* Color Selector */}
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
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 transition-all ${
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

            {/* Size Selector */}
            {sizes.length > 0 && (
              <div className="mb-5 sm:mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-[#050315] uppercase tracking-wider">
                    Size {needsSize && <span className="text-[#FF6F59]">*</span>}
                  </label>
                  <button
                    onClick={() => setShowSizeGuide(true)}
                    className="flex items-center gap-1 text-xs font-semibold text-[#57547A] hover:text-[#050315] underline"
                  >
                    <Ruler className="w-3.5 h-3.5" /> Size Guide
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[46px] h-10 px-3.5 rounded-xl text-xs font-bold uppercase transition-all ${
                        selectedSize === size
                          ? "bg-[#050315] text-[#DEDCFF] shadow-sm scale-[1.02]"
                          : "bg-[#F5F4FF] text-[#050315] border border-[#C7C2F5]/60 hover:border-[#050315]"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Wishlist */}
            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center border border-[#C7C2F5] rounded-xl h-11 bg-[#F5F4FF] px-2 w-32 shrink-0">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-8 h-8 flex items-center justify-center text-[#050315] font-bold text-base hover:bg-white rounded-lg transition-colors"
                >
                  −
                </button>
                <span className="flex-1 text-center font-bold text-xs sm:text-sm text-[#050315]">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="w-8 h-8 flex items-center justify-center text-[#050315] font-bold text-base hover:bg-white rounded-lg transition-colors"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => setWishlist(!wishlist)}
                className={`h-11 px-4 rounded-xl border-2 border-[#050315] flex items-center gap-2 text-xs font-bold text-[#050315] hover:bg-[#050315] hover:text-[#DEDCFF] transition-all ${
                  wishlist ? "bg-[#050315] text-[#DEDCFF]" : ""
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlist ? "fill-current" : ""}`} />
                <span>{wishlist ? "Saved" : "Wishlist"}</span>
              </button>
            </div>

            {/* Main Buy Box Buttons (Add to Cart, Buy Now, Message) */}
            <div className="space-y-3 mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={!canAddToCart}
                  className={`flex-1 h-12 rounded-xl font-extrabold uppercase tracking-wider text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                    !canAddToCart
                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                      : added
                      ? "bg-green-700 text-white"
                      : "bg-[#F5F4FF] text-[#050315] border border-[#C7C2F5] hover:bg-[#DEDCFF]"
                  }`}
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>{added ? "Added ✓" : "Add to Cart"}</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  disabled={!canAddToCart}
                  className={`flex-1 h-12 rounded-xl font-extrabold uppercase tracking-wider text-xs sm:text-sm shadow-lg transition-all flex items-center justify-center gap-2 ${
                    !canAddToCart
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-[#050315] text-[#DEDCFF] hover:bg-[#57547A] active:scale-[0.99]"
                  }`}
                >
                  <Zap className="w-4 h-4 fill-current shrink-0 text-[#FF6F59]" />
                  <span>BUY NOW</span>
                </button>
              </div>

              <a
                href={`https://wa.me/?text=${encodeURIComponent("Hi! I have a question about: " + product.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-11 rounded-xl border border-[#C7C2F5] bg-[#F5F4FF] flex items-center justify-center gap-2 text-[#050315] hover:bg-[#DEDCFF] transition-all text-xs font-bold uppercase tracking-wider"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Message Us on WhatsApp</span>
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

        {/* ── Product Description & Details Section (Below Image & SKU) ─────────── */}
        <div className="mt-10 sm:mt-14 pt-8 border-t border-[#C7C2F5]/50 space-y-6 sm:space-y-8">
          {/* Admin Panel Product Description */}
          <div className="bg-[#F5F4FF] rounded-2xl p-5 sm:p-8 border border-[#C7C2F5]/40 shadow-sm">
            <h2 className="text-base sm:text-lg font-extrabold text-[#050315] mb-3 sm:mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-[#57547A]" />
              <span>Product Description</span>
            </h2>
            <div className="text-xs sm:text-sm text-[#57547A] leading-relaxed whitespace-pre-line">
              {product.description || "No description provided for this product."}
            </div>
          </div>

          {/* Shipping & Returns Policy */}
          <div className="bg-[#F5F4FF] rounded-2xl p-5 sm:p-8 border border-[#C7C2F5]/40 shadow-sm">
            <h2 className="text-base sm:text-lg font-extrabold text-[#050315] mb-3 sm:mb-4 flex items-center gap-2">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-[#57547A]" />
              <span>Shipping & Returns Policy</span>
            </h2>
            <div className="text-xs sm:text-sm text-[#57547A] leading-relaxed space-y-2">
              <p>• Nationwide fast delivery available across Bangladesh via Steadfast Courier.</p>
              <p>• Free shipping on all orders over ৳999.</p>
              <p>• 7-day hassle-free return & replacement guarantee. Items must be unworn with original tags attached.</p>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        <div className="mt-10 sm:mt-14 pt-8 border-t border-[#C7C2F5]/50">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#050315] mb-6 text-center tracking-tight">
            You May Also Like
          </h2>
          <RelatedProducts currentSlug={slug} />
        </div>

      </div>

      {/* ── Bottom Floating Action Navbar (MOBILE ONLY — Hidden on Desktop) ──────── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 w-full z-[999] bg-white/95 backdrop-blur-md border-t border-[#C7C2F5]/60 shadow-[0_-4px_25px_rgba(5,3,21,0.12)] py-2.5 px-4">
        <div className="flex items-center gap-2.5">
          {/* 1. Message Icon Button */}
          <a
            href={`https://wa.me/?text=${encodeURIComponent("Hi! I have a question about: " + product.name)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-12 h-12 rounded-2xl border-2 border-[#C7C2F5] bg-[#F5F4FF] flex items-center justify-center text-[#050315] shrink-0"
            title="Message Us"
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
            {added ? <Check className="w-5 h-5" /> : <ShoppingBag className="w-5 h-5" />}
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#050315]/40 backdrop-blur-sm" onClick={() => setShowSizeGuide(false)} />
          <div className="relative bg-white rounded-2xl border border-[#C7C2F5] p-5 sm:p-8 max-w-lg w-full shadow-2xl">
            <button onClick={() => setShowSizeGuide(false)} className="absolute top-4 right-4 text-[#57547A] hover:text-[#050315]">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold text-[#050315] mb-6">Size Guide</h3>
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
                  <tr><td className="py-3 font-bold text-[#050315]">S</td><td className="py-3">38</td><td className="py-3">27</td><td className="py-3">16.5</td></tr>
                  <tr><td className="py-3 font-bold text-[#050315]">M</td><td className="py-3">40</td><td className="py-3">28</td><td className="py-3">17.5</td></tr>
                  <tr><td className="py-3 font-bold text-[#050315]">L</td><td className="py-3">42</td><td className="py-3">29</td><td className="py-3">18.5</td></tr>
                  <tr><td className="py-3 font-bold text-[#050315]">XL</td><td className="py-3">44</td><td className="py-3">30</td><td className="py-3">19.5</td></tr>
                </tbody>
              </table>
            </div>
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="aspect-square bg-[#F5F4FF] rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  const products = (data?.data || []).filter((p: any) => p.slug !== currentSlug).slice(0, 4);
  if (!products.length) return null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      {products.map((p: any) => {
        const price = p.discount_price ?? p.base_price ?? 0;
        const img = resolveImage(p.images?.[0]);
        return (
          <Link href={`/products/${p.slug}`} key={p.id} className="group block bg-[#F5F4FF] rounded-xl p-2.5 sm:p-3 border border-[#C7C2F5]/40 hover:shadow-md transition-all">
            <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-white mb-2 flex items-center justify-center">
              <img
                src={img}
                alt={p.name}
                className="object-cover w-full h-full"
                onError={e => { e.currentTarget.src = PLACEHOLDER_IMG; }}
              />
            </div>
            <h3 className="text-xs font-semibold text-[#050315] mb-1 truncate group-hover:text-[#57547A] transition-colors">{p.name}</h3>
            <p className="text-xs sm:text-sm font-extrabold text-[#050315]">{formatCurrency(price)}</p>
          </Link>
        );
      })}
    </div>
  );
}
