"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { Product, ProductVariant } from "@/lib/api/products";
import { trackFbEvent } from "@/components/storefront/FacebookPixel";

export interface CartItem {
  id: string; // unique local ID (e.g. variant_id)
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, variant: ProductVariant, quantity: number) => void;
  addItems: (entries: Array<{ product: Product; variant: ProductVariant; quantity: number }>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const stored = localStorage.getItem("cart");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.every(i => i.product && i.variant)) {
          setItems(parsed);
        } else {
          localStorage.removeItem("cart");
        }
      } catch (e) {
        localStorage.removeItem("cart");
      }
    }
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("cart", JSON.stringify(items));
    }
  }, [items, isMounted]);

  const addItem = (product: Product, variant: ProductVariant, quantity: number) => {
    const itemPrice = Number(variant.discount_price || variant.price || product.discount_price || product.base_price || 0);
    trackFbEvent("AddToCart", {
      content_ids: [variant.id],
      content_name: product.name,
      value: itemPrice * quantity,
      currency: "BDT",
    });

    setItems(prev => {
      const existing = prev.find(i => i.id === variant.id.toString());
      if (existing) {
        return prev.map(i => i.id === variant.id.toString() ? { ...i, quantity: i.quantity + quantity } : i);
      }
      return [...prev, { id: variant.id.toString(), product, variant, quantity }];
    });
    setIsCartOpen(true);
  };

  const addItems = (entries: Array<{ product: Product; variant: ProductVariant; quantity: number }>) => {
    if (!entries || entries.length === 0) return;
    const totalVal = entries.reduce((sum, { product, variant, quantity }) => {
      const p = Number(variant.discount_price || variant.price || product.discount_price || product.base_price || 0);
      return sum + p * quantity;
    }, 0);
    trackFbEvent("AddToCart", {
      content_ids: entries.map((e) => e.variant.id),
      content_name: entries.map((e) => e.product.name).join(" + "),
      value: totalVal,
      currency: "BDT",
    });

    setItems((prev) => {
      const next = [...prev];
      for (const { product, variant, quantity } of entries) {
        const key = variant.id.toString();
        const idx = next.findIndex((i) => i.id === key);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        } else {
          next.push({ id: key, product, variant, quantity });
        }
      }
      return next;
    });
    setIsCartOpen(true);
  };

  const removeItem = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity < 1) return;
    setItems(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
  };

  const clearCart = () => setItems([]);

  const cartTotal = items.reduce((acc, item) => {
    const vDisc = Number(item.variant?.discount_price || 0);
    const vPrice = Number(item.variant?.price || 0);
    const pDisc = Number(item.product?.discount_price || 0);
    const pBase = Number(item.product?.base_price || 0);
    const base = vPrice > 0 ? vPrice : pBase;
    const disc = vDisc > 0 ? vDisc : (pDisc > 0 ? pDisc : 0);
    const effective = disc > 0 && disc < base ? disc : base;
    return acc + (effective * item.quantity);
  }, 0);

  return (
    <CartContext.Provider value={{ items, addItem, addItems, removeItem, updateQuantity, clearCart, isCartOpen, setIsCartOpen, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
