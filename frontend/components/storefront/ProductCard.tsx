"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/context/CartContext";
import { formatCurrency, getImageUrl, PLACEHOLDER_PANJABI_SVG } from "@/lib/utils";
import { ShoppingBag, Check, Zap, ArrowRight } from "lucide-react";

export interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addItem, setIsCartOpen } = useCart();
  const [isRedirecting, setIsRedirecting] = useState(false);

  const firstVariant = product?.variants?.[0];
  const rawBase = Number(product?.base_price) || Number(firstVariant?.price) || 0;
  const rawDiscount = Number(product?.discount_price) || Number(firstVariant?.discount_price) || 0;
  const hasDiscount = rawDiscount > 0 && rawDiscount < rawBase;
  const currentPrice = hasDiscount ? rawDiscount : rawBase;
  const basePrice = rawBase;
  const discountPercentage = (hasDiscount && basePrice > 0) ? Math.round((1 - currentPrice / basePrice) * 100) : 0;

  // Calculate total stock across variants or fallback
  const calculatedStock = product?.variants?.reduce((sum: number, v: any) => {
    const vStock = v?.stocks?.reduce((sSum: number, s: any) => sSum + (Number(s.quantity) || 0), 0) ?? 0;
    return sum + vStock;
  }, 0) ?? product?.total_stock ?? 7;

  const stock = Number(calculatedStock);
  const categoryName = product?.category?.name || "Premium Apparel";
  const productSlug = product?.slug || product?.id;

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product || isRedirecting) return;

    // Pick first variant or synthetic default variant
    const variantToAdd = product.variants?.[0] || {
      id: product.id,
      size: null,
      color: null,
      price: product.base_price,
      discount_price: product.discount_price,
    };

    // 1. Store as isolated direct buy in sessionStorage (does NOT pull or contaminate general cart)
    if (typeof window !== "undefined") {
      sessionStorage.setItem("mirfashion_direct_buy", JSON.stringify({
        id: variantToAdd.id.toString(),
        product,
        variant: variantToAdd,
        quantity: 1,
      }));
    }

    // 2. Suppress cart drawer and redirect directly to checkout in direct mode
    setIsCartOpen(false);
    setIsRedirecting(true);
    router.push("/checkout?mode=direct");
  };

  return (
    <div className="group flex flex-col justify-between bg-white rounded-3xl overflow-hidden border border-[#C7C2F5]/60 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_32px_rgba(5,3,21,0.08)] hover:-translate-y-1 transition-all duration-300 relative h-auto">
      
      {/* ── Top Edge-to-Edge Flush Image Container ── */}
      <Link
        href={`/products/${productSlug}`}
        className="block relative aspect-square w-full overflow-hidden bg-[#F5F4FF] group-hover:bg-[#ECEBFF] transition-colors"
      >
        <img
          src={getImageUrl(product?.images?.[0]?.url || product?.images?.[0] || product?.primary_image)}
          alt={product?.name || "Product"}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            if (!target.dataset.triedPortal && target.src && !target.src.includes("portal.mirfashion.mirhost.xyz") && target.src.includes("/storage/")) {
              target.dataset.triedPortal = "true";
              const cleanPart = target.src.split("/storage/")[1];
              if (cleanPart) {
                target.src = `https://portal.mirfashion.mirhost.xyz/storage/${cleanPart}`;
                return;
              }
            }
            target.onerror = null;
            target.src = PLACEHOLDER_PANJABI_SVG;
          }}
        />

        {/* Discount or New Badge */}
        {hasDiscount ? (
          <span className="absolute top-2.5 right-2.5 bg-[#FF6F59] text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm z-10">
            -{discountPercentage}%
          </span>
        ) : (
          <span className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-md px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-widest text-[#050315] uppercase shadow-sm z-10 border border-[#C7C2F5]/40">
            NEW
          </span>
        )}
      </Link>

      {/* ── Lower Padded Content & Action Area ── */}
      <div className="p-3.5 sm:p-4.5 flex flex-col flex-1 justify-between gap-3">
        {/* Product Metadata */}
        <div className="flex flex-col flex-1 min-w-0">
          <Link href={`/products/${productSlug}`} className="block group-hover:opacity-90 transition-opacity">
            {/* Product Title */}
            <h3
              style={{ color: "#050315" }}
              className="text-sm sm:text-base font-extrabold tracking-tight truncate mb-0.5"
              title={product?.name}
            >
              {product?.name}
            </h3>

            {/* Subtitle / Category */}
            <p className="text-xs text-[#57547A] font-medium truncate mb-2">
              {categoryName}
            </p>

            {/* Price Block */}
            <div className="flex items-baseline gap-2 mb-2">
              <span
                style={{ color: "#050315" }}
                className="text-base sm:text-lg font-black font-mono tracking-tight"
              >
                {formatCurrency(currentPrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-[#57547A] line-through font-medium">
                  {formatCurrency(basePrice)}
                </span>
              )}
            </div>
          </Link>

          {/* Microcopy Stock Indicator */}
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold">
            {stock > 0 && stock <= 5 ? (
              <span className="text-amber-600 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse inline-block" />
                Only {stock} left in stock!
              </span>
            ) : stock > 5 ? (
              <span className="text-emerald-700 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 inline-block" />
                In stock — Ready to ship
              </span>
            ) : (
              <span className="text-[#57547A] flex items-center gap-1">
                <Zap className="w-3 h-3 text-amber-500" />
                Custom Tailored to Order
              </span>
            )}
          </div>
        </div>

        {/* ── Full-Width Buy Now Button ── */}
        <button
          onClick={handleBuyNow}
          disabled={isRedirecting}
          style={{
            backgroundColor: "#050315",
            color: "#DEDCFF",
          }}
          className="w-full py-3 sm:py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all duration-200 shadow-sm hover:opacity-90 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 mt-auto"
        >
          {isRedirecting ? (
            <>
              <span className="w-3.5 h-3.5 border-2 border-[#DEDCFF]/30 border-t-[#DEDCFF] rounded-full animate-spin inline-block" />
              <span>Redirecting...</span>
            </>
          ) : (
            <>
              <Zap className="w-3.5 h-3.5 text-[#DEDCFF]" />
              <span>Buy Now</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#DEDCFF] ml-0.5" />
            </>
          )}
        </button>
      </div>

    </div>
  );
}
