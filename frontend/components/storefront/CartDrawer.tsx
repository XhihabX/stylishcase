"use client";

import { useCart } from "@/lib/context/CartContext";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { X, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export default function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, removeItem, updateQuantity, cartTotal } = useCart();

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

  return (
    <div className="fixed inset-0 z-[75] flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">

        {/* Solid Black Header matching Stylish Case BD Navbar */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800 bg-[#000000] text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#e66437]" />
            <h2 className="text-sm font-bold tracking-widest uppercase">Your Bag ({items.length})</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-2 -mr-2 text-neutral-300 hover:text-white hover:bg-neutral-800 rounded-full transition-colors cursor-pointer"
            aria-label="Close Cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {items.length > 0 && (() => {
          const FREE_SHIPPING_LIMIT = 3000;
          const remaining = Math.max(0, FREE_SHIPPING_LIMIT - cartTotal);
          const percent = Math.min(100, Math.round((cartTotal / FREE_SHIPPING_LIMIT) * 100));
          return (
            <div className="bg-orange-50/70 px-5 py-3 border-b border-neutral-200 flex flex-col space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold text-neutral-900">
                {remaining === 0 ? (
                  <span className="text-[#1f5c35] font-bold">
                    Free Nationwide Delivery Unlocked!
                  </span>
                ) : (
                  <span>
                    Add <strong className="text-[#d4602c]">{formatCurrency(remaining)}</strong> more for <strong className="uppercase">Free Delivery</strong>
                  </span>
                )}
                <span className="text-[10px] text-neutral-500 font-bold">{percent}%</span>
              </div>
              <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-[#e66437] to-[#1f5c35] h-full transition-all duration-500 rounded-full"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })()}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4 text-neutral-500">
              <ShoppingBag className="h-12 w-12 opacity-20" />
              <p className="font-serif text-sm">Your bag is currently empty.</p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="text-neutral-900 font-bold tracking-widest uppercase text-xs border-b border-neutral-900 pb-1 hover:text-[#e66437] hover:border-[#e66437] transition-colors mt-2 cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const imgSrc = getImageUrl(item.variant?.image_url || item.product.images?.[0]);
                const unitPrice =
                  Number(item.variant?.discount_price) ||
                  Number(item.variant?.price) ||
                  Number(item.product?.discount_price) ||
                  Number(item.product?.base_price) ||
                  0;
                return (
                  <div
                    key={item.id}
                    className="flex gap-3.5 p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 relative group"
                  >
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="absolute -top-2 -right-2 p-1.5 bg-white border border-neutral-200 rounded-full text-neutral-500 hover:text-red-600 hover:border-red-300 transition-all shadow-sm z-10 flex items-center justify-center cursor-pointer"
                      title="Remove Item"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <div className="h-20 w-20 shrink-0 rounded-lg overflow-hidden bg-white border border-neutral-200">
                      <img
                        src={imgSrc}
                        alt={item.product.name}
                        className="object-cover w-full h-full"
                        onError={(e) => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.onerror = null;
                          target.src = PLACEHOLDER_PRODUCT_SVG;
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <h3 className="font-serif font-semibold text-neutral-900 text-sm line-clamp-1">
                          {item.product.name}
                        </h3>
                        <p className="text-xs text-neutral-500 mt-0.5 font-medium">
                          {[item.variant?.size, item.variant?.color].filter(Boolean).join(" | ") || "Standard"}
                        </p>
                      </div>
                      <div className="flex items-center justify-between mt-2.5">
                        <div className="flex items-center border border-neutral-300 bg-white rounded-md h-8 w-24">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="flex-1 h-full flex items-center justify-center text-neutral-800 hover:bg-neutral-100 transition-colors rounded-l-md cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-neutral-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="flex-1 h-full flex items-center justify-center text-neutral-800 hover:bg-neutral-100 transition-colors rounded-r-md cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="font-bold text-[#b8453a] text-sm">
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
          <div className="border-t border-neutral-200 bg-neutral-50 p-5 space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="font-bold tracking-wider uppercase text-neutral-700 text-xs">Subtotal</span>
              <span className="text-xl font-extrabold text-neutral-900">{formatCurrency(cartTotal)}</span>
            </div>
            <p className="text-[11px] text-neutral-500 text-center">
              Delivery charge calculated at Cash on Delivery checkout
            </p>
            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="w-full h-12 rounded-md flex items-center justify-center gap-2.5 bg-[#1f5c35] hover:bg-[#174728] text-white text-sm font-serif font-semibold transition-all shadow-md group"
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
