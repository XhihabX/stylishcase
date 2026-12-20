"use client";

import { useCart, getEffectiveItemPrice, getVariantAvailableStock } from "@/lib/context/CartContext";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { formatVariantLabel, getVariantImage } from "@/lib/utils/variantUtils";
import { X, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, removeItem, updateQuantity, cartTotal } = useCart();
  const { data: sfConfig } = useStorefrontConfig();
  const freeShippingLimit = Number(sfConfig?.shipping?.free_shipping_threshold ?? 3000);

  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="fixed inset-0 z-[75] flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0E3A2F]/45 backdrop-blur-[2px] transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-[#F8F7F4] h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        {/* Deep Forest Pine Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#0E3A2F] text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#D6E2C5]" />
            <h2 className="font-serif text-base font-bold tracking-wide">Your Bag ({totalUnits})</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-2 -mr-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            aria-label="Close Cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Soft Sage Free Shipping Progress Bar (synced to Admin Settings; hidden when threshold is 0) */}
        {items.length > 0 && freeShippingLimit > 0 && (() => {
          const remaining = Math.max(0, freeShippingLimit - cartTotal);
          const percent = Math.min(100, Math.round((cartTotal / freeShippingLimit) * 100));
          return (
            <div className="bg-[#E4ECDC]/80 px-5 py-3 border-b border-[#DCE5D3] flex flex-col space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold text-[#12231E]">
                {remaining === 0 ? (
                  <span className="text-[#0E3A2F] font-bold">
                    Free Nationwide Delivery Unlocked!
                  </span>
                ) : (
                  <span>
                    Add <strong className="text-[#0E3A2F]">{formatCurrency(remaining)}</strong> more for{" "}
                    <strong className="uppercase">Free Delivery</strong>
                  </span>
                )}
                <span className="text-[10px] text-[#5A6B65] font-bold">{percent}%</span>
              </div>
              <div className="w-full bg-white/80 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#0E3A2F] h-full transition-all duration-500 rounded-full"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })()}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4 text-[#5A6B65]">
              <div className="w-16 h-16 rounded-full bg-[#E6F1ED] flex items-center justify-center">
                <ShoppingBag className="h-7 w-7 text-[#0E3A2F]" />
              </div>
              <p className="font-serif text-base text-[#12231E]">Your bag is currently empty.</p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="px-6 py-2.5 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white font-semibold text-xs tracking-wide transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {items.map((item) => {
                const imgSrc = getVariantImage(item.variant, item.product);
                const unitPrice = getEffectiveItemPrice(item.product, item.variant);
                const maxStock = getVariantAvailableStock(item.variant);
                const atMaxStock = maxStock !== null && maxStock > 0 && item.quantity >= maxStock;
                return (
                  <div
                    key={item.id}
                    className="flex gap-3.5 p-3.5 rounded-2xl bg-white border border-[#E7E5DF] shadow-[0_2px_8px_rgba(14,58,47,0.04)] relative group"
                  >
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="absolute -top-2 -right-2 p-1.5 bg-white border border-[#E7E5DF] rounded-full text-[#5A6B65] hover:text-[#C94A3D] hover:border-[#D9534F]/40 transition-all shadow-sm z-10 flex items-center justify-center cursor-pointer"
                      title="Remove Item"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <div className="h-20 w-20 shrink-0 rounded-xl overflow-hidden bg-[#F7F6F2] border border-[#ECEAE4]">
                      <img
                        src={imgSrc}
                        alt={item.product.name}
                        className="object-contain p-1 w-full h-full"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.onerror = null;
                          target.src = PLACEHOLDER_PRODUCT_SVG;
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <h3 className="font-semibold text-[#12231E] text-sm line-clamp-1">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-[#5A6B65] mt-0.5 font-medium">
                          {formatVariantLabel(item.variant)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center border border-[#E7E5DF] bg-[#F8F7F4] rounded-full h-8 w-24">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="flex-1 h-full flex items-center justify-center text-[#12231E] hover:bg-[#E6F1ED] transition-colors rounded-l-full cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-semibold text-[#12231E]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={atMaxStock}
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="flex-1 h-full flex items-center justify-center text-[#12231E] hover:bg-[#E6F1ED] transition-colors rounded-r-full cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="font-bold text-[#C94A3D] text-sm">
                          {formatCurrency(unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#E7E5DF] bg-white p-5 space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="font-semibold tracking-wider uppercase text-[#5A6B65] text-xs">Subtotal</span>
              <span className="text-xl font-bold text-[#12231E]">{formatCurrency(cartTotal)}</span>
            </div>
            <p className="text-[11px] text-[#5A6B65] text-center">
              Delivery charge calculated at Cash on Delivery checkout
            </p>
            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="w-full h-12 rounded-full flex items-center justify-center gap-2.5 bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-sm font-semibold transition-all shadow-md group"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
