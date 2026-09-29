"use client";

import { useCart } from "@/lib/context/CartContext";
import { formatCurrency } from "@/lib/utils";
import { X, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import Image from "next/image";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/v1\/?$/, "");
const PLACEHOLDER_IMG = "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=200&auto=format&fit=crop";

function resolveImage(img: any): string {
  if (!img) return PLACEHOLDER_IMG;
  const raw = typeof img === "string" ? img : img.resolved_url || img.url || img.path || img.src || "";
  if (!raw) return PLACEHOLDER_IMG;
  if (raw.startsWith("http")) return raw;
  return `${API_BASE}/storage/${raw.replace(/^\//, "")}`;
}

export default function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, removeItem, updateQuantity, cartTotal } = useCart();

  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-md bg-brand-surface h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-brand-border bg-brand-bg">
          <div className="flex items-center gap-3 text-brand-text">
            <ShoppingBag className="h-5 w-5" />
            <h2 className="text-sm font-bold tracking-widest uppercase">Your Bag ({items.length})</h2>
          </div>
          <button 
            onClick={() => setIsCartOpen(false)}
            className="p-2 -mr-2 text-brand-muted hover:text-brand-text hover:bg-brand-border rounded-full transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        {items.length > 0 && (() => {
          const FREE_SHIPPING_LIMIT = 5000;
          const remaining = Math.max(0, FREE_SHIPPING_LIMIT - cartTotal);
          const percent = Math.min(100, Math.round((cartTotal / FREE_SHIPPING_LIMIT) * 100));
          return (
            <div className="bg-[#F5F4FF] px-6 py-3 border-b border-[#C7C2F5]/60 flex flex-col space-y-1.5">
              <div className="flex justify-between items-center text-xs font-semibold text-[#050315]">
                {remaining === 0 ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1.5">
                    🎉 You unlocked FREE Nationwide Shipping!
                  </span>
                ) : (
                  <span>
                    Add <strong className="text-[#302B63]">{formatCurrency(remaining)}</strong> more for <strong className="uppercase">Free Delivery</strong>
                  </span>
                )}
                <span className="text-[10px] text-[#57547A] font-bold">{percent}%</span>
              </div>
              <div className="w-full bg-[#C7C2F5]/40 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-[#302B63] to-[#FF6F59] h-full transition-all duration-500 rounded-full"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          );
        })()}


        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-brand-border [&::-webkit-scrollbar-thumb]:rounded-full">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center space-y-4 text-brand-muted">
              <ShoppingBag className="h-12 w-12 opacity-20" />
              <p>Your bag is currently empty.</p>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="text-brand-text font-bold tracking-widest uppercase text-xs border-b border-brand-text pb-1 hover:text-brand-muted hover:border-brand-muted transition-colors mt-4"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {items.map(item => (
                <div key={item.id} className="flex gap-4 p-4 rounded-2xl bg-brand-bg border border-brand-border relative group">
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="absolute -top-2 -right-2 p-1.5 bg-white border border-[#C7C2F5] rounded-full text-[#57547A] hover:text-red-500 hover:border-red-500 transition-all shadow-md z-10 flex items-center justify-center"
                    title="Remove Item"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <div className="h-24 w-20 shrink-0 rounded-xl overflow-hidden bg-gray-100">
                    <img 
                      src={resolveImage(item.variant?.image_url || item.product.images?.[0])} 
                      alt={item.product.name} 
                      className="object-cover w-full h-full mix-blend-multiply" 
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG; }}
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                    <div>
                      <h3 className="font-semibold text-brand-text text-sm line-clamp-1">{item.product.name}</h3>
                      <p className="text-xs text-brand-muted mt-1 font-medium">{item.variant.size} {item.variant.color && `| ${item.variant.color}`}</p>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-brand-border bg-brand-surface rounded-md h-8 w-24">
                        <button 
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="flex-1 h-full flex items-center justify-center text-brand-text hover:bg-brand-border/50 transition-colors rounded-l-md"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium text-brand-text">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="flex-1 h-full flex items-center justify-center text-brand-text hover:bg-brand-border/50 transition-colors rounded-r-md"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="font-semibold text-brand-text text-sm">
                        {formatCurrency((item.variant.price ?? item.product.base_price) * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-brand-border bg-brand-bg p-6 space-y-4">
            <div className="flex justify-between items-end mb-6">
              <span className="font-bold tracking-widest uppercase text-brand-text text-sm">Subtotal</span>
              <span className="text-2xl font-medium text-brand-text">{formatCurrency(cartTotal)}</span>
            </div>
            <p className="text-xs text-brand-muted text-center mb-6">Shipping & taxes calculated at checkout</p>
            <Link 
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="w-full h-14 rounded-full flex items-center justify-center gap-3 bg-brand-btn-bg text-brand-btn-text text-sm font-bold tracking-[0.2em] uppercase hover:opacity-90 hover:-translate-y-0.5 transition-all shadow-xl group"
            >
              Checkout <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
