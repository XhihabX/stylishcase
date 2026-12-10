"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist, useToggleWishlist } from "@/lib/hooks/useStorefront";
import { CUSTOMER_TOKEN_KEY } from "@/lib/auth-keys";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { Check, Heart, ShoppingCart, Star, Zap } from "lucide-react";

export interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addItem, setIsCartOpen } = useCart();
  const [isOrdering, setIsOrdering] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isCustomerLoggedIn, setIsCustomerLoggedIn] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsCustomerLoggedIn(!!localStorage.getItem(CUSTOMER_TOKEN_KEY));
    }
  }, []);

  const { data: wishlistItems } = useWishlist(isCustomerLoggedIn);
  const toggleWishlist = useToggleWishlist();
  const isWishlisted = useMemo(() => {
    if (!product || !Array.isArray(wishlistItems)) return false;
    return wishlistItems.some((w: any) => Number(w.id) === Number(product.id));
  }, [product, wishlistItems]);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product) return;
    if (!isCustomerLoggedIn) {
      router.push("/login");
      return;
    }
    try {
      await toggleWishlist.mutateAsync({
        product_id: product.id,
        product_variant_id: product?.variants?.[0]?.id,
      });
    } catch {
      // handled silently
    }
  };

  const firstVariant = product?.variants?.[0];
  const rawBase = Number(product?.base_price) || Number(firstVariant?.price) || 0;
  const rawDiscount = Number(product?.discount_price) || Number(firstVariant?.discount_price) || 0;
  const hasDiscount = rawDiscount > 0 && rawDiscount < rawBase;
  const currentPrice = hasDiscount ? rawDiscount : rawBase;
  const basePrice = rawBase;
  const discountPercentage =
    hasDiscount && basePrice > 0 ? Math.round((1 - currentPrice / basePrice) * 100) : 0;

  const productSlug = product?.slug || product?.id;

  const getDefaultVariant = () => {
    return (
      product?.variants?.[0] || {
        id: product.id,
        size: null,
        color: null,
        price: product.base_price,
        discount_price: product.discount_price,
      }
    );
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
      sessionStorage.setItem(
        "stylishcase_direct_buy",
        JSON.stringify({
          id: variantToAdd.id.toString(),
          product,
          variant: variantToAdd,
          quantity: 1,
        })
      );
    }

    setIsCartOpen(false);
    router.push("/checkout?mode=direct");
  };

  return (
    <div className="group editorial-card-hover flex flex-col justify-between bg-white rounded-2xl overflow-hidden border border-[#ECEAE4] shadow-[0_2px_10px_rgba(14,58,47,0.03)] hover:shadow-[0_10px_26px_rgba(14,58,47,0.08)] hover:border-[#0E3A2F]/20 relative h-full p-2.5">
      {/* ── Soft Stone Square Image Frame ── */}
      <Link
        href={`/products/${productSlug}`}
        className="block relative aspect-square w-full overflow-hidden rounded-xl bg-[#F4F3EF]"
      >
        <img
          src={getImageUrl(product?.images?.[0]?.url || product?.images?.[0] || product?.primary_image)}
          alt={product?.name || "Phone Case"}
          loading="lazy"
          decoding="async"
          className="object-cover w-full h-full editorial-img-zoom"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            target.onerror = null;
            target.src = PLACEHOLDER_PRODUCT_SVG;
          }}
        />

        {/* Top-Left Coral-Red Rounded Discount Badge */}
        {hasDiscount && discountPercentage > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-[#D9534F] text-white text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shadow-sm z-10">
            -{discountPercentage}%
          </span>
        )}

        {/* Top-Right Wishlist Heart Toggle */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all z-10 cursor-pointer ${
            isWishlisted
              ? "bg-[#D9534F] text-white"
              : "bg-white/90 text-[#5A6B65] hover:text-[#D9534F] hover:bg-white"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-current" : ""}`} />
        </button>
      </Link>

      {/* ── Product Info, Rating (only when real reviews exist), Price + Circular Forest Pine Cart Button ── */}
      <div className="pt-3 px-1 pb-1 flex flex-col flex-1 justify-between gap-2.5">
        <Link href={`/products/${productSlug}`} className="block space-y-1.5">
          <h3
            className="text-[13px] sm:text-[14px] font-semibold text-[#12231E] leading-[1.35] line-clamp-2 min-h-[2.7em] group-hover:text-[#0E3A2F] transition-colors"
            title={product?.name}
          >
            {product?.name}
          </h3>

          <div className="flex items-center gap-1 min-h-[16px]">
            {Number(product?.reviews_count || 0) > 0 && (
              <div className="flex items-center gap-0.5 text-[#F4B400] mr-1">
                {Array.from({ length: 5 }).map((_, i) => {
                  const filled = i < Math.round(Number(product?.average_rating || 5));
                  return (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${filled ? "fill-[#F4B400] text-[#F4B400]" : "text-[#D8D4C9]"}`}
                    />
                  );
                })}
                <span className="text-[10px] text-[#5A6B65] ml-0.5">({product.reviews_count})</span>
              </div>
            )}
            {product?.category?.name && (
              <span className="text-[10.5px] text-[#7B8B85] truncate">
                {product.category.name}
              </span>
            )}
          </div>
        </Link>

        <div className="space-y-2.5 mt-auto pt-1">
          {/* Price Row + Signature Deep Forest Pine Circular Add-to-Cart Button */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-1.5 min-w-0">
              <span className="text-[15px] sm:text-[17px] font-bold text-[#C94A3D] tracking-tight">
                {formatCurrency(currentPrice)}
              </span>
              {hasDiscount && (
                <span className="text-[12px] text-[#9CA3AF] line-through font-normal">
                  {formatCurrency(basePrice)}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAdding}
              title="Add to Cart"
              aria-label="Add to Cart"
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-sm ${
                isAdding
                  ? "bg-[#1D7A57] text-white"
                  : "bg-[#0E3A2F] hover:bg-[#0A2B23] text-white active:scale-95"
              }`}
            >
              {isAdding ? (
                <Check className="w-4 h-4 stroke-[2.5]" />
              ) : (
                <ShoppingCart className="w-4 h-4 stroke-[2]" />
              )}
            </button>
          </div>

          {/* Sleek 1-Click COD Order Now Pill */}
          <button
            type="button"
            onClick={handleOrderNow}
            disabled={isOrdering}
            className="w-full py-2 px-3 rounded-full bg-[#E6F1ED] hover:bg-[#0E3A2F] text-[#0E3A2F] hover:text-white text-[11.5px] font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            {isOrdering ? (
              <span className="w-3.5 h-3.5 border-2 border-current/30 border-t-current rounded-full animate-spin inline-block" />
            ) : (
              <Zap className="w-3.5 h-3.5" />
            )}
            <span>Order Now</span>
          </button>
        </div>
      </div>
    </div>
  );
}
