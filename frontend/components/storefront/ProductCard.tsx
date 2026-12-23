"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo } from "react";
import { useCart } from "@/lib/context/CartContext";
import { useWishlist, useToggleWishlist } from "@/lib/hooks/useStorefront";
import { CUSTOMER_TOKEN_KEY } from "@/lib/auth-keys";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { Check, Heart, ShoppingBag, Star, Zap } from "lucide-react";

export interface ProductCardProps {
  product: any;
}

function resolveColorDot(colorName: string): string {
  const c = (colorName || "").toLowerCase().trim();
  if (c.includes("pine") || c.includes("forest") || c.includes("emerald") || c.includes("dark green")) return "#0E3A2F";
  if (c.includes("mint") || c.includes("sage") || c.includes("pistachio") || c.includes("light green")) return "#7FB09C";
  if (c.includes("olive") || c.includes("army") || c.includes("moss") || c.includes("green")) return "#3D6B4F";
  if (c.includes("matte black") || c.includes("jet black") || c.includes("obsidian") || c.includes("black")) return "#15181B";
  if (c.includes("midnight") || c.includes("graphite") || c.includes("charcoal") || c.includes("space gray") || c.includes("space grey")) return "#2F3640";
  if (c.includes("navy") || c.includes("deep blue") || c.includes("dark blue") || c.includes("cobalt")) return "#1B365D";
  if (c.includes("sky") || c.includes("ice") || c.includes("sierra") || c.includes("baby blue") || c.includes("light blue")) return "#7FB3D5";
  if (c.includes("teal") || c.includes("cyan") || c.includes("turquoise") || c.includes("aqua")) return "#1E847F";
  if (c.includes("blue") || c.includes("ultramarine") || c.includes("royal")) return "#2B59C3";
  if (c.includes("desert") || c.includes("sand") || c.includes("champagne") || c.includes("gold") || c.includes("beige") || c.includes("cream")) return "#CBB089";
  if (c.includes("starlight") || c.includes("ivory") || c.includes("pearl") || c.includes("off white") || c.includes("white")) return "#F3F1EC";
  if (c.includes("bronze") || c.includes("copper") || c.includes("caramel") || c.includes("tan") || c.includes("camel")) return "#A66A3E";
  if (c.includes("brown") || c.includes("coffee") || c.includes("chocolate") || c.includes("mocha") || c.includes("leather")) return "#6B4423";
  if (c.includes("orange") || c.includes("tangerine") || c.includes("terracotta") || c.includes("apricot")) return "#D96B27";
  if (c.includes("yellow") || c.includes("mustard") || c.includes("lemon") || c.includes("amber")) return "#E5B43B";
  if (c.includes("maroon") || c.includes("burgundy") || c.includes("wine") || c.includes("dark red")) return "#722230";
  if (c.includes("coral") || c.includes("crimson") || c.includes("red")) return "#C83E3B";
  if (c.includes("rose") || c.includes("blush") || c.includes("pink") || c.includes("peach")) return "#D895A1";
  if (c.includes("magenta") || c.includes("fuchsia") || c.includes("hot pink")) return "#B8337A";
  if (c.includes("lavender") || c.includes("lilac") || c.includes("light purple")) return "#A992C9";
  if (c.includes("purple") || c.includes("violet") || c.includes("plum") || c.includes("indigo")) return "#5C467A";
  if (c.includes("silver") || c.includes("natural titanium") || c.includes("light gray") || c.includes("light grey")) return "#C4C8CC";
  if (c.includes("titanium") || c.includes("gray") || c.includes("grey") || c.includes("ash") || c.includes("smoke")) return "#7F868D";
  if (c.includes("clear") || c.includes("transparent") || c.includes("crystal")) return "#E8ECEF";
  return "#5A6B65";
}

