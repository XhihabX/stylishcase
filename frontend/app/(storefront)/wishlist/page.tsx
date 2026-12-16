"use client";

import { useWishlist, useToggleWishlist } from "@/lib/hooks/useStorefront";
import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth";
import { useCart, getEffectiveItemPrice } from "@/lib/context/CartContext";
import { ChevronLeft, Heart, Loader2, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { useEffect, useState } from "react";

export default function WishlistPage() {
  const { user, isLoading: isAuthLoading } = useCustomerAuth();
  const { addItem, setIsCartOpen } = useCart();
  const { data: serverWishlist, isLoading: isWishlistLoading } = useWishlist(Boolean(user));
  const toggleWishlist = useToggleWishlist();
  const [guestWishlist, setGuestWishlist] = useState<any[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const loadGuest = () => {
      try {
        const raw = localStorage.getItem("stylishcase_guest_wishlist");
        const parsed = raw ? JSON.parse(raw) : [];
        setGuestWishlist(Array.isArray(parsed) ? parsed : []);
      } catch {
        setGuestWishlist([]);
      }
    };
    loadGuest();
    window.addEventListener("stylishcase-wishlist-change", loadGuest);
    return () => window.removeEventListener("stylishcase-wishlist-change", loadGuest);
  }, []);

  const wishlist = user ? serverWishlist || [] : guestWishlist;

  const handleRemove = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();
    if (user) {
      toggleWishlist.mutate({
        product_id: product.id,
        product_variant_id: product.wishlist_variant_id || product.variants?.[0]?.id,
      });
    } else {
      const next = guestWishlist.filter((p: any) => Number(p?.id) !== Number(product.id));
      setGuestWishlist(next);
      try {
        localStorage.setItem("stylishcase_guest_wishlist", JSON.stringify(next));
        window.dispatchEvent(new Event("stylishcase-wishlist-change"));
      } catch {}
    }
  };

  const handleAddToCart = (e: React.MouseEvent, product: any) => {
    e.preventDefault();
    e.stopPropagation();
    const variants: any[] = Array.isArray(product?.variants) ? product.variants : [];
    const variant =
      variants.find((v) => v?.is_active !== false) ||
      variants[0] || {
        id: product.id,
        size: null,
        color: null,
        price: product.base_price,
        discount_price: product.discount_price,
      };
    addItem(product, variant, 1);
    setIsCartOpen(true);
  };

  if (isAuthLoading || (Boolean(user) && isWishlistLoading)) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-10 lg:py-14 px-4 sm:px-6 lg:px-8 pb-28 md:pb-16">
      <div className="max-w-7xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6B65] hover:text-[#0E3A2F] transition-colors mb-7"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Shop
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-[#EAE8E2]">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-2xl bg-[#0E3A2F] flex items-center justify-center">
              <Heart className="h-5 w-5 text-[#D6E2C5] fill-[#D6E2C5]" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#12231E]">
                Saved Wishlist
              </h1>
              <p className="text-xs text-[#5A6B65]">
                {wishlist.length} saved item{wishlist.length !== 1 ? "s" : ""}
                {!user && wishlist.length > 0 ? " (saved on this device)" : ""}
              </p>
            </div>
          </div>

          {wishlist.length > 0 && (
            <Link
              href="/products"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E7E5DF] bg-white text-xs font-bold text-[#12231E] hover:border-[#0E3A2F] hover:text-[#0E3A2F] transition-colors"
            >
              <ShoppingBag className="h-3.5 w-3.5" /> Browse More
            </Link>
          )}
        </div>

        {wishlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-3xl border border-[#EAE8E2] shadow-sm px-6">
            <div className="h-20 w-20 rounded-3xl bg-[#F4F3EF] border border-dashed border-[#D8D4C9] flex items-center justify-center mb-5">
              <Heart className="h-9 w-9 text-[#5A6B65]/50" />
            </div>
            <p className="text-xl font-serif font-bold text-[#12231E] mb-2">
              Your wishlist is empty
            </p>
            <p className="text-sm text-[#5A6B65] mb-7 max-w-xs">
              Save phone cases and accessories you love to easily find them later.
            </p>
            <Link
              href="/products"
              className="px-8 py-3 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold tracking-wider uppercase transition-colors"
            >
              Start Exploring
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
            {wishlist.map((product: any) => {
              const firstVariant =
                (Array.isArray(product?.variants) ? product.variants : []).find((v: any) => v?.is_active !== false) ||
                product?.variants?.[0];
              const displayPrice = getEffectiveItemPrice(product, firstVariant);
              return (
                <Link
                  key={product.id}
                  href={`/products/${product.slug || product.id}`}
                  className="group flex flex-col bg-white rounded-2xl p-3 border border-[#ECEAE4] shadow-[0_2px_12px_rgba(14,58,47,0.04)] hover:shadow-[0_10px_28px_rgba(14,58,47,0.09)] transition-all duration-300 hover:-translate-y-0.5"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F6F2] shrink-0">
                    <img
                      src={getImageUrl(product.images?.[0] || product.primary_image)}
                      alt={product.name}
                      className="object-contain p-2 w-full h-full group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        target.src = PLACEHOLDER_PRODUCT_SVG;
                      }}
                    />
                    <button
                      type="button"
                      onClick={(e) => handleRemove(e, product)}
                      title="Remove from wishlist"
                      aria-label="Remove from wishlist"
                      className="absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-white/95 hover:bg-[#F8EAE8] backdrop-blur-sm flex items-center justify-center shadow-sm transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[#D9534F]" />
                    </button>
                  </div>
                  <div className="pt-3 flex flex-col flex-1">
                    <h3 className="text-xs sm:text-sm font-semibold text-[#12231E] line-clamp-2 mb-1.5 group-hover:text-[#0E3A2F] transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-sm font-extrabold text-[#C94A3D] mb-3">
                      {formatCurrency(displayPrice)}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => handleAddToCart(e, product)}
                      className="w-full py-2 mt-auto text-xs font-bold rounded-full flex items-center justify-center gap-1.5 bg-[#0E3A2F] hover:bg-[#0A2B23] text-white transition-colors cursor-pointer"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" /> Add to Bag
                    </button>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
