"use client";

import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import { useStorefrontProducts, useStorefrontCategories, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import ProductCard from "@/components/storefront/ProductCard";
import { getImageUrl } from "@/lib/utils";
import { Truck, ShieldCheck, PhoneCall, Gift, Smartphone, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

const DEFAULT_HOME_CATEGORIES = [
  { id: "default-iphone", name: "iPhone Case", href: "/products?search=iPhone" },
  { id: "default-lens", name: "Lens Protector", href: "/products?search=Lens" },
  { id: "default-samsung", name: "Samsung Case", href: "/products?search=Samsung" },
  { id: "default-charger", name: "Charger", href: "/products?search=Charger" },
  { id: "default-glass", name: "Glass Protector", href: "/products?search=Glass" },
  { id: "default-accessories", name: "Accessories", href: "/products" },
];

function CategoryLineIcon({ name }: { name: string }) {
  const n = (name || "").toLowerCase();

  // Lens Protector — square 3-lens camera shield
  if (n.includes("lens") || n.includes("camera")) {
    return (
      <svg className="w-11 h-11 text-neutral-900" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="30" height="30" rx="8" />
        <circle cx="18.5" cy="18.5" r="4.5" />
        <circle cx="18.5" cy="18.5" r="1.5" fill="currentColor" />
        <circle cx="18.5" cy="29.5" r="4.5" />
        <circle cx="18.5" cy="29.5" r="1.5" fill="currentColor" />
        <circle cx="29.5" cy="24" r="4.5" />
        <circle cx="29.5" cy="24" r="1.5" fill="currentColor" />
        <circle cx="29.5" cy="15.5" r="1.4" fill="currentColor" />
        <circle cx="29.5" cy="32.5" r="1.2" fill="currentColor" />
      </svg>
    );
  }

  // Samsung Case — vertical pill camera cutout
  if (n.includes("samsung") || n.includes("android") || n.includes("galaxy") || n.includes("oneplus") || n.includes("pixel")) {
    return (
      <svg className="w-11 h-11 text-neutral-900" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="14" y="6" width="20" height="36" rx="4.5" />
        <rect x="17.5" y="10" width="4.5" height="10" rx="2.2" />
        <circle cx="25.5" cy="13" r="1.2" fill="currentColor" />
        <path d="M18 37h3M27 37h3" />
      </svg>
    );
  }

  // Charger / Adapter / Cable
  if (n.includes("charger") || n.includes("cable") || n.includes("adapter") || n.includes("power") || n.includes("gan")) {
    return (
      <svg className="w-11 h-11 text-neutral-900" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M23 7v6M29 7v6" />
        <rect x="20" y="13" width="12" height="15" rx="2.5" fill="currentColor" />
        <path d="M26 17l-2.2 4h2.5l-1.3 3.5" stroke="#ffffff" strokeWidth="1.6" />
        <path d="M26 28v5c0 4-3 6-6 6s-6-2-6-6V14" />
        <rect x="11.5" y="10" width="5" height="4" rx="1" fill="currentColor" />
      </svg>
    );
  }

  // Glass Protector / Screen Guard
  if (n.includes("glass") || n.includes("screen") || n.includes("protector") || n.includes("tempered")) {
    return (
      <svg className="w-11 h-11 text-neutral-900" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="21" y="6" width="15" height="29" rx="3" />
        <rect x="12" y="12" width="16" height="30" rx="3" fill="#ffffff" />
        <line x1="16" y1="22" x2="23" y2="15" />
        <line x1="16" y1="30" x2="24" y2="22" />
        <line x1="19" y1="35" x2="24" y2="30" />
      </svg>
    );
  }

  // Accessories / Watch / Audio / Gadgets
  if (n.includes("accessor") || n.includes("audio") || n.includes("airpod") || n.includes("earbud") || n.includes("watch") || n.includes("gadget")) {
    return (
      <svg className="w-11 h-11 text-neutral-900" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <rect x="10" y="8" width="9" height="12" rx="2.5" fill="currentColor" />
        <circle cx="32" cy="14" r="5" />
        <path d="M27 14v5M37 14v5" />
        <rect x="11" y="25" width="7" height="14" rx="2" />
        <rect x="22" y="23" width="6" height="10" rx="2" fill="currentColor" />
        <rect x="32" y="25" width="7" height="14" rx="2" />
        <circle cx="25" cy="38" r="2.2" fill="currentColor" />
      </svg>
    );
  }

  // Default / iPhone Case
  return (
    <svg className="w-11 h-11 text-neutral-900" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="11" y="7" width="20" height="34" rx="4" />
      <path d="M31 10h4a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3h-4" />
      <rect x="14.5" y="10.5" width="8.5" height="8.5" rx="2" />
      <circle cx="17.2" cy="13.2" r="1.2" fill="currentColor" />
      <circle cx="20.4" cy="16.4" r="1.2" fill="currentColor" />
      <line x1="15" y1="35" x2="27" y2="35" />
    </svg>
  );
}

export default function StorefrontHomePage() {
  const { data: sfData, isLoading } = useStorefrontProducts();
  const { data: sfCategories } = useStorefrontCategories();
  const { data: sfConfig } = useStorefrontConfig();

  const [activeSlide, setActiveSlide] = useState(0);

  const allProducts: any[] = Array.isArray(sfData) ? sfData : (sfData?.data || []);
  const allCategories: any[] = Array.isArray(sfCategories) ? sfCategories : [];
  const parentCategories: any[] = allCategories.filter((c: any) => !c.parent_id);

  // Build dynamic hero slides from Admin Settings + clean studio fallback
  const heroSlides = useMemo(() => {
    const slides: Array<{
      id: string;
      badge: string;
      title: string;
      subtitle: string;
      ctaText: string;
      ctaHref: string;
      image: string;
    }> = [];

    const p1 = sfConfig?.promo_banner_1;
    const p2 = sfConfig?.promo_banner_2;

    if (p1?.left_image) {
      slides.push({
        id: "admin-1",
        badge: "Featured Collection",
        title: p1.title || "Premium Phone Cases",
        subtitle: p1.subtitle || "MagSafe, Camshield & Drop-Tested Protection for iPhone & Samsung",
        ctaText: p1.left_button_text || "Shop Collection",
        ctaHref: p1.left_button_url || "/products",
        image: getImageUrl(p1.left_image),
      });
    }

    if (p2?.left_image) {
      slides.push({
        id: "admin-2",
        badge: "New Arrivals",
        title: p2.title || "Mobile Accessories",
        subtitle: p2.subtitle || "9H Camera Lens Protectors, Tempered Glass & GaN Fast Chargers",
        ctaText: p2.left_button_text || "Explore Now",
        ctaHref: p2.left_button_url || "/products",
        image: getImageUrl(p2.left_image),
      });
    }

    if (slides.length === 0) {
      slides.push(
        {
          id: "studio-1",
          badge: "STYLISH CASE BD • NEW COLLECTION",
          title: "Luxury Cases Built to Protect",
          subtitle: "Flagship iPhone & Samsung Covers • MagSafe • Camshield • Nationwide Cash on Delivery",
          ctaText: "Shop Cases Now",
          ctaHref: "/products",
          image: "/hero-cases.jpg",
        },
        {
          id: "studio-2",
          badge: "WHOLESALE & RETAIL • ALL OVER BD",
          title: "Lens Guards, Glass & Fast Chargers",
          subtitle: "Precision-fit 9H sapphire lens rings, anti-yellowing acrylic cases, and certified GaN chargers.",
          ctaText: "Browse Accessories",
          ctaHref: "/products",
          image: "/hero-cases.jpg",
        }
      );
    }

    return slides;
  }, [sfConfig]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  // Always show 6 category tiles (live Admin categories first, graceful default shortcuts if DB is blank)
  const categoryTiles = parentCategories.length > 0
    ? parentCategories.slice(0, 6).map((cat: any) => ({
        id: String(cat.id),
        name: cat.name,
        href: `/products?category_id=${cat.id}`,
        image: cat.image ? getImageUrl(cat.image) : null,
      }))
    : DEFAULT_HOME_CATEGORIES.map((c) => ({ ...c, image: null }));

  const ready = !isLoading;
  const newArrivals = allProducts.slice(0, 8);

  // Build per-category showcase rows for every parent category that has matching products
  const categorySections = useMemo(() => {
    if (!parentCategories.length || !allProducts.length) return [];

    return parentCategories
      .map((parent: any) => {
        const childIds = new Set<number>(
          Array.isArray(parent.children) ? parent.children.map((ch: any) => Number(ch.id)) : []
        );
        childIds.add(Number(parent.id));

        const matched = allProducts.filter((p: any) => {
          const cid = Number(p.category_id || p.category?.id || 0);
          const pid = Number(p.category?.parent_id || 0);
          return childIds.has(cid) || pid === Number(parent.id);
        });

        return {
          category: parent,
          products: matched.slice(0, 8),
        };
      })
      .filter((sec) => sec.products.length > 0);
  }, [parentCategories, allProducts]);

  const currentSlide = heroSlides[activeSlide % heroSlides.length] || heroSlides[0];

  return (
    <div className="min-h-screen bg-white text-neutral-900 pb-24 md:pb-14">

      {/* ── 1. Desktop & Responsive Hero Banner Slider (bdapplee.com Showcase Framing) ── */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-5">
        <div className="relative rounded-xl overflow-hidden bg-neutral-950 border border-neutral-200 shadow-sm h-[185px] sm:h-[280px] lg:h-[360px] group">
          <img
            src={currentSlide.image}
            alt={currentSlide.title}
            className="w-full h-full object-cover object-center opacity-85 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent" />

          <div className="absolute inset-0 flex flex-col justify-center px-5 sm:px-10 lg:px-14 max-w-2xl space-y-2 sm:space-y-3.5">
            <span className="inline-flex w-fit items-center px-2.5 py-0.5 rounded bg-[#e66437] text-white text-[9px] sm:text-[11px] font-bold uppercase tracking-widest">
              {currentSlide.badge}
            </span>
            <h1 className="font-serif text-xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight drop-shadow-sm">
              {currentSlide.title}
            </h1>
            <p className="text-[11px] sm:text-sm text-neutral-200 line-clamp-2 max-w-lg">
              {currentSlide.subtitle}
            </p>
            <div className="pt-1">
              <Link
                href={currentSlide.ctaHref}
                className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-md bg-[#1f5c35] hover:bg-[#174728] text-white text-xs sm:text-sm font-serif font-semibold shadow-md transition-colors"
              >
                <span>{currentSlide.ctaText}</span>
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Link>
            </div>
          </div>

          {/* Slider Arrows & Dots */}
          {heroSlides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
                aria-label="Previous Banner"
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/50 hover:bg-[#e66437] text-white items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
                aria-label="Next Banner"
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-black/50 hover:bg-[#e66437] text-white items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                {heroSlides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Slide ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === activeSlide ? "w-6 bg-[#e66437]" : "w-2 bg-white/60 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── 2. Category Quick-Access Grid (Exact 3x2 Mobile / 6x1 Desktop bdapplee.com Reference) ── */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-4">
          {categoryTiles.map((cat) => (
            <Link
              key={cat.id}
              href={cat.href}
              className="flex flex-col items-center justify-between py-4 sm:py-5 px-2 rounded-xl border border-[#c89a7e] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:border-[#d4602c] hover:shadow-md transition-all group cursor-pointer text-center min-h-[118px] sm:min-h-[136px]"
            >
              <div className="flex-1 flex items-center justify-center group-hover:scale-105 transition-transform">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-11 h-11 object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <CategoryLineIcon name={cat.name} />
                )}
              </div>
              <span className="font-serif text-[12.5px] sm:text-sm font-normal text-neutral-900 group-hover:text-[#d4602c] transition-colors leading-tight mt-2 line-clamp-2">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 3. New Arrival Section (Warm Burnt-Orange Serif Heading + Clean View More) ── */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-7 sm:pt-10">
        <div className="flex items-baseline justify-between mb-4 sm:mb-6">
          <h2 className="font-serif text-[25px] sm:text-3xl font-normal text-[#d4602c] tracking-tight leading-none">
            New Arrival
          </h2>
          <Link
            href="/products"
            className="font-serif text-[19px] sm:text-2xl font-normal text-neutral-900 hover:text-[#d4602c] transition-colors leading-none"
          >
            View More
          </Link>
        </div>

        {/* 2-Column Mobile / 4-Column Desktop Product Grid */}
        {!ready ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-neutral-100 animate-pulse rounded-md" />
            ))}
          </div>
        ) : newArrivals.length === 0 ? (
          <div className="text-center py-14 px-6 bg-neutral-50 rounded-xl border border-neutral-200 space-y-2">
            <Smartphone className="h-9 w-9 text-[#d4602c] mx-auto opacity-80" />
            <p className="font-serif text-base sm:text-lg text-neutral-900">
              New Mobile Accessories Coming Soon
            </p>
            <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto">
              Add categories and products from the Stylish Case BD Admin Portal to showcase them here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ── 4. Dynamic Per-Category Product Rows (bdapplee.com Multi-Section Flow) ── */}
      {categorySections.map(({ category, products }) => (
        <section key={category.id} className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-9 sm:pt-12">
          <div className="flex items-baseline justify-between mb-4 sm:mb-6">
            <h2 className="font-serif text-[23px] sm:text-3xl font-normal text-[#d4602c] tracking-tight leading-none">
              {category.name}
            </h2>
            <Link
              href={`/products?category_id=${category.id}`}
              className="font-serif text-[18px] sm:text-2xl font-normal text-neutral-900 hover:text-[#d4602c] transition-colors leading-none"
            >
              View More
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {products.map((product: any) => (
              <ProductCard key={`${category.id}-${product.id}`} product={product} />
            ))}
          </div>
        </section>
      ))}

      {/* ── 5. Clean Nationwide COD Trust Strip ── */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-10 sm:pt-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 bg-neutral-50 rounded-xl border border-neutral-200 text-center">
          <div className="space-y-1 flex flex-col items-center">
            <Truck className="h-5 w-5 text-[#d4602c]" />
            <h5 className="font-serif font-bold text-xs text-neutral-900">Fast Delivery</h5>
            <p className="text-[11px] text-neutral-500">Across All 64 Districts</p>
          </div>
          <div className="space-y-1 flex flex-col items-center">
            <ShieldCheck className="h-5 w-5 text-[#d4602c]" />
            <h5 className="font-serif font-bold text-xs text-neutral-900">100% Genuine</h5>
            <p className="text-[11px] text-neutral-500">Precision-Fit Accessories</p>
          </div>
          <div className="space-y-1 flex flex-col items-center">
            <PhoneCall className="h-5 w-5 text-[#d4602c]" />
            <h5 className="font-serif font-bold text-xs text-neutral-900">Quick Support</h5>
            <p className="text-[11px] text-neutral-500">Model &amp; Order Help</p>
          </div>
          <div className="space-y-1 flex flex-col items-center">
            <Gift className="h-5 w-5 text-[#d4602c]" />
            <h5 className="font-serif font-bold text-xs text-neutral-900">Cash On Delivery</h5>
            <p className="text-[11px] text-neutral-500">Doorstep Inspection Ready</p>
          </div>
        </div>
      </section>

    </div>
  );
}
