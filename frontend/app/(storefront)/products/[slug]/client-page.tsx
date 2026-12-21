"use client";

import { useStorefrontProduct, useStorefrontProducts, useStorefrontConfig, useWishlist, useToggleWishlist, useSubmitReview } from "@/lib/hooks/useStorefront";
import { useCart } from "@/lib/context/CartContext";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { extractProductOptionGroups, formatVariantLabel, getVariantAttributes } from "@/lib/utils/variantUtils";
import { CUSTOMER_TOKEN_KEY } from "@/lib/auth-keys";
import {
  Loader2, Check, Star, Truck, ShieldCheck,
  Heart, X, ArrowLeft, ArrowRight, MessageCircle, ShoppingBag, Zap, FileText, Smartphone
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, useMemo, useEffect } from "react";
import { trackFbEvent } from "@/components/storefront/FacebookPixel";
import ProductCard from "@/components/storefront/ProductCard";
import BundleUpsellBox from "@/components/storefront/BundleUpsellBox";

function getWhatsAppUrl(phone?: string, productName?: string): string {
  let cleanPhone = (phone || "").replace(/[^0-9]/g, "");
  if (cleanPhone.startsWith("01")) {
    cleanPhone = "88" + cleanPhone;
  }
  if (!cleanPhone || cleanPhone.length < 10) {
    return "";
  }

  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  const text = productName
    ? `Hi Stylish Case BD! I want to inquire/order: ${productName}\nLink: ${pageUrl}`
    : `Hi Stylish Case BD! I want to chat about phone accessories.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();

  const [actualSlug, setActualSlug] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/\/products\/([^\/\?#]+)/);
      if (match && match[1] && match[1] !== "item") {
        return decodeURIComponent(match[1]);
      }
    }
    return (params?.slug as string) || "";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/\/products\/([^\/\?#]+)/);
      if (match && match[1] && match[1] !== "item") {
        setActualSlug(decodeURIComponent(match[1]));
      } else if (params?.slug && params.slug !== "item") {
        setActualSlug(params.slug as string);
      }
    }
  }, [params]);

  const slug = actualSlug || (params?.slug as string) || "";
  const { data: product, isLoading } = useStorefrontProduct(slug);
  const { data: config } = useStorefrontConfig();
  const { addItem, setIsCartOpen } = useCart();

  useEffect(() => {
    if (product) {
      const price = Number(product.discount_price || product.base_price || 0);
      trackFbEvent("ViewContent", {
        content_ids: [String(product.id)],
        content_type: "product",
        content_name: product.name,
        value: price,
        currency: "BDT",
      });
    }
  }, [product]);

  const [selectedAttrs, setSelectedAttrs] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeImg, setActiveImg] = useState(0);
  const [isCustomerLoggedIn, setIsCustomerLoggedIn] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsCustomerLoggedIn(!!localStorage.getItem(CUSTOMER_TOKEN_KEY));
    }
  }, []);

  const { data: wishlistItems } = useWishlist(isCustomerLoggedIn);
  const toggleWishlistMutation = useToggleWishlist();
  const submitReviewMutation = useSubmitReview();
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewFeedback, setReviewFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setReviewFeedback(null);
    if (!isCustomerLoggedIn) {
      router.push("/login");
      return;
    }
    if (!reviewComment.trim() || reviewComment.trim().length < 5) {
      setReviewFeedback({ type: "error", text: "Please write at least 5 characters for your review." });
      return;
    }
    try {
      const res = await submitReviewMutation.mutateAsync({
        product_id: product.id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewComment("");
      setReviewRating(5);
      setReviewFeedback({
        type: "success",
        text: res?.message || "Thank you! Your review has been submitted for approval.",
      });
    } catch (err: any) {
      setReviewFeedback({
        type: "error",
        text: err.response?.data?.message || "Unable to submit review. Only delivered orders can be reviewed.",
      });
    }
  };
  const isWishlisted = useMemo(() => {
    if (!product || !Array.isArray(wishlistItems)) return false;
    return wishlistItems.some((w: any) => Number(w.id) === Number(product.id));
  }, [product, wishlistItems]);

  const handleToggleWishlist = async () => {
    if (!product) return;
    if (!isCustomerLoggedIn) {
      router.push("/login");
      return;
    }
    try {
      await toggleWishlistMutation.mutateAsync({
        product_id: product.id,
        product_variant_id: selectedVariant?.id,
      });
    } catch {
      // handled silently
    }
  };

  const sitePhone =
    config?.general?.whatsapp_number ||
    config?.general?.support_phone ||
    config?.data?.general?.whatsapp_number ||
    config?.data?.general?.support_phone ||
    "";

  const insideDhakaFee = Number(config?.shipping?.inside_dhaka_fee ?? 70);
  const outsideDhakaFee = Number(config?.shipping?.outside_dhaka_fee ?? 130);
  const freeShippingThreshold = Number(config?.shipping?.free_shipping_threshold ?? 3000);

  const modelHeading = useMemo(() => {
    const cat = product?.category?.name || "";
    if (/samsung/i.test(cat)) return "Model For Samsung";
    if (/iphone/i.test(cat)) return "Model For iPhone";
    if (/oneplus/i.test(cat)) return "Model For OnePlus";
    if (/xiaomi|redmi/i.test(cat)) return "Model For Xiaomi";
    if (/pixel/i.test(cat)) return "Model For Pixel";
    return "Select Phone Model";
  }, [product]);

  // Extract dynamic custom option groups (e.g. Phone Model, Color, Shape, Material) or legacy Model/Color
  const optionGroups = useMemo(
    () => extractProductOptionGroups(product?.variants, modelHeading),
    [product?.variants, modelHeading]
  );

  // Helper to get a variant's normalized map matching optionGroups names
  const getVariantOptionMap = (v: any): Record<string, string> => {
    const map: Record<string, string> = {};
    const hasCustom = v?.attributes && typeof v.attributes === "object" && Object.keys(v.attributes).length > 0;
    if (hasCustom) {
      for (const [k, val] of getVariantAttributes(v)) {
        map[k] = val;
      }
    } else {
      if (v?.size) map[modelHeading] = String(v.size).trim();
      if (v?.color) map["Color Option"] = String(v.color).trim();
    }
    return map;
  };

  // Auto-select first active variant's attributes when product loads
  useEffect(() => {
    if (!product?.variants?.length) return;
    const activeList = product.variants.filter((v: any) => v.is_active !== false);
    const firstValid = activeList[0] || product.variants[0];
    if (!firstValid) return;
    const initialMap = getVariantOptionMap(firstValid);
    setSelectedAttrs((prev) => {
      const hasValidSelection =
        Object.keys(prev).length > 0 &&
        optionGroups.every((g) => prev[g.name] && g.values.includes(prev[g.name]));
      return hasValidSelection ? prev : initialMap;
    });
  }, [product?.id, optionGroups]);

  const handleSelectOption = (optionName: string, value: string) => {
    const candidate = { ...selectedAttrs, [optionName]: value };
    const variantsList = (product?.variants || []).filter((v: any) => v.is_active !== false);
    const exact = variantsList.find((v: any) => {
      const vMap = getVariantOptionMap(v);
      return optionGroups.every((g) => !candidate[g.name] || vMap[g.name] === candidate[g.name]);
    });
    if (exact) {
      setSelectedAttrs(getVariantOptionMap(exact));
    } else {
      const closest = variantsList.find((v: any) => getVariantOptionMap(v)[optionName] === value);
      if (closest) {
        setSelectedAttrs(getVariantOptionMap(closest));
      } else {
        setSelectedAttrs(candidate);
      }
    }
  };

  const selectedVariant = useMemo(() => {
    if (!product?.variants?.length) return null;
    const activeList = product.variants.filter((v: any) => v.is_active !== false);
    const list = activeList.length > 0 ? activeList : product.variants;
    if (optionGroups.length === 0) return list[0] || null;
    return (
      list.find((v: any) => {
        const vMap = getVariantOptionMap(v);
        return optionGroups.every((g) => !selectedAttrs[g.name] || vMap[g.name] === selectedAttrs[g.name]);
      }) || list[0] || null
    );
  }, [product, selectedAttrs, optionGroups]);

  const totalStock = useMemo(() => {
    if (!selectedVariant) return 0;
    if (Array.isArray((selectedVariant as any).stocks)) {
      return (selectedVariant as any).stocks.reduce((acc: number, s: any) => acc + Number(s.quantity || 0), 0);
    }
    if (typeof (selectedVariant as any).total_stock === "number") {
      return (selectedVariant as any).total_stock;
    }
    return 0;
  }, [selectedVariant]);

  useEffect(() => {
    if (totalStock > 0 && quantity > totalStock) {
      setQuantity(totalStock);
    }
  }, [totalStock, quantity]);

  const isOutOfStock = !selectedVariant || totalStock <= 0;
  const canAddToCart = !isOutOfStock;

  const rawVariantPrice = Number((selectedVariant as any)?.price) || 0;
  const rawVariantDiscount = Number((selectedVariant as any)?.discount_price) || 0;
  const rawProductBase = Number(product?.base_price) || 0;
  const rawProductDiscount = Number(product?.discount_price) || 0;

  const basePrice = rawVariantPrice > 0 ? rawVariantPrice : rawProductBase;
  const activeDiscount = rawVariantDiscount > 0 ? rawVariantDiscount : (rawProductDiscount > 0 ? rawProductDiscount : 0);
  const hasDiscount = activeDiscount > 0 && activeDiscount < basePrice;
  const currentPrice = hasDiscount ? activeDiscount : basePrice;
  const discountPct = (hasDiscount && basePrice > 0) ? Math.round((1 - currentPrice / basePrice) * 100) : 0;
  const savingsAmount = hasDiscount ? basePrice - currentPrice : 0;

  const images: string[] = useMemo(() => {
    const list: string[] = [];
    const seen = new Set<string>();
    const pushUrl = (raw: any) => {
      if (!raw) return;
      const resolved = getImageUrl(raw);
      if (resolved && !seen.has(resolved)) {
        seen.add(resolved);
        list.push(resolved);
      }
    };
    if (Array.isArray(product?.images) && product.images.length > 0) {
      product.images.forEach((img: any) => pushUrl(img));
    } else if (product?.primary_image) {
      pushUrl(product.primary_image);
    }
    if (Array.isArray(product?.variants)) {
      product.variants.forEach((v: any) => {
        if (v?.image_url) pushUrl(v.image_url);
      });
    }
    return list.length > 0 ? list : [PLACEHOLDER_PRODUCT_SVG];
  }, [product]);

  // Automatically switch main product image when customer selects a Color / Variant with an assigned photo
  useEffect(() => {
    const rawVarImg = (selectedVariant as any)?.image_url;
    if (!rawVarImg) return;
    const resolvedVarImg = getImageUrl(rawVarImg);
    const matchIdx = images.findIndex((src) => src === resolvedVarImg);
    if (matchIdx >= 0) {
      setActiveImg(matchIdx);
    }
  }, [selectedVariant?.id, (selectedVariant as any)?.image_url, images]);

  const whatsappLink = getWhatsAppUrl(sitePhone, product?.name);

  // Dynamic SEO title, meta description & Product JSON-LD structured data
  useEffect(() => {
    if (!product?.name || typeof document === "undefined") return;
    document.title = `${product.name} | Stylish Case BD`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && product.description) {
      const cleanDesc = String(product.description).replace(/\s+/g, " ").trim().slice(0, 155);
      if (cleanDesc) metaDesc.setAttribute("content", cleanDesc);
    }
  }, [product?.name, product?.description]);

  const productJsonLd = useMemo(() => {
    if (!product?.name) return null;
    const siteBase = (process.env.NEXT_PUBLIC_SITE_URL || "https://stylishcasebd.com").replace(/\/+$/, "");
    const reviewsList = Array.isArray((product as any).reviews) ? (product as any).reviews : [];
    const avgRating =
      reviewsList.length > 0
        ? Number(
          (
            reviewsList.reduce((acc: number, r: any) => acc + Number(r.rating || 5), 0) /
            reviewsList.length
          ).toFixed(1)
        )
        : null;

    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: String(product.description || product.name).slice(0, 300),
      sku: selectedVariant?.sku || product.sku_prefix || String(product.id),
      image: images.filter((u) => u && !u.startsWith("data:")),
      brand: {
        "@type": "Brand",
        name: product.brand || "Stylish Case BD",
      },
      offers: {
        "@type": "Offer",
        url: `${siteBase}/products/${product.slug}`,
        priceCurrency: "BDT",
        price: Number(currentPrice || 0).toFixed(2),
        availability: isOutOfStock
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
      },
      ...(avgRating && reviewsList.length > 0
        ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating,
            reviewCount: reviewsList.length,
          },
        }
        : {}),
    };
  }, [product, selectedVariant, images, currentPrice, isOutOfStock]);

  const handleAddToCart = () => {
    if (!product) return;

    const variantToAdd = selectedVariant || product.variants?.[0] || {
      id: product.id,
      size: null,
      color: null,
      attributes: Object.keys(selectedAttrs).length > 0 ? selectedAttrs : null,
      price: product.base_price,
      discount_price: product.discount_price,
    };

    addItem(product, variantToAdd as any, quantity);
    setAdded(true);
    setIsCartOpen(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!product) return;
    const variantToAdd = selectedVariant || product.variants?.[0] || {
      id: product.id,
      size: null,
      color: null,
      attributes: Object.keys(selectedAttrs).length > 0 ? selectedAttrs : null,
      price: product.base_price,
      discount_price: product.discount_price,
    };

    if (typeof window !== "undefined") {
      sessionStorage.setItem("stylishcase_direct_buy", JSON.stringify({
        id: variantToAdd.id.toString(),
        product,
        variant: variantToAdd,
        quantity,
      }));
    }

    setIsCartOpen(false);
    router.push("/checkout?mode=direct");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F]" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex flex-col items-center justify-center gap-5 p-4">
        <h1 className="text-2xl font-serif font-bold text-[#12231E]">Product Not Found</h1>
        <Link
          href="/products"
          className="px-6 py-2.5 rounded-full bg-[#0E3A2F] text-white text-xs font-semibold hover:bg-[#0A2B23] transition-colors"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-4 sm:py-8 px-3.5 sm:px-6 lg:px-8 text-[#12231E] pb-28 md:pb-16">
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      <div className="max-w-6xl mx-auto">

        {/* ── Breadcrumb Navigation ── */}
        <nav className="flex items-center gap-2 text-xs text-[#5A6B65] mb-4 sm:mb-6 flex-wrap">
          <Link href="/" className="hover:text-[#0E3A2F] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#0E3A2F] transition-colors">Shop</Link>
          {product.category?.name && (
            <>
              <span>/</span>
              <Link
                href={product.category?.id ? `/products?category_id=${product.category.id}` : "/products"}
                className="hover:text-[#0E3A2F] transition-colors"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#12231E] font-semibold truncate max-w-[240px]">{product.name}</span>
        </nav>

        {/* ── Main Elevated White Showcase Card ── */}
        <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-[0_4px_20px_rgba(14,58,47,0.05)] p-4 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start">

            {/* LEFT: Soft Stone Photo Frame + 4-Column Thumbnail Grid */}
            <div className="w-full">
              <div className="relative aspect-square w-full rounded-2xl bg-[#F7F6F2] overflow-hidden border border-[#ECEAE4] flex items-center justify-center">
                <img
                  key={activeImg}
                  src={images[activeImg]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {hasDiscount && discountPct > 0 && (
                  <span className="absolute top-3.5 left-3.5 bg-[#D9534F] text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm z-10">
                    -{discountPct}% OFF
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleToggleWishlist}
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  className={`absolute top-3.5 right-3.5 w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition-all z-10 cursor-pointer ${isWishlisted
                      ? "bg-[#D9534F] text-white"
                      : "bg-white/95 text-[#0E3A2F] hover:bg-[#E6F1ED]"
                    }`}
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
                </button>
                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImg(i => (i - 1 + images.length) % images.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#0E3A2F] shadow-md flex items-center justify-center hover:bg-white z-10 cursor-pointer"
                      aria-label="Previous image"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setActiveImg(i => (i + 1) % images.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 text-[#0E3A2F] shadow-md flex items-center justify-center hover:bg-white z-10 cursor-pointer"
                      aria-label="Next image"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2.5 sm:gap-3 mt-3">
                  {images.slice(0, 8).map((src, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`relative aspect-square rounded-xl overflow-hidden bg-[#F4F3EF] border-2 transition-all cursor-pointer ${i === activeImg
                          ? "border-[#0E3A2F] shadow-sm"
                          : "border-transparent opacity-75 hover:opacity-100 hover:border-[#E7E5DF]"
                        }`}
                    >
                      <img src={src} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: Editorial Serif Organic Luxury Buy Box */}
            <div className="w-full space-y-5">
              {/* Availability & Category Pills */}
              <div className="flex items-center gap-2 flex-wrap">
                {product.category?.name && (
                  <span className="px-3 py-1 rounded-full bg-[#F3F2EE] text-[#5A6B65] text-[11px] font-semibold">
                    {product.category.name}
                  </span>
                )}
                {isOutOfStock ? (
                  <span className="px-3 py-1 rounded-full bg-[#F8EAE8] text-[#C94A3D] text-[11px] font-bold">
                    Out of Stock
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-[#E6F1ED] text-[#0E3A2F] text-[11px] font-bold">
                    ● In Stock
                  </span>
                )}
              </div>

              {/* 1. Bold Editorial Serif Product Title */}
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#12231E] tracking-tight leading-[1.25]">
                {product.name}
              </h1>

              {/* 2. Coral-Red Sale Price + Gray Strikethrough + Savings Pill */}
              <div className="flex items-center gap-3 flex-wrap pb-2 border-b border-[#ECEAE4]">
                <span className="text-2xl sm:text-3xl font-bold text-[#C94A3D] tracking-tight">
                  {formatCurrency(currentPrice)}
                </span>
                {hasDiscount && (
                  <span className="text-lg sm:text-xl text-[#9CA3AF] line-through font-normal">
                    {formatCurrency(basePrice)}
                  </span>
                )}
                {hasDiscount && savingsAmount > 0 && (
                  <span className="bg-[#F8EAE8] text-[#C94A3D] text-xs font-bold px-3.5 py-1 rounded-full">
                    Save {formatCurrency(savingsAmount)} ({discountPct}%)
                  </span>
                )}
              </div>

              {/* 3. Clean Product Code Row */}
              {(selectedVariant?.sku || product.sku_prefix) && (
                <p className="text-xs sm:text-sm text-[#5A6B65]">
                  <span className="font-semibold text-[#12231E]">Product Code:</span>{" "}
                  <span className="font-mono">{selectedVariant?.sku || product.sku_prefix}</span>
                </p>
              )}

              {/* 4. Dynamic Custom Variant Selectors (Model, Color, Shape, Material, etc.) */}
              {optionGroups.map((group) => (
                <div key={group.name} className="space-y-2.5 pt-1">
                  <label className="block text-sm font-semibold text-[#12231E]">
                    <span className="text-[#D9534F] mr-1">*</span>
                    {group.name}
                    {selectedAttrs[group.name] && (
                      <span className="ml-2 text-xs font-bold text-[#0E3A2F]">
                        — {selectedAttrs[group.name]}
                      </span>
                    )}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {group.values.map((val) => {
                      const isSelected = selectedAttrs[group.name] === val;
                      const isCompatible = (product?.variants || []).some((v: any) => {
                        if (v.is_active === false) return false;
                        const vMap = getVariantOptionMap(v);
                        if (vMap[group.name] !== val) return false;
                        return optionGroups.every(
                          (other) =>
                            other.name === group.name ||
                            !selectedAttrs[other.name] ||
                            vMap[other.name] === selectedAttrs[other.name]
                        );
                      });
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() => handleSelectOption(group.name, val)}
                          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#0E3A2F] text-white border-[#0E3A2F] shadow-[0_3px_12px_rgba(14,58,47,0.28)]"
                              : isCompatible
                                ? "bg-[#F8F7F4] text-[#12231E] border-[#E0DDD5] hover:border-[#0E3A2F] hover:bg-[#E6F1ED]/60"
                                : "bg-[#F8F7F4] text-[#9CA3AF] border-dashed border-[#E0DDD5] hover:border-[#0E3A2F]"
                          }`}
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Active Selected Variant Confirmation Strip */}
              {selectedVariant && optionGroups.length > 0 && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#E6F1ED] border border-[#0E3A2F]/20 text-xs font-semibold text-[#0E3A2F]">
                  <span>সিলেক্ট করা ভ্যারিয়েন্ট:</span>
                  <span className="font-bold">{formatVariantLabel(selectedVariant)}</span>
                </div>
              )}

              {/* 6. Quantity Stepper */}
              <div className="pt-1 flex items-center gap-3">
                <span className="text-sm font-semibold text-[#12231E]">Quantity:</span>
                <div className="flex items-center border border-[#E0DDD5] rounded-full h-10 bg-[#F8F7F4] px-1.5 w-28">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={isOutOfStock || quantity <= 1}
                    className="w-8 h-8 flex items-center justify-center font-bold text-[#12231E] hover:bg-white rounded-full transition-colors disabled:opacity-30 cursor-pointer"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center font-semibold text-sm text-[#12231E]">
                    {isOutOfStock ? 0 : quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(totalStock, q + 1))}
                    disabled={isOutOfStock || quantity >= totalStock}
                    className="w-8 h-8 flex items-center justify-center font-bold text-[#12231E] hover:bg-white rounded-full transition-colors disabled:opacity-30 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* 7. Dual Pill Action CTA Row */}
              <div className="pt-2 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!canAddToCart}
                    className={`h-12 rounded-full font-semibold text-sm border-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${added
                        ? "bg-[#1D7A57] border-[#1D7A57] text-white"
                        : "bg-white border-[#0E3A2F] text-[#0E3A2F] hover:bg-[#E6F1ED]"
                      }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{added ? "Added ✓" : "Add to Cart"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={!canAddToCart}
                    className="h-12 rounded-full font-semibold text-sm bg-[#0E3A2F] hover:bg-[#0A2B23] text-white transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Order Now</span>
                  </button>
                </div>

                {/* Direct WhatsApp Inquiry Button (shown only when WhatsApp/Hotline is configured) */}
                {whatsappLink && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-11 rounded-full border border-[#1D7A57]/30 bg-[#E6F1ED]/70 hover:bg-[#E6F1ED] flex items-center justify-center gap-2 text-[#0E3A2F] transition-all text-xs sm:text-sm font-semibold"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>Order or Inquire via WhatsApp</span>
                  </a>
                )}
              </div>

              {/* 8. Trust Highlights */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#ECEAE4] text-xs text-[#5A6B65]">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#0E3A2F] shrink-0" />
                  <span>Fast Nationwide COD</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#0E3A2F] shrink-0" />
                  <span>100% Precision Model Fit</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bangladesh-First Bangla Combo / Bundle Upsell Box ── */}
        {Array.isArray((product as any).bundle_upsells) && (product as any).bundle_upsells.length > 0 && (
          <BundleUpsellBox
            mainProduct={product}
            mainVariant={selectedVariant}
            mainQuantity={quantity}
            upsells={(product as any).bundle_upsells}
            comboConfig={(product as any).combo_config}
            insideDhakaFee={insideDhakaFee}
            outsideDhakaFee={outsideDhakaFee}
            freeShippingThreshold={freeShippingThreshold}
          />
        )}

        {/* ── Product Description & Shipping Cards ── */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-3xl p-6 border border-[#EAE8E2] shadow-[0_2px_12px_rgba(14,58,47,0.03)]">
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#12231E] mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#0E3A2F]" />
              <span>Product Specifications &amp; Details</span>
            </h2>
            <div className="text-xs sm:text-sm text-[#465952] leading-relaxed whitespace-pre-line">
              {product.description ||
                "Premium protective mobile accessory engineered with shock-absorbing edges, raised camera bezel protection, and precision tactile cutouts."}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-[#EAE8E2] shadow-[0_2px_12px_rgba(14,58,47,0.03)]">
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#12231E] mb-3 flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#0E3A2F]" />
              <span>Shipping &amp; Delivery Policy</span>
            </h2>
            <div className="text-xs sm:text-sm text-[#465952] leading-relaxed space-y-2">
              <p>• Fast delivery across all 64 districts via Steadfast Courier.</p>
              <p>• Inside Dhaka: ৳{insideDhakaFee} (24–48 hours) | Outside Dhaka: ৳{outsideDhakaFee} (48–72 hours).</p>
              {freeShippingThreshold > 0 && (
                <p>• Free Nationwide Delivery on orders of ৳{freeShippingThreshold.toLocaleString()} or more.</p>
              )}
              <p>• Doorstep inspection &amp; Cash on Delivery (COD) supported on every order.</p>
            </div>
          </div>
        </div>

        {/* ── Customer Reviews & Verified Buyer Form ── */}
        <div className="mt-8 bg-white rounded-3xl p-5 sm:p-8 border border-[#EAE8E2] shadow-[0_2px_12px_rgba(14,58,47,0.03)] space-y-6">
          {(() => {
            const approvedReviews: any[] = Array.isArray((product as any).reviews) ? (product as any).reviews : [];
            const avgRating =
              approvedReviews.length > 0
                ? (approvedReviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) / approvedReviews.length).toFixed(1)
                : null;
            return (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ECEAE4] pb-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#12231E]">
                      Customer Reviews
                    </h2>
                    <p className="text-xs text-[#5A6B65] mt-0.5">
                      Verified feedback from Stylish Case BD buyers
                    </p>
                  </div>
                  {avgRating && (
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F8F7F4] border border-[#EAE8E2]">
                      <div className="flex items-center gap-0.5 text-[#F4B400]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${i < Math.round(Number(avgRating)) ? "fill-[#F4B400] text-[#F4B400]" : "text-[#D8D4C9]"}`}
                          />
                        ))}
                      </div>
                      <span className="text-sm font-bold text-[#12231E]">{avgRating}/5</span>
                      <span className="text-xs text-[#5A6B65]">({approvedReviews.length})</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Approved Reviews List */}
                  <div className="lg:col-span-7 space-y-3.5">
                    {approvedReviews.length === 0 ? (
                      <div className="rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2] p-6 text-center space-y-1.5">
                        <p className="font-serif font-bold text-sm text-[#12231E]">No reviews yet</p>
                        <p className="text-xs text-[#5A6B65]">
                          Ordered and received this item? Be the first to share your experience.
                        </p>
                      </div>
                    ) : (
                      approvedReviews.map((rev: any) => (
                        <div
                          key={rev.id}
                          className="rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2] p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className="h-8 w-8 rounded-full bg-[#0E3A2F] text-white text-xs font-bold flex items-center justify-center">
                                {(rev.customer?.name || "C").charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="text-xs font-bold text-[#12231E]">
                                  {rev.customer?.name || "Verified Buyer"}
                                </p>
                                <p className="text-[10px] text-[#1D7A57] font-semibold">
                                  ✓ Verified Purchase
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-0.5 text-[#F4B400]">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${i < Number(rev.rating || 5) ? "fill-[#F4B400] text-[#F4B400]" : "text-[#D8D4C9]"}`}
                                />
                              ))}
                            </div>
                          </div>
                          {rev.comment && (
                            <p className="text-xs sm:text-sm text-[#465952] leading-relaxed">
                              {rev.comment}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Write a Review Form */}
                  <div className="lg:col-span-5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2] p-5 space-y-4">
                    <h3 className="font-serif font-bold text-base text-[#12231E]">Write a Review</h3>
                    {!isCustomerLoggedIn ? (
                      <div className="space-y-3 text-xs text-[#5A6B65]">
                        <p>Sign in with your customer account to review items from your delivered orders.</p>
                        <Link
                          href="/login"
                          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold transition-colors"
                        >
                          Sign In to Review
                        </Link>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitReview} className="space-y-3.5">
                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#12231E] block">Your Rating</label>
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewRating(star)}
                                aria-label={`Rate ${star} stars`}
                                className="p-0.5 cursor-pointer"
                              >
                                <Star
                                  className={`w-6 h-6 transition-colors ${star <= reviewRating
                                      ? "fill-[#F4B400] text-[#F4B400]"
                                      : "text-[#D8D4C9] hover:text-[#F4B400]"
                                    }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-semibold text-[#12231E] block">Your Review</label>
                          <textarea
                            rows={3}
                            required
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Share how the fit, finish, and protection feel..."
                            className="w-full rounded-2xl border border-[#E0DDD5] bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#12231E] outline-none focus:border-[#0E3A2F] resize-none"
                          />
                        </div>

                        {reviewFeedback && (
                          <div
                            className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${reviewFeedback.type === "success"
                                ? "bg-[#E6F1ED] text-[#1D7A57]"
                                : "bg-[#F8EAE8] text-[#C94A3D]"
                              }`}
                          >
                            {reviewFeedback.text}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={submitReviewMutation.isPending}
                          className="w-full h-10 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                        >
                          {submitReviewMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            "Submit Review"
                          )}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </>
            );
          })()}
        </div>

        {/* ── Related Products ── */}
        <div className="mt-8 bg-white rounded-3xl p-5 sm:p-7 border border-[#EAE8E2] shadow-[0_2px_12px_rgba(14,58,47,0.03)]">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#12231E] mb-5">
            You May Also Like
          </h2>
          <RelatedCases currentSlug={slug} categoryId={product.category_id} />
        </div>
      </div>

      {/* ── Bottom Floating Buy Bar (Mobile Sticky) ── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#E7E5DF] p-2.5 px-4 shadow-lg flex items-center gap-2">
        {whatsappLink && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="w-11 h-11 rounded-full border border-[#E0DDD5] bg-[#F8F7F4] flex items-center justify-center text-[#0E3A2F] shrink-0"
            title="WhatsApp Chat"
          >
            <MessageCircle className="w-5 h-5 text-[#25D366]" />
          </a>
        )}

        <button
          onClick={handleAddToCart}
          disabled={!canAddToCart}
          className="flex-1 h-11 rounded-full border-2 border-[#0E3A2F] bg-white text-[#0E3A2F] font-semibold text-xs flex items-center justify-center gap-1.5"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>{added ? "Added ✓" : "Add to Cart"}</span>
        </button>

        <button
          onClick={handleBuyNow}
          disabled={!canAddToCart}
          className="flex-1 h-11 rounded-full bg-[#0E3A2F] text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Zap className="w-4 h-4" />
          <span>Order Now</span>
        </button>
      </div>
    </div>
  );
}

function RelatedCases({ currentSlug, categoryId }: { currentSlug: string; categoryId?: number | null }) {
  const { data, isLoading } = useStorefrontProducts();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="aspect-[3/4] animate-pulse bg-[#F3F2EE] rounded-2xl" />
        ))}
      </div>
    );
  }

  const allOthers = (data?.data || []).filter((p: any) => p.slug !== currentSlug);
  const sameCategory = categoryId
    ? allOthers.filter((p: any) => Number(p.category_id) === Number(categoryId))
    : [];
  const otherCategory = categoryId
    ? allOthers.filter((p: any) => Number(p.category_id) !== Number(categoryId))
    : allOthers;
  const products = [...sameCategory, ...otherCategory].slice(0, 4);
  if (!products.length) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
      {products.map((product: any) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
