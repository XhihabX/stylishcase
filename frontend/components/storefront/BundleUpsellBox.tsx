"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, PackagePlus, ShoppingBag, ShieldCheck, Sparkles, Truck, Zap } from "lucide-react";
import type { Product, ProductVariant } from "@/lib/api/products";
import { useCart } from "@/lib/context/CartContext";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";

interface BundleUpsellBoxProps {
  mainProduct: Product;
  mainVariant: ProductVariant | null;
  mainQuantity?: number;
  upsells: Product[];
  comboConfig?: { enabled?: boolean; title?: string | null; subtitle?: string | null };
  insideDhakaFee?: number;
  outsideDhakaFee?: number;
  freeShippingThreshold?: number;
}

function getEffectivePrice(product: Product, variant?: ProductVariant | null): { current: number; base: number } {
  const vDisc = Number(variant?.discount_price || 0);
  const vPrice = Number(variant?.price || 0);
  const pDisc = Number(product?.discount_price || 0);
  const pBase = Number(product?.base_price || 0);
  const base = vPrice > 0 ? vPrice : pBase;
  const disc = vDisc > 0 ? vDisc : pDisc;
  const current = disc > 0 && disc < base ? disc : base;
  return { current, base };
}

function getVariantStock(variant?: ProductVariant | null): number {
  if (!variant) return 0;
  const stocks = (variant as any).stocks;
  if (Array.isArray(stocks) && stocks.length > 0) {
    return stocks.reduce((acc: number, s: any) => acc + Number(s.quantity || 0), 0);
  }
  return Number((variant as any).total_stock ?? (variant as any).stock ?? 0);
}

function pickDefaultInStockVariant(product: Product): ProductVariant | null {
  const variants = product.variants || [];
  if (variants.length === 0) return null;
  const inStock = variants.find((v) => getVariantStock(v) > 0);
  return inStock || variants[0];
}

function formatVariantLabel(v: ProductVariant): string {
  const parts = [v.size, v.color].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : v.sku || "Standard";
}

