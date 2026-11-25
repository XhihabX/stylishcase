"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/context/CartContext";
import { formatCurrency, getImageUrl } from "@/lib/utils";
import { ShoppingBag, Zap, Check } from "lucide-react";

export interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addItem, setIsCartOpen } = useCart();
  const [isOrdering, setIsOrdering] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const firstVariant = product?.variants?.[0];
  const rawBase = Number(product?.base_price) || Number(firstVariant?.price) || 0;
  const rawDiscount = Number(product?.discount_price) || Number(firstVariant?.discount_price) || 0;
  const hasDiscount = rawDiscount > 0 && rawDiscount < rawBase;
  const currentPrice = hasDiscount ? rawDiscount : rawBase;
  const basePrice = rawBase;
  const discountPercentage = (hasDiscount && basePrice > 0) ? Math.round((1 - currentPrice / basePrice) * 100) : 0;

  const brandName = product?.brand || product?.sku_prefix || "PI-BLUE";
  const productSlug = product?.slug || product?.id;

  const getDefaultVariant = () => {
    return product?.variants?.[0] || {
      id: product.id,
      size: null,
      color: null,
      price: product.base_price,
      discount_price: product.discount_price,
    };
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product || isAdding) return;
    setIsAdding(true);

    const variantToAdd = getDefaultVariant();
    addItem(product, variantToAdd, 1);
    setIsCartOpen(true);

    setTimeout(() => {
      setIsAdding(false);
    }, 1200);
  };

  const handleOrderNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product || isOrdering) return;
    setIsOrdering(true);

    const variantToAdd = getDefaultVariant();

    // 1. Store as isolated direct buy in sessionStorage (preserves regular cart untouched)
    if (typeof window !== "undefined") {
      sessionStorage.setItem("stylishcase_direct_buy", JSON.stringify({
        id: variantToAdd.id.toString(),
        product,
        variant: variantToAdd,
        quantity: 1,
      }));
    }

    // 2. Suppress cart drawer and redirect directly to checkout
    setIsCartOpen(false);
    router.push("/checkout?mode=direct");
  };

  return (
    <div className="group flex flex-col justify-between bg-white rounded-xl overflow-hidden border border-neutral-200 shadow-xs hover:shadow-md hover:border-neutral-300 transition-all duration-200 relative h-full">

      {/* ── Top Image Container ── */}
      <Link
        href={`/products/${productSlug}`}
        className="block relative aspect-square w-full overflow-hidden bg-neutral-50 group-hover:bg-neutral-100 transition-colors"
      >
        <img
          src={getImageUrl(product?.images?.[0]?.url || product?.images?.[0] || product?.primary_image)}
          alt={product?.name || "Phone Case"}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300 ease-out"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            target.onerror = null;
            target.src = "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?q=80&w=600&auto=format&fit=crop";
          }}
        />

        {/* Top-Right Discount Badge (Matching Screenshot) */}
        {hasDiscount && (
          <span className="absolute top-2 right-2 bg-[#dc2626] text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded shadow-xs z-10">
            {discountPercentage}% OFF
          </span>
        )}
      </Link>

      {/* ── Product Metadata & Action Buttons ── */}
      <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-2.5">
        <div className="flex flex-col flex-1 min-w-0">
          <Link href={`/products/${productSlug}`} className="block group-hover:opacity-90">
            {/* Brand / Tag */}
            <p className="text-[10px] sm:text-[11px] font-bold text-neutral-400 tracking-wider uppercase truncate mb-1">
              {brandName}
            </p>

            {/* Product Title */}
            <h3
              className="text-xs sm:text-sm font-semibold text-neutral-900 tracking-tight line-clamp-2 leading-tight mb-2 min-h-[2rem]"
              title={product?.name}
            >
              {product?.name}
            </h3>

            {/* Price Block */}
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-base sm:text-lg font-bold text-[#dc2626] font-mono">
                {formatCurrency(currentPrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs sm:text-sm text-neutral-400 line-through font-normal font-mono">
                  {formatCurrency(basePrice)}
                </span>
              )}
            </div>
          </Link>
        </div>

        {/* ── Dual Action Buttons (Exact Reference Match) ── */}
        <div className="grid grid-cols-2 gap-2 mt-auto pt-2 border-t border-neutral-100">
          {/* Add To Cart Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAdding}
            className="w-full py-1.5 px-1 sm:px-2 rounded border border-neutral-800 bg-white text-neutral-900 hover:bg-neutral-50 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer text-center truncate flex items-center justify-center gap-1"
          >
            {isAdding ? (
              <Check className="h-3 w-3 text-emerald-600 inline" />
            ) : null}
            <span>Add To Cart</span>
          </button>

          {/* Order Now Button (Deep Green Direct 1-Click Buy) */}
          <button
            type="button"
            onClick={handleOrderNow}
            disabled={isOrdering}
            className="w-full py-1.5 px-1 sm:px-2 rounded bg-[#1a5d38] hover:bg-[#14462a] text-white text-[11px] sm:text-xs font-bold transition-colors cursor-pointer text-center truncate shadow-xs flex items-center justify-center gap-1"
          >
            {isOrdering ? (
              <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
            ) : null}
            <span>Order Now</span>
          </button>
        </div>

      </div>

    </div>
  );
}
