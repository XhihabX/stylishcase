"use client";

import Link from "next/link";
import { useStorefrontProducts, useStorefrontCategories } from "@/lib/hooks/useStorefront";
import ProductCard from "@/components/storefront/ProductCard";
import HomeCustomerReviews from "@/components/storefront/HomeCustomerReviews";
import { Truck, ShieldCheck, PhoneCall, Gift, Smartphone } from "lucide-react";

function CategoryLineIcon({ name }: { name: string }) {
  const n = (name || "").toLowerCase();

  // Lens Protector — square 3-lens camera shield (Screenshot 1 tile 2)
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

  // Samsung Case — sleek vertical pill camera cutout (Screenshot 1 tile 3)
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

  // Charger / Adapter / Cable (Screenshot 1 tile 4)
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

  // Glass Protector / Screen Guard (Screenshot 1 tile 5)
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

  // Accessories / Watch / Audio / Gadgets (Screenshot 1 tile 6)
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

  // Default / iPhone Case — flagship case with square camera module (Screenshot 1 tile 1)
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

  const allProducts: any[] = Array.isArray(sfData) ? sfData : (sfData?.data || []);
  const liveCategories: any[] = Array.isArray(sfCategories)
    ? sfCategories.filter((c: any) => !c.parent_id).slice(0, 6)
    : [];
  const ready = !isLoading;

  const newArrivals = allProducts.slice(0, 12);
  const moreCollection = allProducts.slice(12, 20);

  return (
    <div className="min-h-screen bg-white text-neutral-900 pb-24 md:pb-16">

      {/* ── 1. Category Quick-Access Grid (Exact 3x2 Mobile / 6x1 Desktop Reference Match) ── */}
      {liveCategories.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-7">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-4">
            {liveCategories.map((cat: any) => (
              <Link
                key={cat.id}
                href={`/products?category_id=${cat.id}`}
                className="flex flex-col items-center justify-between py-4 sm:py-5 px-2 rounded-xl border border-[#c89a7e] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:border-[#d4602c] hover:shadow-md transition-all group cursor-pointer text-center min-h-[118px] sm:min-h-[136px]"
              >
                <div className="flex-1 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <CategoryLineIcon name={cat.name} />
                </div>
                <span className="font-serif text-[12.5px] sm:text-sm font-normal text-neutral-900 group-hover:text-[#d4602c] transition-colors leading-tight mt-2 line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── 2. New Arrival Section (Warm Burnt-Orange Serif Heading + Clean View More) ── */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-7 sm:pt-10">
        <div className="flex items-baseline justify-between mb-4 sm:mb-6">
          <h1 className="font-serif text-[25px] sm:text-3xl font-normal text-[#d4602c] tracking-tight leading-none">
            New Arrival
          </h1>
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
              Add categories and products from the Stylish Case BD Admin Portal to display them right here.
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

      {/* ── 3. Additional Collection Section (Shown automatically once catalog grows beyond 12 items) ── */}
      {moreCollection.length > 0 && (
        <section className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-10 sm:pt-14">
          <div className="flex items-baseline justify-between mb-4 sm:mb-6">
            <h2 className="font-serif text-[23px] sm:text-3xl font-normal text-[#d4602c] tracking-tight leading-none">
              More Accessories
            </h2>
            <Link
              href="/products"
              className="font-serif text-[18px] sm:text-2xl font-normal text-neutral-900 hover:text-[#d4602c] transition-colors leading-none"
            >
              View All
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {moreCollection.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* ── 4. Verified Customer Reviews Carousel ── */}
      <HomeCustomerReviews />

      {/* ── 5. Nationwide COD Trust Bar ── */}
      <section className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 mt-8">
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