function getVariantColorName(v: any): string | null {
  if (!v) return null;
  if (v.color && String(v.color).trim()) return String(v.color).trim();
  if (v.attributes && typeof v.attributes === "object" && !Array.isArray(v.attributes)) {
    for (const [k, val] of Object.entries(v.attributes)) {
      if (/colou?r|কালার/i.test(String(k)) && String(val ?? "").trim()) {
        return String(val).trim();
      }
    }
  }
  return null;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { addItem, setIsCartOpen } = useCart();
  const [isOrdering, setIsOrdering] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isCustomerLoggedIn, setIsCustomerLoggedIn] = useState(false);
  const [guestWishlisted, setGuestWishlisted] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsCustomerLoggedIn(!!localStorage.getItem(CUSTOMER_TOKEN_KEY));
      const syncGuestWishlist = () => {
        try {
          const raw = localStorage.getItem("stylishcase_guest_wishlist");
          const list = raw ? JSON.parse(raw) : [];
          if (Array.isArray(list)) {
            setGuestWishlisted(list.some((p: any) => Number(p?.id) === Number(product?.id)));
          }
        } catch {
          setGuestWishlisted(false);
        }
      };
      syncGuestWishlist();
      window.addEventListener("stylishcase-wishlist-change", syncGuestWishlist);
      return () => window.removeEventListener("stylishcase-wishlist-change", syncGuestWishlist);
    }
  }, [product?.id]);

  const { data: wishlistItems } = useWishlist(isCustomerLoggedIn);
  const toggleWishlist = useToggleWishlist();
  const isWishlisted = useMemo(() => {
    if (!product) return false;
    if (isCustomerLoggedIn) {
      if (!Array.isArray(wishlistItems)) return false;
      return wishlistItems.some((w: any) => Number(w.id) === Number(product.id));
    }
    return guestWishlisted;
  }, [product, wishlistItems, isCustomerLoggedIn, guestWishlisted]);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product) return;
    if (!isCustomerLoggedIn) {
      try {
        const raw = localStorage.getItem("stylishcase_guest_wishlist");
        const list: any[] = raw ? JSON.parse(raw) : [];
        const exists = list.some((p: any) => Number(p?.id) === Number(product.id));
        const next = exists
          ? list.filter((p: any) => Number(p?.id) !== Number(product.id))
          : [product, ...list].slice(0, 50);
        localStorage.setItem("stylishcase_guest_wishlist", JSON.stringify(next));
        setGuestWishlisted(!exists);
        window.dispatchEvent(new Event("stylishcase-wishlist-change"));
      } catch {
        // ignore storage quota errors
      }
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

  const variants: any[] = Array.isArray(product?.variants) ? product.variants : [];
  const getVarStock = (v: any): number | null => {
    if (!v) return null;
    if (Array.isArray(v?.stocks) && v.stocks.length > 0) {
      return v.stocks.reduce((a: number, s: any) => a + Number(s.quantity || 0), 0);
    }
    if (v?.total_stock !== undefined && v?.total_stock !== null) return Number(v.total_stock);
    if (v?.stock !== undefined && v?.stock !== null) return Number(v.stock);
    return null;
  };
  const isVarInStock = (v: any) => {
    if (!v || v.is_active === false) return false;
    const s = getVarStock(v);
    return s === null || s > 0;
  };
  const activeColorVariant = selectedColor
    ? variants.find((v) => getVariantColorName(v) === selectedColor && isVarInStock(v)) ||
      variants.find((v) => getVariantColorName(v) === selectedColor && v?.is_active !== false) ||
      variants.find((v) => getVariantColorName(v) === selectedColor)
    : null;
  const firstVariant =
    activeColorVariant ||
    variants.find((v) => isVarInStock(v)) ||
    variants.find((v) => v?.is_active !== false) ||
    variants[0];

  // Stock availability check: only mark Out of Stock when stock data is explicitly reported as 0
  const isOutOfStock = useMemo(() => {
    if (variants.length > 0) {
      const hasStockMeta = variants.some(
        (v) =>
          (Array.isArray(v?.stocks) && v.stocks.length > 0) ||
          v?.total_stock !== undefined ||
          v?.stock !== undefined
      );
      if (hasStockMeta) {
        const total = variants.reduce((sum, v) => {
          if (Array.isArray(v?.stocks) && v.stocks.length > 0) {
            return sum + v.stocks.reduce((a: number, s: any) => a + Number(s.quantity || 0), 0);
          }
          return sum + Number(v?.total_stock ?? v?.stock ?? 0);
        }, 0);
        return total <= 0;
      }
    }
    if (product?.total_stock !== undefined && product?.total_stock !== null) {
      return Number(product.total_stock) <= 0;
    }
    return false;
  }, [variants, product?.total_stock]);
  const rawVariantBase = Number(firstVariant?.price) || 0;
  const rawVariantDiscount = Number(firstVariant?.discount_price) || 0;
  const rawProductBase = Number(product?.base_price) || 0;
  const rawProductDiscount = Number(product?.discount_price) || 0;
  const rawBase = rawVariantBase > 0 ? rawVariantBase : rawProductBase;
  const rawDiscount = rawVariantDiscount > 0 ? rawVariantDiscount : rawProductDiscount;
  const hasDiscount = rawDiscount > 0 && rawDiscount < rawBase;
  const currentPrice = hasDiscount ? rawDiscount : rawBase;
  const basePrice = rawBase;
  const savingsAmount = hasDiscount ? Math.max(0, Math.round(basePrice - currentPrice)) : 0;
  const discountPercentage =
    hasDiscount && basePrice > 0 ? Math.round((1 - currentPrice / basePrice) * 100) : 0;

  const productSlug = product?.slug || product?.id;

  // Primary & optional secondary gallery angle for smooth hover cross-fade
  const rawPrimaryImg =
    (activeColorVariant?.image_url ? activeColorVariant.image_url : null) ||
    product?.images?.[0]?.url ||
    product?.images?.[0]?.image_url ||
    product?.images?.[0] ||
    product?.primary_image;
  const rawSecondaryImg = activeColorVariant?.image_url
    ? null
    : product?.images?.[1]?.url || product?.images?.[1]?.image_url || product?.images?.[1] || null;
  const primaryImgUrl = getImageUrl(rawPrimaryImg);
  const secondaryImgUrl = rawSecondaryImg ? getImageUrl(rawSecondaryImg) : null;

  // Unique models & colors for quick visual scanning
  const uniqueModels = useMemo(
    () => Array.from(new Set(variants.map((v) => v?.size).filter(Boolean))) as string[],
    [variants]
  );
  const uniqueColors = useMemo(
    () => Array.from(new Set(variants.map((v) => getVariantColorName(v)).filter(Boolean))) as string[],
    [variants]
  );

  const getDefaultVariant = () => {
    return (
      firstVariant || {
        id: product.id,
        size: null,
        color: null,
        price: product.base_price,
        discount_price: product.discount_price,
      }
    );
  };

  // Check if product has multiple models or custom attributes that the buyer should choose on PDP
  const requiresOptionSelection = useMemo(() => {
    if (uniqueModels.length > 1) return true;
    const customKeys = new Set<string>();
    const customValuesByKey = new Map<string, Set<string>>();
    for (const v of variants) {
      if (v?.attributes && typeof v.attributes === "object" && !Array.isArray(v.attributes)) {
        for (const [k, val] of Object.entries(v.attributes)) {
          const nk = String(k).trim();
          const nv = String(val ?? "").trim();
          if (!nk || !nv || /colou?r/i.test(nk)) continue;
          customKeys.add(nk);
          if (!customValuesByKey.has(nk)) customValuesByKey.set(nk, new Set());
          customValuesByKey.get(nk)!.add(nv);
        }
      }
    }
    for (const set of customValuesByKey.values()) {
      if (set.size > 1) return true;
    }
    return false;
  }, [uniqueModels.length, variants]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product || isAdding || isOutOfStock) return;
    if (requiresOptionSelection) {
      router.push(`/products/${productSlug}/`);
      return;
    }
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

    if (!product || isOrdering || isOutOfStock) return;
    if (requiresOptionSelection) {
      router.push(`/products/${productSlug}/`);
      return;
    }
    setIsOrdering(true);

    const variantToAdd = getDefaultVariant();

    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        "stylishcase_direct_buy",
        JSON.stringify([
          {
            id: variantToAdd.id.toString(),
            product,
            variant: variantToAdd,
            quantity: 1,
          },
        ])
      );
    }

    setIsCartOpen(false);
    router.push("/checkout?mode=direct");
  };

  const reviewsCount = Number(product?.reviews_count || 0);
  const avgRating = Number(product?.average_rating || 5).toFixed(1);

  return (
    <article className="group editorial-card-hover flex flex-col bg-white rounded-2xl overflow-hidden border border-[#E8E5DD] shadow-[0_2px_10px_rgba(14,58,47,0.03)] hover:shadow-[0_14px_30px_rgba(14,58,47,0.10)] hover:border-[#0E3A2F]/25 transition-all duration-300 h-full">
      {/* ── 1. Edge-to-Edge 1:1 Square Product Image Stage ── */}
      <Link
        href={`/products/${productSlug}`}
        prefetch={false}
        className="block relative aspect-square w-full overflow-hidden bg-[#F7F6F2]"
      >
        <img
          src={primaryImgUrl}
          alt={product?.name || "Phone Case"}
          loading="lazy"
          decoding="async"
          className={`object-cover w-full h-full transition-all duration-500 ease-out ${
            secondaryImgUrl
              ? "group-hover:opacity-0 group-hover:scale-105"
              : "group-hover:scale-[1.05]"
          }`}
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            target.onerror = null;
            target.src = PLACEHOLDER_PRODUCT_SVG;
          }}
        />

        {secondaryImgUrl && (
          <img
            src={secondaryImgUrl}
            alt={`${product?.name || "Phone Case"} — alternate view`}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 object-cover w-full h-full opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-500 ease-out"
            onError={(e) => {
              const target = e.currentTarget as HTMLImageElement;
              target.style.display = "none";
            }}
          />
        )}

        {/* Top-Left Refined Discount Pill */}
        {hasDiscount && discountPercentage > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-[#0E3A2F] text-white text-[10px] font-extrabold tracking-wide px-2.5 py-0.5 rounded-full shadow-sm z-10">
            -{discountPercentage}%
          </span>
        )}

        {/* Top-Right Frosted Wishlist Heart */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md shadow-sm transition-all z-10 cursor-pointer active:scale-90 ${
            isWishlisted
              ? "bg-[#D9534F] text-white"
              : "bg-white/85 text-[#465952] hover:text-[#D9534F] hover:bg-white"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-current" : ""}`} />
        </button>
      </Link>

      {/* ── 2. Clean Scannable Product Details & Unified Action Bar ── */}
      <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-2.5">
        <div className="space-y-1.5">
          {/* Product Title */}
          <Link href={`/products/${productSlug}`} prefetch={false} className="block">
            <h3
              className="text-[13px] sm:text-[13.5px] font-semibold text-[#12231E] leading-[1.35] line-clamp-2 min-h-[2.7em] group-hover:text-[#0E3A2F] transition-colors"
              title={product?.name}
            >
              {product?.name}
            </h3>
          </Link>

          {/* Live Interactive Color Swatch Dots + Rating */}
          {(uniqueColors.length > 0 || reviewsCount > 0) && (
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              {uniqueColors.length > 0 ? (
                <div className="flex items-center gap-1.5 min-w-0">
                  {uniqueColors.slice(0, 5).map((color) => {
                    const isSelected = (selectedColor || uniqueColors[0]) === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedColor(color);
                        }}
                        title={`Preview ${color}`}
                        aria-label={`Select color ${color}`}
                        style={{ backgroundColor: resolveColorDot(color) }}
                        className={`w-4 h-4 rounded-full shrink-0 cursor-pointer transition-transform ${
                          isSelected
                            ? "ring-2 ring-offset-1 ring-[#0E3A2F] scale-110"
                            : "ring-1 ring-black/20 hover:scale-110"
                        }`}
                      />
                    );
                  })}
                  {uniqueColors.length > 5 && (
                    <span className="text-[10px] font-medium text-[#6B7C76]">
                      +{uniqueColors.length - 5}
                    </span>
                  )}
                  <span className="text-[10px] text-[#7B8B85] truncate ml-0.5">
                    {selectedColor || uniqueColors[0]}
                  </span>
                </div>
              ) : (
                <span />
              )}
              {reviewsCount > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-[#12231E] shrink-0">
                  <Star className="w-3 h-3 fill-[#F4B400] text-[#F4B400]" />
                  <span>{avgRating}</span>
                  <span className="text-[#7B8B85] font-normal">({reviewsCount})</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Price + Unified CTA Bar */}
        <div className="space-y-2.5 pt-1.5 border-t border-[#F1EFE9] mt-auto">
          {/* Clean Price & Savings Line */}
          <div className="flex items-baseline justify-between gap-1.5 flex-wrap">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[15.5px] sm:text-[17px] font-extrabold text-[#12231E] tracking-tight">
                {formatCurrency(currentPrice)}
              </span>
              {hasDiscount && (
                <span className="text-[11.5px] text-[#9CA3AF] line-through font-normal">
                  {formatCurrency(basePrice)}
                </span>
              )}
            </div>
            {hasDiscount && savingsAmount > 0 && (
              <span className="hidden sm:inline-block text-[10px] font-bold text-[#1D7A57] bg-[#E6F1ED] px-2 py-0.5 rounded-full">
                Save {formatCurrency(savingsAmount)}
              </span>
            )}
          </div>

          {/* Unified Thumb-Friendly Action Row: Primary Order Now + Outlined Bag Button */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleOrderNow}
              disabled={isOrdering || isOutOfStock}
              className={`flex-1 h-9 px-3 rounded-full text-[11.5px] font-bold tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                isOutOfStock
                  ? "bg-[#E7E5DF] text-[#7B8B85] cursor-not-allowed"
                  : "bg-[#0E3A2F] hover:bg-[#0A2B23] text-white active:scale-[0.98] cursor-pointer shadow-[0_3px_10px_rgba(14,58,47,0.18)]"
              }`}
            >
              {isOrdering ? (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
              ) : !isOutOfStock ? (
                <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
              ) : null}
              <span>{isOutOfStock ? "Out of Stock" : "Order Now"}</span>
            </button>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isAdding || isOutOfStock}
              title={isOutOfStock ? "Out of Stock" : isAdding ? "Added to Bag" : "Add to Bag"}
              aria-label="Add to Bag"
              className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 border transition-all ${
                isOutOfStock
                  ? "bg-[#F3F2EE] border-[#E7E5DF] text-[#9CA3AF] cursor-not-allowed"
                  : isAdding
                    ? "bg-[#1D7A57] border-[#1D7A57] text-white cursor-pointer"
                    : "bg-[#F8F7F4] border-[#DCD8CE] text-[#0E3A2F] hover:bg-[#E6F1ED] hover:border-[#0E3A2F]/40 cursor-pointer active:scale-95"
              }`}
            >
              {isAdding ? (
                <Check className="w-4 h-4 stroke-[2.5]" />
              ) : (
                <ShoppingBag className="w-4 h-4 stroke-[1.9]" />
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
