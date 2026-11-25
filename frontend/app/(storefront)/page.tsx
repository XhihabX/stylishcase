"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useStorefrontProducts, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { useProductCategories } from "@/lib/hooks/useProducts";
import ProductCard from "@/components/storefront/ProductCard";
import HomeCustomerReviews from "@/components/storefront/HomeCustomerReviews";
import {
  Smartphone,
  Camera,
  ShieldCheck,
  Zap,
  Plug,
  Headphones,
  Truck,
  ShieldAlert,
  PhoneCall,
  Gift,
  ArrowRight,
  Layers,
  Sparkles
} from "lucide-react";

export default function StorefrontHomePage() {
  const { data: sfData, isLoading } = useStorefrontProducts();
  const { data: sfConfig } = useStorefrontConfig();
  const { data: dbCategories } = useProductCategories();

  const allProducts: any[] = Array.isArray(sfData) ? sfData : (sfData?.data || []);
  const ready = !isLoading;

  const [currentSlide, setCurrentSlide] = useState(0);
  const heroSlides = [
    {
      title: "Premium Collection",
      subtitle: "YOUR STYLE, OUR CASE",
      tagline: "Exclusive iPhone & Samsung Flagship Covers",
      badge: "100% SATISFACTION GUARANTEE",
      cta: "Shop Now",
      link: "/products",
      bgGradient: "from-neutral-950 via-neutral-900 to-neutral-950",
    },
    {
      title: "MagSafe & Shockproof Cases",
      subtitle: "STYLE · PROTECTION · PERFECTION",
      tagline: "Military-grade drop protection with sleek precision",
      badge: "FREE NATIONWIDE DELIVERY",
      cta: "Explore Cases",
      link: "/products?category=iphone-case",
      bgGradient: "from-[#0a0a0d] via-[#121218] to-[#0a0a0d]",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide((p) => (p + 1) % heroSlides.length), 6000);
    return () => clearTimeout(timer);
  }, [heroSlides.length]);

  // Quick Category items matching user reference screenshot
  const quickCategories = [
    {
      id: "iphone-case",
      name: "iPhone Case",
      icon: (
        <svg className="w-8 h-8 text-neutral-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="6" y="2" width="12" height="20" rx="3" />
          <rect x="8" y="4" width="4" height="4" rx="1" />
          <line x1="10" y1="18" x2="14" y2="18" />
        </svg>
      ),
      link: "/products?category=iphone-case",
    },
    {
      id: "lens-protector",
      name: "Lens Protector",
      icon: (
        <svg className="w-8 h-8 text-neutral-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <circle cx="9" cy="9" r="2.5" />
          <circle cx="15" cy="9" r="2.5" />
          <circle cx="9" cy="15" r="2.5" />
          <circle cx="15" cy="15" r="1.5" />
        </svg>
      ),
      link: "/products?category=lens-protector",
    },
    {
      id: "samsung-case",
      name: "Samsung Case",
      icon: (
        <svg className="w-8 h-8 text-neutral-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <line x1="8" y1="4" x2="8" y2="9" />
          <line x1="12" y1="4" x2="12" y2="9" />
          <circle cx="12" cy="18" r="1" />
        </svg>
      ),
      link: "/products?category=samsung-case",
    },
    {
      id: "charger",
      name: "Charger",
      icon: (
        <svg className="w-8 h-8 text-neutral-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="7" y="9" width="10" height="11" rx="2" />
          <line x1="10" y1="4" x2="10" y2="9" />
          <line x1="14" y1="4" x2="14" y2="9" />
          <path d="M12 12v3" />
        </svg>
      ),
      link: "/products?category=charger",
    },
    {
      id: "glass-protector",
      name: "Glass Protector",
      icon: (
        <svg className="w-8 h-8 text-neutral-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="7" y="3" width="10" height="18" rx="2" />
          <line x1="9" y1="5" x2="15" y2="19" strokeDasharray="2 2" />
        </svg>
      ),
      link: "/products?category=glass-protector",
    },
    {
      id: "accessories",
      name: "Accessories",
      icon: (
        <svg className="w-8 h-8 text-neutral-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      ),
      link: "/products?category=accessories",
    },
  ];

  const newArrivals = allProducts.slice(0, 12);
  const featuredCases = allProducts.filter((p) => {
    const name = (p.name || "").toLowerCase();
    const cat = (p.category?.name || "").toLowerCase();
    return name.includes("case") || name.includes("cover") || cat.includes("case");
  }).slice(0, 8);

  return (
    <div className="min-h-screen bg-white text-neutral-900 pb-16">

      {/* ── 1. Hero Luxury Banner ── */}
      <section className="relative overflow-hidden bg-black text-white">
        <div className={`w-full py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r ${heroSlides[currentSlide].bgGradient} transition-all duration-700`}>
          <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            
            {/* Left Content */}
            <div className="md:col-span-7 space-y-4 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-[#d4af37]/20 border border-[#d4af37]/40 px-3.5 py-1 rounded-full text-xs font-bold text-[#e5b85d] tracking-widest uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>{heroSlides[currentSlide].badge}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-black tracking-tight text-white leading-tight">
                {heroSlides[currentSlide].title}
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 font-medium max-w-xl">
                {heroSlides[currentSlide].tagline}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-4">
                <Link
                  href={heroSlides[currentSlide].link}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-[#d4af37] to-[#e5b85d] text-black font-extrabold text-sm tracking-wider uppercase shadow-lg hover:opacity-90 active:scale-95 transition-all flex items-center gap-2"
                >
                  <span>{heroSlides[currentSlide].cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/products?category=iphone-case"
                  className="px-6 py-3 rounded-full border border-neutral-700 hover:border-neutral-400 text-white font-bold text-sm tracking-wider uppercase transition-colors"
                >
                  View iPhone Covers
                </Link>
              </div>
            </div>

            {/* Right Highlights Cards */}
            <div className="md:col-span-5 hidden md:grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 text-left space-y-1">
                <ShieldCheck className="w-6 h-6 text-[#d4af37]" />
                <h4 className="font-bold text-sm text-white">Perfect Protection</h4>
                <p className="text-xs text-neutral-400">Military-grade shockproof bumper cases</p>
              </div>
              <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 text-left space-y-1">
                <Smartphone className="w-6 h-6 text-[#d4af37]" />
                <h4 className="font-bold text-sm text-white">Precision Fit</h4>
                <p className="text-xs text-neutral-400">Tailored cutouts for camera and buttons</p>
              </div>
              <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 text-left space-y-1">
                <Zap className="w-6 h-6 text-[#d4af37]" />
                <h4 className="font-bold text-sm text-white">MagSafe Ready</h4>
                <p className="text-xs text-neutral-400">Strong magnetic charging alignment</p>
              </div>
              <div className="p-4 rounded-2xl bg-neutral-900/80 border border-neutral-800 text-left space-y-1">
                <Truck className="w-6 h-6 text-[#d4af37]" />
                <h4 className="font-bold text-sm text-white">Fast Delivery</h4>
                <p className="text-xs text-neutral-400">Cash on delivery all over Bangladesh</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── 2. Quick Category Cards (Exact Reference from Screenshot) ── */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
          {quickCategories.map((cat) => (
            <Link
              key={cat.id}
              href={cat.link}
              className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-xl border border-[#d8b49e] bg-white hover:border-[#e8590c] hover:shadow-md transition-all group cursor-pointer text-center"
            >
              <div className="mb-2 group-hover:scale-110 transition-transform">
                {cat.icon}
              </div>
              <span className="text-xs sm:text-sm font-semibold text-neutral-900 group-hover:text-[#e8590c] transition-colors leading-tight">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 3. New Arrival Product Section (Exact Reference Standard) ── */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-5 sm:mb-6 pb-2 border-b border-neutral-200">
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#d05c28] tracking-tight">
            New Arrival
          </h2>
          <Link
            href="/products"
            className="text-xs sm:text-sm font-serif font-semibold text-neutral-900 hover:text-[#d05c28] transition-colors flex items-center gap-1"
          >
            <span>View More</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Product Grid (2-Column Mobile / 4-Column Desktop) */}
        {!ready ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-neutral-100 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : newArrivals.length === 0 ? (
          <div className="text-center py-12 bg-neutral-50 rounded-xl border border-neutral-200">
            <p className="text-neutral-500 font-medium text-sm">Products are loading from store inventory...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ── 4. Mid-Page Campaign Banner: "Style. Protection. Perfection." ── */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 my-10 sm:my-14">
        <div className="rounded-2xl bg-gradient-to-r from-neutral-950 via-neutral-900 to-black text-white p-6 sm:p-8 md:p-10 border border-neutral-800 shadow-xl relative overflow-hidden">
          <div className="max-w-2xl space-y-3 relative z-10">
            <span className="text-xs font-bold text-[#d4af37] tracking-widest uppercase">
              Exclusive Smartphone Protection
            </span>
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold leading-tight">
              Style. Protection. Perfection.
            </h3>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
              Engineered with dual-layer shockproof bumpers, anti-yellowing acrylics, and camera slide shields to keep your flagship device immaculate.
            </p>
            <div className="pt-2 flex items-center gap-4">
              <Link
                href="/products?category=samsung-case"
                className="px-5 py-2.5 rounded-lg bg-[#1a5d38] hover:bg-[#14462a] text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
              >
                Shop Samsung Covers
              </Link>
              <Link
                href="/products"
                className="text-xs font-bold text-neutral-300 hover:text-white underline underline-offset-4 transition-colors"
              >
                Browse All
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. Best Selling Cases Collection ── */}
      {featuredCases.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="flex items-center justify-between mb-5 sm:mb-6 pb-2 border-b border-neutral-200">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-neutral-900 tracking-tight">
              Best Selling Phone Cases
            </h2>
            <Link
              href="/products?category=iphone-case"
              className="text-xs sm:text-sm font-serif font-semibold text-neutral-900 hover:text-[#d05c28] transition-colors"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {featuredCases.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* ── 6. Verified Customer Reviews Carousel ── */}
      <HomeCustomerReviews />

      {/* ── 7. Value Trust Badges Bar ── */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 sm:p-6 bg-neutral-50 rounded-2xl border border-neutral-200 text-center">
          <div className="space-y-1 flex flex-col items-center">
            <Truck className="h-6 w-6 text-[#e8590c]" />
            <h5 className="font-bold text-xs text-neutral-900 uppercase">Fast Delivery</h5>
            <p className="text-[11px] text-neutral-500">Across All 64 Districts</p>
          </div>
          <div className="space-y-1 flex flex-col items-center">
            <ShieldCheck className="h-6 w-6 text-[#e8590c]" />
            <h5 className="font-bold text-xs text-neutral-900 uppercase">100% Genuine</h5>
            <p className="text-[11px] text-neutral-500">Original Certified Accessories</p>
          </div>
          <div className="space-y-1 flex flex-col items-center">
            <PhoneCall className="h-6 w-6 text-[#e8590c]" />
            <h5 className="font-bold text-xs text-neutral-900 uppercase">24/7 Helpline</h5>
            <p className="text-[11px] text-neutral-500">Instant WhatsApp Support</p>
          </div>
          <div className="space-y-1 flex flex-col items-center">
            <Gift className="h-6 w-6 text-[#e8590c]" />
            <h5 className="font-bold text-xs text-neutral-900 uppercase">Cash On Delivery</h5>
            <p className="text-[11px] text-neutral-500">Doorstep Inspection Ready</p>
          </div>
        </div>
      </section>

    </div>
  );
}