function toBanglaDigits(num: number): string {
  const digits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

export default function BundleUpsellBox({
  mainProduct,
  mainVariant,
  mainQuantity = 1,
  upsells,
  comboConfig,
  insideDhakaFee = 70,
  outsideDhakaFee = 130,
  freeShippingThreshold = 3000,
}: BundleUpsellBoxProps) {
  const router = useRouter();
  const { addItems } = useCart();

  // Filter upsells to ones that actually have a selectable variant
  const validUpsells = useMemo(
    () => (upsells || []).filter((p) => (p.variants || []).length > 0).slice(0, 3),
    [upsells]
  );

  // Checked state: main product + all upsells checked by default for frictionless combo buying
  const [selectedIds, setSelectedIds] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = { [mainProduct.id]: true };
    validUpsells.forEach((p) => {
      initial[p.id] = true;
    });
    return initial;
  });

  // Selected variant per upsell product
  const [chosenVariants, setChosenVariants] = useState<Record<number, number>>(() => {
    const initial: Record<number, number> = {};
    validUpsells.forEach((p) => {
      const def = pickDefaultInStockVariant(p);
      if (def) initial[p.id] = def.id;
    });
    return initial;
  });

  const [addedFeedback, setAddedFeedback] = useState(false);

  if (validUpsells.length === 0 || !mainVariant) return null;

  const toggleProduct = (productId: number) => {
    setSelectedIds((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  const selectedEntries: Array<{ product: Product; variant: ProductVariant; quantity: number }> = [];
  if (selectedIds[mainProduct.id] !== false && mainVariant) {
    selectedEntries.push({ product: mainProduct, variant: mainVariant, quantity: Math.max(1, mainQuantity) });
  }
  for (const up of validUpsells) {
    if (selectedIds[up.id] === false) continue;
    const vId = chosenVariants[up.id];
    const variant = (up.variants || []).find((v) => v.id === vId) || pickDefaultInStockVariant(up);
    if (variant) {
      selectedEntries.push({ product: up, variant, quantity: 1 });
    }
  }

  const totalItemsCount = selectedEntries.reduce((sum, e) => sum + e.quantity, 0);
  const bundleTotal = selectedEntries.reduce((sum, e) => {
    const { current } = getEffectivePrice(e.product, e.variant);
    return sum + current * e.quantity;
  }, 0);

  const bundleBaseTotal = selectedEntries.reduce((sum, e) => {
    const { base } = getEffectivePrice(e.product, e.variant);
    return sum + base * e.quantity;
  }, 0);

  const productSavings = Math.max(0, bundleBaseTotal - bundleTotal);
  const remainingForFreeShipping =
    freeShippingThreshold > 0 ? Math.max(0, freeShippingThreshold - bundleTotal) : 0;
  const freeShippingProgress =
    freeShippingThreshold > 0
      ? Math.min(100, Math.round((bundleTotal / freeShippingThreshold) * 100))
      : 0;
  const unlockedFreeShipping = freeShippingThreshold > 0 && bundleTotal >= freeShippingThreshold;

  const handleAddBundleToCart = () => {
    if (selectedEntries.length === 0) return;
    addItems(selectedEntries);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2200);
  };

  const handleOrderBundleCod = () => {
    if (selectedEntries.length === 0) return;
    try {
      const directItems = selectedEntries.map((e) => ({
        id: e.variant.id.toString(),
        product: e.product,
        variant: e.variant,
        quantity: e.quantity,
      }));
      sessionStorage.setItem("stylishcase_direct_buy", JSON.stringify(directItems));
      router.push("/checkout?mode=direct");
    } catch {
      addItems(selectedEntries);
      router.push("/checkout");
    }
  };

  const rawMainImg = mainProduct.images?.[0];
  const mainImgPath = rawMainImg?.url || (rawMainImg as any)?.image_url;
  const mainImg = mainImgPath ? getImageUrl(mainImgPath) : PLACEHOLDER_PRODUCT_SVG;
  const mainPricing = getEffectivePrice(mainProduct, mainVariant);

  return (
    <section
      aria-label="Combo Offer — Frequently Bought Together"
      className="mt-6 bg-white rounded-3xl p-4 sm:p-6 lg:p-7 border border-[#EAE8E2] shadow-[0_2px_14px_rgba(14,58,47,0.04)] space-y-5"
    >
      {/* Top Header: Bangla Combo Pitch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[#ECEAE4] pb-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F1ED] text-[#0E3A2F] text-[11px] font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            কম্বো অফার · ডেলিভারি চার্জ বাঁচান
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-[#12231E] tracking-tight leading-snug">
            {comboConfig?.title || "একসাথে অর্ডার করুন — ডেলিভারি চার্জ একবারই!"}
          </h2>
          {comboConfig?.subtitle ? (
            <p className="text-xs sm:text-[13px] text-[#5A6B65]">{comboConfig.subtitle}</p>
          ) : (
            <p className="text-xs sm:text-[13px] text-[#5A6B65]">
              একই ডেলিভারিতে নিলে অতিরিক্ত{" "}
              <span className="font-bold text-[#0E3A2F]">
                ৳{insideDhakaFee} (ঢাকা) / ৳{outsideDhakaFee} (ঢাকার বাইরে)
              </span>{" "}
              ডেলিভারি চার্জ সাশ্রয় হবে।
            </p>
          )}
        </div>

        <div className="inline-flex items-center gap-1.5 self-start sm:self-center px-3 py-1.5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2] text-[11px] font-semibold text-[#0E3A2F] shrink-0">
          <PackagePlus className="w-3.5 h-3.5" />
          <span>{toBanglaDigits(selectedEntries.length)}টি আইটেম সিলেক্টেড</span>
        </div>
      </div>

      {/* Main Layout: Checklist on Left, Summary & COD CTAs on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Selectable Combo Items List */}
        <div className="lg:col-span-7 space-y-2.5">
          {/* 1. Current Product Row */}
          <div
            onClick={() => toggleProduct(mainProduct.id)}
            className={`flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer ${
              selectedIds[mainProduct.id] !== false
                ? "bg-[#F8F7F4] border-[#0E3A2F]/40"
                : "bg-white border-[#EAE8E2] opacity-65"
            }`}
          >
            <button
              type="button"
              aria-label={`Select ${mainProduct.name}`}
              className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                selectedIds[mainProduct.id] !== false
                  ? "bg-[#0E3A2F] border-[#0E3A2F] text-white"
                  : "bg-white border-[#C8C4B8]"
              }`}
            >
              {selectedIds[mainProduct.id] !== false && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </button>

            <div className="h-14 w-14 rounded-xl bg-[#F7F6F2] border border-[#EAE8E2] overflow-hidden shrink-0">
              <img
                src={mainImg}
                alt={mainProduct.name}
                loading="lazy"
                className="w-full h-full object-contain p-1"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0E3A2F]/10 text-[#0E3A2F]">
                  এই পণ্যটি
                </span>
                {mainQuantity > 1 && (
                  <span className="text-[10px] font-bold text-[#5A6B65]">×{mainQuantity}</span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#12231E] truncate mt-0.5">
                {mainProduct.name}
              </p>
              <p className="text-[11px] text-[#5A6B65] truncate">
                {formatVariantLabel(mainVariant)}
              </p>
            </div>

            <div className="text-right shrink-0">
              <p className="text-sm font-extrabold text-[#C94A3D]">
                {formatCurrency(mainPricing.current * Math.max(1, mainQuantity))}
              </p>
              {mainPricing.base > mainPricing.current && (
                <p className="text-[11px] text-[#9CA3AF] line-through">
                  {formatCurrency(mainPricing.base * Math.max(1, mainQuantity))}
                </p>
              )}
            </div>
          </div>

          {/* 2. Complementary Upsell Add-ons */}
          {validUpsells.map((up) => {
            const isChecked = selectedIds[up.id] !== false;
            const inStockVariants = (up.variants || []).filter((v) => getVariantStock(v) > 0);
            const selectableVariants = inStockVariants.length > 0 ? inStockVariants : (up.variants || []);
            const activeVariant =
              selectableVariants.find((v) => v.id === chosenVariants[up.id]) || selectableVariants[0];
            const rawUpImg = up.images?.[0];
            const upImgPath = rawUpImg?.url || (rawUpImg as any)?.image_url;
            const upImg = upImgPath ? getImageUrl(upImgPath) : PLACEHOLDER_PRODUCT_SVG;
            const upPricing = getEffectivePrice(up, activeVariant);

            return (
              <div
                key={up.id}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                  isChecked
                    ? "bg-[#F8F7F4] border-[#0E3A2F]/40"
                    : "bg-white border-[#EAE8E2] opacity-65"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleProduct(up.id)}
                  aria-label={`Select ${up.name}`}
                  className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 border transition-colors cursor-pointer ${
                    isChecked
                      ? "bg-[#0E3A2F] border-[#0E3A2F] text-white"
                      : "bg-white border-[#C8C4B8]"
                  }`}
                >
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>

                <Link
                  href={`/products/${up.slug || up.id}`}
                  className="h-14 w-14 rounded-xl bg-[#F7F6F2] border border-[#EAE8E2] overflow-hidden shrink-0 block"
                >
                  <img
                    src={upImg}
                    alt={up.name}
                    loading="lazy"
                    className="w-full h-full object-contain p-1"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {up.category?.name && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EFE8DC] text-[#0E3A2F]">
                        + {up.category.name}
                      </span>
                    )}
                  </div>
                  <Link
                    href={`/products/${up.slug || up.id}`}
                    className="block text-xs sm:text-sm font-bold text-[#12231E] hover:text-[#0E3A2F] truncate"
                  >
                    {up.name}
                  </Link>
                  {selectableVariants.length > 1 ? (
                    <select
                      aria-label={`Select variant for ${up.name}`}
                      value={activeVariant?.id || ""}
                      onChange={(e) =>
                        setChosenVariants((prev) => ({
                          ...prev,
                          [up.id]: Number(e.target.value),
                        }))
                      }
                      className="max-w-full text-[11px] font-medium bg-white border border-[#DCD8CE] rounded-lg px-2 py-1 text-[#12231E] focus:outline-none focus:border-[#0E3A2F]"
                    >
                      {selectableVariants.map((v) => (
                        <option key={v.id} value={v.id}>
                          {formatVariantLabel(v)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    activeVariant && (
                      <p className="text-[11px] text-[#5A6B65] truncate">
                        {formatVariantLabel(activeVariant)}
                      </p>
                    )
                  )}
                </div>

                <div className="text-right shrink-0">
                  <p className="text-sm font-extrabold text-[#C94A3D]">
                    {formatCurrency(upPricing.current)}
                  </p>
                  {upPricing.base > upPricing.current && (
                    <p className="text-[11px] text-[#9CA3AF] line-through">
                      {formatCurrency(upPricing.base)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Side: Live Combo Summary, Free Delivery Bar & Dual BD CTAs */}
        <div className="lg:col-span-5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2] p-4 sm:p-5 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#5A6B65]">
                মোট কম্বো মূল্য ({toBanglaDigits(totalItemsCount)}টি পণ্য)
              </p>
              {productSavings > 0 && (
                <p className="text-[11px] font-bold text-[#1D7A57] mt-0.5">
                  পণ্যে সাশ্রয় {formatCurrency(productSavings)} + এক্সট্রা ডেলিভারি চার্জ ফ্রি!
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-2xl font-extrabold text-[#0E3A2F] tracking-tight">
                {formatCurrency(bundleTotal)}
              </p>
            </div>
          </div>

          {/* Free Delivery Progress Bar */}
          {freeShippingThreshold > 0 && (
            <div className="rounded-xl bg-white border border-[#EAE8E2] p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <Truck
                  className={`w-3.5 h-3.5 shrink-0 ${
                    unlockedFreeShipping ? "text-[#1D7A57]" : "text-[#0E3A2F]"
                  }`}
                />
                {unlockedFreeShipping ? (
                  <span className="text-[#1D7A57]">
                    অভিনন্দন! ফ্রি হোম ডেলিভারি আনলক হয়েছে ✓
                  </span>
                ) : (
                  <span className="text-[#12231E]">
                    আরো{" "}
                    <span className="text-[#C94A3D]">
                      {formatCurrency(remainingForFreeShipping)}
                    </span>{" "}
                    যোগ করলেই ফ্রি হোম ডেলিভারি!
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#EAE8E2] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    unlockedFreeShipping ? "bg-[#1D7A57]" : "bg-[#0E3A2F]"
                  }`}
                  style={{ width: `${freeShippingProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Dual BD Action Buttons */}
          <div className="space-y-2.5">
            <button
              type="button"
              disabled={selectedEntries.length === 0}
              onClick={handleOrderBundleCod}
              className="w-full h-11 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] disabled:opacity-40 text-white text-xs sm:text-sm font-bold tracking-wide flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(14,58,47,0.22)] transition-all active:scale-[0.98] cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>কম্বো অর্ডার করুন (COD)</span>
            </button>

            <button
              type="button"
              disabled={selectedEntries.length === 0}
              onClick={handleAddBundleToCart}
              className={`w-full h-10 rounded-full border-2 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-40 cursor-pointer ${
                addedFeedback
                  ? "bg-[#1D7A57] border-[#1D7A57] text-white"
                  : "bg-white border-[#0E3A2F] text-[#0E3A2F] hover:bg-[#E6F1ED]"
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {addedFeedback
                  ? "ব্যাগে যোগ হয়েছে ✓"
                  : `ব্যাগে যোগ করুন (${toBanglaDigits(totalItemsCount)}টি পণ্য)`}
              </span>
            </button>
          </div>

          {/* BD Doorstep Inspection Trust Line */}
          <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#5A6B65] text-center pt-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0E3A2F] shrink-0" />
            <span>ক্যাশ অন ডেলিভারি · ডেলিভারি ম্যানের সামনে সব পণ্য চেক করে পেমেন্ট করুন</span>
          </p>
        </div>
      </div>
    </section>
  );
}
