"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useStorefrontProducts, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { useProductCategories } from "@/lib/hooks/useProducts";
import { getApiBaseUrl } from "@/lib/api/baseUrl";
import { Truck, RefreshCcw, ShieldCheck, Gem } from "lucide-react";
import ProductCard from "@/components/storefront/ProductCard";
import HomePromoShowcase from "@/components/storefront/HomePromoShowcase";
import HomeCustomerReviews from "@/components/storefront/HomeCustomerReviews";

const PLACEHOLDER_IMG = "https://images.unsplash.com/photo-1578932750294-f5075e85f44a?q=80&w=600&auto=format&fit=crop";

function resolveImage(img: any): string {
  if (!img) return PLACEHOLDER_IMG;

  let raw = "";
  if (typeof img === "string") {
    raw = img;
  } else {
    raw = img.resolved_url || img.url || img.path || img.src || "";
  }

  if (!raw || !raw.trim()) return PLACEHOLDER_IMG;

  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    return raw;
  }

  let path = raw;
  if (path.startsWith("/storage/")) {
    path = path.slice("/storage/".length);
  } else if (path.startsWith("storage/")) {
    path = path.slice("storage/".length);
  } else {
    path = path.replace(/^\//, "");
  }

  const apiBase = getApiBaseUrl().replace(/\/api(\/v\d+)?\/?$/, "");
  return `${apiBase}/storage/${path}`;
}

