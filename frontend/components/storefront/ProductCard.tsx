"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/context/CartContext";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { Check } from "lucide-react";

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

    if (typeof window !== "undefined") {
      sessionStorage.setItem("stylishcase_direct_buy", JSON.stringify({
        id: variantToAdd.id.toString(),
        product,
        variant: variantToAdd,
        quantity: 1,
      }));
    }

    setIsCartOpen(false);
    router.push("/checkout?mode=direct");
  };

  return (
    <div className="group flex flex-col justify-between bg-white rounded-md overflow-hidden border border-neutral-100 shadow-[0_1px_6px_rgba(0,0,0,0.06)] hover:shadow-md transition-all duration-200 relative h-full">

      {/* ── Top Square Image Container ── */}
      <Link
        href={`/products/${productSlug}`}
        className="block relative aspect-square w-full overflow-hidden bg-white"
      >
        <img
          src={getImageUrl(product?.images?.[0]?.url || product?.images?.[0] || product?.primary_image)}
          alt={product?.name || "Phone Case"}
          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300 ease-out"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            target.onerror = null;
            target.src = PLACEHOLDER_PRODUCT_SVG;
          }}
        />

        {/* Top-Right Brick-Red Discount Badge (Exact Reference Match) */}
        {hasDiscount && discountPercentage > 0 && (
          <span className="absolute top-2.5 right-2.5 bg-[#c0392b] text-white text-[11px] font-semibold px-2 py-0.5 rounded-[4px] shadow-xs z-10 tracking-wide">
            {discountPercentage}% OFF
          </span>
        )}
      </Link>

      {/* ── Centered Editorial Title, Price & Dual Buttons ── */}
      <div className="px-2.5 sm:px-3.5 pt-2.5 pb-3 flex flex-col flex-1 justify-between gap-2.5">
        <Link href={`/products/${productSlug}`} className="block text-center space-y-1.5">
          {/* Centered Serif Product Title */}
          <h3
            className="font-serif text-[13.5px] sm:text-[15px] font-semibold text-neutral-900 leading-[1.35] line-clamp-2 min-h-[2.7em] tracking-tight"
            title={product?.name}
          >
            {product?.name}
          </h3>

          {/* Centered Brick-Red Current Price + Gray Strikethrough */}
          <div className="flex items-baseline justify-center gap-2 pt-0.5">
            <span className="text-[16px] sm:text-[18px] font-bold text-[#b8453a] tracking-tight">
              {formatCurrency(currentPrice)}
            </span>
            {hasDiscount && (
              <span className="text-[13px] sm:text-[14px] text-neutral-400 line-through font-normal">
                {formatCurrency(basePrice)}
              </span>
            )}
          </div>
        </Link>

        {/* ── Dual Action Buttons (Outlined Add To Cart + Forest Green Order Now) ── */}
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2 mt-auto pt-1">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isAdding}
            className="w-full py-2 px-1 rounded-[4px] border border-neutral-800 bg-white text-neutral-900 hover:bg-neutral-50 text-[11px] sm:text-xs font-serif font-semibold transition-colors cursor-pointer text-center whitespace-nowrap flex items-center justify-center gap-1"
          >
            {isAdding ? <Check className="h-3 w-3 text-emerald-600 shrink-0" /> : null}
            <span>Add To Cart</span>
          </button>

          <button
            type="button"
            onClick={handleOrderNow}
            disabled={isOrdering}
            className="w-full py-2 px-1 rounded-[4px] bg-[#1f5c35] hover:bg-[#174728] text-white text-[11px] sm:text-xs font-serif font-semibold transition-colors cursor-pointer text-center whitespace-nowrap shadow-xs flex items-center justify-center gap-1"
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
