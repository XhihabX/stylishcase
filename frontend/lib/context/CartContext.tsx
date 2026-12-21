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

export function getEffectiveItemPrice(product?: Product | null, variant?: ProductVariant | null): number {
  const vDisc = Number(variant?.discount_price || 0);
  const vPrice = Number(variant?.price || 0);
  const pDisc = Number(product?.discount_price || 0);
  const pBase = Number(product?.base_price || 0);
  const base = vPrice > 0 ? vPrice : pBase;
  const disc = vDisc > 0 ? vDisc : pDisc;
  return disc > 0 && disc < base ? disc : base;
}

export function getVariantAvailableStock(variant?: ProductVariant | null): number | null {
  if (!variant) return null;
  const vAny = variant as any;
  if (Array.isArray(vAny.stocks) && vAny.stocks.length > 0) {
    return vAny.stocks.reduce((sum: number, s: any) => sum + Number(s.quantity || 0), 0);
  }
  if (vAny.total_stock !== undefined && vAny.total_stock !== null) {
    return Number(vAny.total_stock);
  }
  if (vAny.stock !== undefined && vAny.stock !== null) {
    return Number(vAny.stock);
  }
  return null;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, variant: ProductVariant, quantity: number) => void;
  addItems: (entries: Array<{ product: Product; variant: ProductVariant; quantity: number }>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  replaceVariant: (id: string, newVariant: ProductVariant) => void;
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
    const itemPrice = getEffectiveItemPrice(product, variant);
    trackFbEvent("AddToCart", {
      content_ids: [String(product.id)],
      content_type: "product",
      content_name: product.name,
      num_items: quantity,
      value: itemPrice * quantity,
      currency: "BDT",
    });

    setItems(prev => {
      const existing = prev.find(i => i.id === variant.id.toString());
      const maxStock = getVariantAvailableStock(variant);
      if (existing) {
        const nextQty = maxStock !== null && maxStock > 0
          ? Math.min(maxStock, existing.quantity + quantity)
          : existing.quantity + quantity;
        return prev.map(i => i.id === variant.id.toString() ? { ...i, quantity: nextQty } : i);
      }
      const clampedQty = maxStock !== null && maxStock > 0 ? Math.min(maxStock, quantity) : quantity;
      return [...prev, { id: variant.id.toString(), product, variant, quantity: clampedQty }];
    });
    setIsCartOpen(true);
  };

  const addItems = (entries: Array<{ product: Product; variant: ProductVariant; quantity: number }>) => {
    if (!entries || entries.length === 0) return;
    const totalVal = entries.reduce((sum, { product, variant, quantity }) => {
      const p = getEffectiveItemPrice(product, variant);
      return sum + p * quantity;
    }, 0);
    const totalUnits = entries.reduce((sum, e) => sum + e.quantity, 0);
    trackFbEvent("AddToCart", {
      content_ids: Array.from(new Set(entries.map((e) => String(e.product.id)))),
      content_type: "product",
      content_name: entries.map((e) => e.product.name).join(" + "),
      num_items: totalUnits,
      value: totalVal,
      currency: "BDT",
    });

    setItems((prev) => {
      const next = [...prev];
      for (const { product, variant, quantity } of entries) {
        const key = variant.id.toString();
        const maxStock = getVariantAvailableStock(variant);
        const idx = next.findIndex((i) => i.id === key);
        if (idx >= 0) {
          const desired = next[idx].quantity + quantity;
          const clamped = maxStock !== null && maxStock > 0 ? Math.min(maxStock, desired) : desired;
          next[idx] = { ...next[idx], quantity: clamped };
        } else {
          const clamped = maxStock !== null && maxStock > 0 ? Math.min(maxStock, quantity) : quantity;
          next.push({ id: key, product, variant, quantity: clamped });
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
    setItems(prev => prev.map(i => {
      if (i.id !== id) return i;
      const maxStock = getVariantAvailableStock(i.variant);
      const clamped = maxStock !== null && maxStock > 0 ? Math.min(maxStock, quantity) : quantity;
      return { ...i, quantity: clamped };
    }));
  };

  const replaceVariant = (id: string, newVariant: ProductVariant) => {
    const newId = newVariant.id.toString();
    setItems((prev) => {
      const source = prev.find((i) => i.id === id);
      if (!source) return prev;
      const existingTarget = prev.find((i) => i.id === newId && i.id !== id);
      const maxStock = getVariantAvailableStock(newVariant);

      if (existingTarget) {
        const combined = existingTarget.quantity + source.quantity;
        const clamped = maxStock !== null && maxStock > 0 ? Math.min(maxStock, combined) : combined;
        return prev
          .filter((i) => i.id !== id)
          .map((i) => (i.id === newId ? { ...i, variant: newVariant, quantity: clamped } : i));
      }

      const clamped = maxStock !== null && maxStock > 0 ? Math.min(maxStock, source.quantity) : source.quantity;
      return prev.map((i) =>
        i.id === id ? { ...i, id: newId, variant: newVariant, quantity: clamped } : i
      );
    });
  };

  const clearCart = () => setItems([]);

  const cartTotal = items.reduce((acc, item) => {
    return acc + getEffectiveItemPrice(item.product, item.variant) * item.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{ items, addItem, addItems, removeItem, updateQuantity, replaceVariant, clearCart, isCartOpen, setIsCartOpen, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