const ProductGrid = ({
  title, categorySlug, products, ready, rows = 5
}: {
  title: string; categorySlug?: string; products: any[]; ready: boolean; rows?: number;
}) => (
  <section style={{ backgroundColor: "#F5F4FF" }} className="pt-10 pb-12 md:pt-14 md:pb-16 border-b border-[#C7C2F5]/60">
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Section Title & View More */}
      <div className="flex items-center justify-between mb-6 md:mb-8">
        <h2 style={{ color: "#050315" }} className="text-2xl sm:text-3xl md:text-4xl font-serif font-extrabold tracking-wider text-left uppercase">
          {title}
        </h2>
        <Link
          href={categorySlug ? `/products?category=${categorySlug}` : "/products"}
          style={{ color: "#050315" }}
          className="text-xs font-extrabold tracking-widest uppercase hover:opacity-75 transition-opacity border-b-2 border-[#050315] pb-0.5"
        >
          VIEW MORE
        </Link>
      </div>

      {/* Grid Content */}
      {!ready ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5">
          {Array.from({ length: rows * 5 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-[#E0DCFF] animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-12 bg-white/60 rounded-2xl border border-[#C7C2F5]/60 shadow-sm">
          <p className="text-[#050315]/60 font-semibold text-sm sm:text-base">No items available in {title} right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5">
          {products.slice(0, rows * 5).map((p: any) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  </section>
);

export default function StorefrontHomePage() {
  const { data: sfData, isLoading } = useStorefrontProducts();
  const { data: sfConfig } = useStorefrontConfig();
  const { data: dbCategories } = useProductCategories();

  const allProducts = Array.isArray(sfData) ? sfData : (sfData?.data || []);
  const ready = !isLoading;

  const promoBanner1 = sfConfig?.promo_banner_1;
  const promoBanner2 = sfConfig?.promo_banner_2;
  const reviews = sfConfig?.homepage_reviews || [];

  // Strict helper: check if product is a wallet / accessories
  const isWallet = (p: any) => {
    const catId = Number(p.category_id || p.category?.id || 0);
    const catParentId = Number(p.category?.parent_id || 0);
    const catName = (p.category?.name || "").toLowerCase();
    const catSlug = (p.category?.slug || "").toLowerCase();
    const prodName = (p.name || "").toLowerCase();
    
    // Check Category ID 2 ("Wallet") or subcategories
    if (catId === 2 || catParentId === 2 || catId === 10 || catId === 9) return true;
    
    // Check English & Bengali wallet keywords
    const walletTerms = ["wallet", "wallets", "cardholder", "money clip", "মানিব্যাগ", "ওয়ালেট", "ওয়ালেট"];
    return walletTerms.some(t => catName.includes(t) || catSlug.includes(t) || prodName.includes(t));
  };

  // Strict helper: check if product is a panjabi
  const isPanjabi = (p: any) => {
    // If it's a wallet, it CANNOT be a Panjabi
    if (isWallet(p)) return false;

    const catId = Number(p.category_id || p.category?.id || 0);
    const catParentId = Number(p.category?.parent_id || 0);
    const catName = (p.category?.name || "").toLowerCase();
    const catSlug = (p.category?.slug || "").toLowerCase();
    const prodName = (p.name || "").toLowerCase();

    // Check Category ID 1 ("Panjabi") or subcategories
    if (catId === 1 || catParentId === 1 || [5, 6, 8].includes(catId)) return true;

    // Check English & Bengali Panjabi keywords
    const panjabiTerms = ["panjabi", "punjabi", "পাঞ্জাবি", "পাঞ্জাবী", "kurta", "কুর্তা", "dhuti", "ধুতি"];
    if (panjabiTerms.some(t => catName.includes(t) || catSlug.includes(t) || prodName.includes(t))) {
      return true;
    }

    // Default for menswear/apparel that is not a wallet
    return catId !== 2 && catParentId !== 2 && catId !== 10 && catId !== 9;
  };

  // Top-level main parent categories from database
  const mainCategories = dbCategories?.filter(c => !c.parent_id) || [];

  // Function to filter products for a given main category and its subcategories
  const getProductsForCategory = (mainCat: any) => {
    const childIds = new Set([mainCat.id, ...(mainCat.children?.map((ch: any) => ch.id) || [])]);
    const catNameLower = (mainCat.name || "").toLowerCase();

    return allProducts.filter(p => {
      const pCatId = Number(p.category_id || p.category?.id || 0);
      const pCatParentId = Number(p.category?.parent_id || 0);
      const pCatName = (p.category?.name || "").toLowerCase();

      if (childIds.has(pCatId) || childIds.has(pCatParentId)) return true;
      if (pCatName && (pCatName.includes(catNameLower) || catNameLower.includes(pCatName))) return true;

      // Special keyword fallback matching for Panjabi & Wallet
      if (catNameLower.includes("panjabi") || catNameLower.includes("পাঞ্জাবি")) {
        return isPanjabi(p);
      }
      if (catNameLower.includes("wallet") || catNameLower.includes("ওয়ালেট")) {
        return isWallet(p);
      }
      return false;
    });
  };

  // Determine sections to display
  // 1. Panjabi Section (connected to backend main category "Panjabi")
  const panjabiCat = mainCategories.find(c => c.name.toLowerCase().includes("panjabi"));
  const panjabiProducts = panjabiCat ? getProductsForCategory(panjabiCat) : allProducts.filter(isPanjabi);

  // 2. Wallet Section (connected to backend main category "Wallet")
  const walletCat = mainCategories.find(c => c.name.toLowerCase().includes("wallet"));
  const walletProducts = walletCat ? getProductsForCategory(walletCat) : allProducts.filter(isWallet);

  // 3. Any additional main categories added in backend (e.g. Shirts, Accessories, Footwear)
  const additionalCategories = mainCategories.filter(c => 
    !c.name.toLowerCase().includes("panjabi") && !c.name.toLowerCase().includes("wallet")
  );

  const [currentSlide, setCurrentSlide] = useState(0);
  const heroSlides = [
    { image: "/banner1.jpeg", link: "/products" },
    { image: "/banner2.jpeg", link: "/products" },
    { image: "/banner3.jpg",  link: "/products" },
    { image: "/banner4.jpg",  link: "/products" },
  ];

  useEffect(() => {
    const timer = setInterval(() => setCurrentSlide((p) => (p + 1) % heroSlides.length), 5000);
    return () => clearTimeout(timer);
  }, [heroSlides.length]);

  return (
    <div style={{ backgroundColor: "#F5F4FF", color: "#050315" }} className="min-h-screen overflow-x-hidden pb-12">

      {/* ── 1. Hero Banner Slider ──────────────────────────────────── */}
      <div className="w-full bg-[#F5F4FF] pt-4 sm:pt-6 lg:pt-8">
        <section className="relative max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative w-full rounded-xl sm:rounded-2xl overflow-hidden shadow-md">
            <img src={heroSlides[0].image} alt="Spacer" className="w-full h-auto invisible" />
            {heroSlides.map((slide, index) => (
              <div
                key={index}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <Link href={slide.link} className="block w-full h-full">
                  <img src={slide.image} alt={`Banner ${index + 1}`} className="w-full h-full object-contain sm:object-cover" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ── 2. Trust Badges Banner ──────────────────────────────────── */}
      <section className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 my-6 sm:my-8">
        <div className="w-full rounded-2xl bg-[#050315] text-white p-4 sm:p-6 shadow-xl border border-white/10">
          
          {/* Mobile Continuous Auto-Scroll Marquee Bar */}
          <div className="sm:hidden overflow-hidden relative w-full">
            <div className="animate-marquee flex items-center gap-4 py-1">
              <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                <Truck className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-white uppercase leading-tight">FREE SHIPPING</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest mt-0.5">NATIONWIDE</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                <RefreshCcw className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-white uppercase leading-tight">EASY RETURNS</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest mt-0.5">7-DAY POLICY</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-white uppercase leading-tight">100% GENUINE</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest mt-0.5">AUTHENTIC</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                <Gem className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-white uppercase leading-tight">CASH ON DELIVERY</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest mt-0.5">PAY ON RECEIPT</p>
                </div>
              </div>
              {/* Duplicate set for seamless continuous marquee loop */}
              <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                <Truck className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-white uppercase leading-tight">FREE SHIPPING</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest mt-0.5">NATIONWIDE</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                <RefreshCcw className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-white uppercase leading-tight">EASY RETURNS</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest mt-0.5">7-DAY POLICY</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                <ShieldCheck className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-white uppercase leading-tight">100% GENUINE</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest mt-0.5">AUTHENTIC</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/5 px-3 py-2 rounded-xl border border-white/10 shrink-0">
                <Gem className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-white uppercase leading-tight">CASH ON DELIVERY</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest mt-0.5">PAY ON RECEIPT</p>
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Ticker */}
          <div className="hidden sm:block overflow-hidden relative w-full">
            <div className="flex justify-between items-center px-4">
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[11px] font-extrabold tracking-wider text-white uppercase whitespace-nowrap">FREE SHIPPING</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest whitespace-nowrap">NATIONWIDE DELIVERY</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <RefreshCcw className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[11px] font-extrabold tracking-wider text-white uppercase whitespace-nowrap">EASY RETURNS</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest whitespace-nowrap">7-DAY RETURN POLICY</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[11px] font-extrabold tracking-wider text-white uppercase whitespace-nowrap">100% GENUINE</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest whitespace-nowrap">AUTHENTIC QUALITY</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Gem className="w-4 h-4 text-[#FF6F59] shrink-0" />
                <div>
                  <p className="text-[11px] font-extrabold tracking-wider text-white uppercase whitespace-nowrap">CASH ON DELIVERY</p>
                  <p className="text-[8px] font-bold text-[#DEDCFF]/70 uppercase tracking-widest whitespace-nowrap">PAY UPON RECEIPT</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ── 3. Panjabi Collection (5 Rows Grid) ────────────────────── */}
      <ProductGrid
        title="PANJABI"
        categorySlug={(panjabiCat as any)?.slug || "panjabi"}
        products={panjabiProducts}
        ready={ready}
        rows={5}
      />

      {/* ── 4. Mid-Page Promo Showcase Banner 1 (Between Panjabi & Wallet) ── */}
      <HomePromoShowcase
        showcaseType="panjabi"
        title={promoBanner1?.title}
        subtitle={promoBanner1?.subtitle}
        body={promoBanner1?.body}
        tagline={promoBanner1?.tagline}
        leftImage={promoBanner1?.left_image}
        rightImage={promoBanner1?.right_image}
        leftButtonText={promoBanner1?.left_button_text}
        leftButtonUrl={promoBanner1?.left_button_url}
        rightButtonText={promoBanner1?.right_button_text}
        rightButtonUrl={promoBanner1?.right_button_url}
      />

      {/* ── 5. Wallet Collection (3 Rows Grid) ─────────────────────── */}
      <ProductGrid
        title="WALLET"
        categorySlug={(walletCat as any)?.slug || "wallet"}
        products={walletProducts}
        ready={ready}
        rows={3}
      />

      {/* ── 6. Lower Promo Showcase Banner 2 (Under Wallet) ───────── */}
      <HomePromoShowcase
        showcaseType="wallet"
        title={promoBanner2?.title}
        subtitle={promoBanner2?.subtitle}
        body={promoBanner2?.body}
        tagline={promoBanner2?.tagline}
        leftImage={promoBanner2?.left_image}
        rightImage={promoBanner2?.right_image}
        leftButtonText={promoBanner2?.left_button_text}
        leftButtonUrl={promoBanner2?.left_button_url}
        rightButtonText={promoBanner2?.right_button_text}
        rightButtonUrl={promoBanner2?.right_button_url}
      />

      {/* ── 7. Additional Main Categories Added in Backend ──────────── */}
      {additionalCategories.map((cat) => {
        const catProducts = getProductsForCategory(cat);
        const slug = (cat as any).slug || cat.name.toLowerCase().replace(/\s+/g, "-");
        return (
          <ProductGrid
            key={cat.id}
            title={cat.name.toUpperCase()}
            categorySlug={slug}
            products={catProducts}
            ready={ready}
            rows={3}
          />
        );
      })}

      {/* ── 8. Circular Avatar Customer Reviews Showcase (Above Footer) ── */}
      <HomeCustomerReviews reviews={reviews} />

    </div>
  );
}
