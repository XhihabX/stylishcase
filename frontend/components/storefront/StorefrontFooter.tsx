"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  PhoneCall,
  BadgeCheck,
  Instagram,
  Facebook,
  Youtube,
  Home,
  Store,
  List,
  MessageCircle,
  User,
  CreditCard,
  Heart,
  Search,
  X,
  ChevronRight,
} from "lucide-react";
import { useStorefrontConfig, useStorefrontCategories } from "@/lib/hooks/useStorefront";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";

export default function StorefrontFooter() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: config } = useStorefrontConfig();
  const { data: categories } = useStorefrontCategories();

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showCategoriesSheet, setShowCategoriesSheet] = useState(false);
  const [mobileSearch, setMobileSearch] = useState("");

  const general = config?.general || (config as any)?.data?.general || (config as any) || {};
  const siteName = general.store_name || general.site_name || "Stylish Case BD";
  const supportPhone = (general.support_phone || "").trim();
  const facebookUrl = (general.facebook_url || "").trim();
  const facebookPageName = (general.facebook_page_name || "").trim() || siteName;
  const facebookFollowers = (general.facebook_followers_text || "").trim();
  const rawWhatsapp = (general.whatsapp_number || supportPhone || "").replace(/[^0-9]/g, "");
  const whatsappNumber = rawWhatsapp.startsWith("01") ? `88${rawWhatsapp}` : rawWhatsapp;
  const instagramUrl = (general.instagram_url || "").trim();
  const youtubeUrl = (general.youtube_url || "").trim();
  const tiktokUrl = (general.tiktok_url || "").trim();

  const hasAnySocial = Boolean(facebookUrl || instagramUrl || youtubeUrl || tiktokUrl);
  const liveCategories: any[] = Array.isArray(categories) ? categories : [];

  const { data: cmsPages } = useQuery({
    queryKey: ["published-pages"],
    queryFn: async () => {
      try {
        const res = await apiClient.get("/pages");
        return res.data.data as Array<{ id: number; title: string; slug: string; footer_section: string; show_in_footer: boolean }>;
      } catch {
        return [];
      }
    },
  });

  const footerPages = cmsPages?.filter(p => p.show_in_footer) || [];
  const companyPages = footerPages.filter(p => (p.footer_section || "Company") === "Company" && !["about", "contact"].includes(p.slug));
  const legalPages = footerPages.filter(p => p.footer_section === "Legal" && !["terms", "privacy"].includes(p.slug));
  const getPageUrl = (slug: string) => {
    if (["about", "contact", "terms", "privacy"].includes(slug)) {
      return `/${slug}`;
    }
    return `/pages/${slug}`;
  };

  const handleMobileSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = mobileSearch.trim();
    setShowSearchModal(false);
    if (q) {
      router.push(`/products?search=${encodeURIComponent(q)}`);
      setMobileSearch("");
    } else {
      router.push("/products");
    }
  };

  const isHome = pathname === "/" || pathname === "";
  const isShop = pathname?.startsWith("/products");
  const isAccount = pathname?.startsWith("/account") || pathname?.startsWith("/login") || pathname?.startsWith("/register");

  return (
    <>
      <footer className="bg-[#505050] text-white pt-12 pb-8 border-t border-neutral-600/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ── Multi-Column Left-Aligned Dedicated Desktop & Mobile Grid ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 text-left items-start pb-10 border-b border-neutral-600/60">

            {/* Column 1 (4 Cols): Store Support, Phone & WhatsApp */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2 text-[#E87A1E] font-bold text-xs sm:text-sm tracking-wider uppercase">
                <PhoneCall className="h-4 w-4 shrink-0 text-[#E87A1E]" />
                <span>CUSTOMER CARE &amp; SUPPORT</span>
              </div>

              <div className="space-y-1">
                {supportPhone ? (
                  <a
                    href={`tel:${supportPhone}`}
                    className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight hover:text-[#E87A1E] transition-colors block font-mono"
                  >
                    {supportPhone}
                  </a>
                ) : (
                  <p className="text-xl font-extrabold text-white tracking-tight">{siteName}</p>
                )}
                <p className="text-sm font-semibold text-neutral-300">Mobile Accessories Specialists</p>
                <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
                  Track your order, inquire about phone model compatibility or exchanges, and get doorstep verification assistance.
                </p>
              </div>

              {whatsappNumber.length >= 10 && (
                <div className="pt-1">
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs sm:text-sm font-black transition-all shadow-lg shadow-emerald-950/30 active:scale-95 group"
                  >
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
                    </span>
                    <MessageCircle className="h-4 w-4 fill-white" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>
              )}
            </div>

            {/* Column 2 (2 Cols): Company Links */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="font-extrabold text-xs sm:text-sm uppercase tracking-wider text-white border-b border-neutral-600/40 pb-2">
                Company
              </h4>
              <ul className="space-y-2.5 text-xs text-neutral-300">
                <li><Link href="/about" className="hover:text-white transition-colors block">About Us</Link></li>
                <li><Link href="/" className="hover:text-white transition-colors block">{siteName}</Link></li>
                <li><Link href="/products" className="hover:text-white transition-colors block">All Accessories</Link></li>
                {companyPages.length > 0 && companyPages.map(p => (
                  <li key={p.id}>
                    <Link href={getPageUrl(p.slug)} className="hover:text-white transition-colors block">{p.title}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3 (2 Cols): Legal & Care Links */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="font-extrabold text-xs sm:text-sm uppercase tracking-wider text-white border-b border-neutral-600/40 pb-2">
                Legal &amp; Care
              </h4>
              <ul className="space-y-2.5 text-xs text-neutral-300">
                <li><Link href="/terms" className="hover:text-white transition-colors block">Terms of Service</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors block">Privacy Policy</Link></li>
                <li><Link href="/account" className="hover:text-white transition-colors block">Order Tracking</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors block">Customer Care</Link></li>
                {legalPages.length > 0 && legalPages.map(p => (
                  <li key={p.id}>
                    <Link href={getPageUrl(p.slug)} className="hover:text-white transition-colors block">{p.title}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4 (4 Cols): Follow Us & Facebook Widget */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center gap-2 text-[#E87A1E] font-bold text-xs sm:text-sm tracking-wider uppercase">
                <span className="w-4 h-4 rounded-full bg-[#E87A1E]/20 text-[#E87A1E] flex items-center justify-center font-black text-[11px]">
                  ✓
                </span>
                <span>FOLLOW US</span>
              </div>

              {hasAnySocial ? (
                <>
                  <div className="flex items-center gap-4 text-white py-0.5">
                    {instagramUrl && (
                      <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#E87A1E] transition-colors" title="Instagram">
                        <Instagram className="h-5 w-5" />
                      </a>
                    )}
                    {tiktokUrl && (
                      <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#E87A1E] transition-colors" title="TikTok">
                        <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.81 4.47V12.9a8.27 8.27 0 0 0 5.78 2.29V11.7a4.84 4.84 0 0 1-3.77-4.25v-.76h3.77z"/></svg>
                      </a>
                    )}
                    {facebookUrl && (
                      <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#E87A1E] transition-colors" title="Facebook">
                        <Facebook className="h-5 w-5 fill-current" />
                      </a>
                    )}
                    {youtubeUrl && (
                      <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#E87A1E] transition-colors" title="YouTube">
                        <Youtube className="h-5 w-5" />
                      </a>
                    )}
                  </div>

                  {facebookUrl && (
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#EBEBEB] hover:bg-[#E2E2E2] rounded-2xl p-3 sm:p-3.5 text-slate-900 shadow-sm border border-neutral-300/80 flex items-center justify-between gap-3 max-w-md transition-all duration-200 block group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-11 w-11 rounded-full bg-[#1877F2] flex items-center justify-center shrink-0 shadow-sm">
                          <Facebook className="h-6 w-6 text-white fill-white" />
                        </div>
                        <div className="min-w-0 text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                              {facebookPageName}
                            </span>
                            <BadgeCheck className="h-4 w-4 text-[#1877F2] fill-[#1877F2] text-white shrink-0" />
                          </div>
                          {facebookFollowers && (
                            <p className="text-xs text-slate-600 truncate mt-0.5 font-medium">
                              {facebookFollowers}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="ml-auto shrink-0 flex items-center">
                        <span className="px-3.5 py-1.5 rounded-full bg-[#1877F2] group-hover:bg-[#166fe5] text-white text-xs font-black tracking-wider transition-colors shadow-xs">
                          Follow
                        </span>
                      </div>
                    </a>
                  )}
                </>
              ) : (
                <p className="text-xs text-neutral-400 leading-relaxed max-w-xs">
                  Stay tuned for our official social pages and exclusive mobile accessory drops.
                </p>
              )}
            </div>

          </div>

          {/* ── Bottom Bar: Nationwide COD Notice & Copyright ── */}
          <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-300">
            <div className="flex items-center gap-3 text-left">
              <CreditCard className="h-5 w-5 text-neutral-400 shrink-0" />
              <p className="text-xs text-neutral-300">
                Cash on Delivery (COD) available nationwide with doorstep inspection across Bangladesh.
              </p>
            </div>

            <div className="text-right shrink-0">
              <p className="text-xs text-neutral-400">
                Copyright &copy; {new Date().getFullYear()} {siteName}. All Rights Reserved.
              </p>
            </div>
          </div>

        </div>
      </footer>

      {/* ── LOWER FOOTER BANNER ── */}
      <div className="bg-[#F7F7F8] border-t border-neutral-300/80 py-4 pb-24 md:pb-4 text-center space-y-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs sm:text-sm font-semibold text-slate-800 flex items-center justify-center gap-1.5 flex-wrap">
            <span>Your order is packed daily with care and</span>
            <Heart className="h-4 w-4 text-rose-500 fill-rose-500 inline shrink-0" />
            <span>delivered nationwide!</span>
          </p>
        </div>
      </div>

      {/* ── FLOATING CIRCULAR BLACK CHAT BUBBLE (Exact Reference Screenshots 1, 2, 3) ── */}
      {whatsappNumber.length >= 10 ? (
        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-12 right-3 md:bottom-6 md:right-6 z-50 w-12 h-12 rounded-full bg-[#000000] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.35)] hover:scale-105 active:scale-95 transition-all"
          aria-label="Direct WhatsApp Chat"
        >
          <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 4h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
            <path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3.5-3H11a2 2 0 0 1-1.73-1H15a3 3 0 0 0 3-3V9h1z" opacity="0.9" />
          </svg>
        </a>
      ) : (
        <Link
          href="/contact"
          className="fixed bottom-12 right-3 md:bottom-6 md:right-6 z-50 w-12 h-12 rounded-full bg-[#000000] text-white flex items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.35)] hover:scale-105 active:scale-95 transition-all"
          aria-label="Contact Customer Support"
        >
          <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4 4h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
            <path d="M19 9h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v3l-3.5-3H11a2 2 0 0 1-1.73-1H15a3 3 0 0 0 3-3V9h1z" opacity="0.9" />
          </svg>
        </Link>
      )}

      {/* ── MOBILE INSTANT SEARCH MODAL (Triggered by Bottom Bar SEARCH) ── */}
      {showSearchModal && (
        <div
          className="md:hidden fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-start justify-center pt-16 px-4"
          onClick={() => setShowSearchModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-serif font-bold text-sm text-neutral-900">Search Accessories</span>
              <button
                type="button"
                onClick={() => setShowSearchModal(false)}
                className="p-1 text-neutral-500 hover:text-neutral-900"
                aria-label="Close Search"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleMobileSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  autoFocus
                  value={mobileSearch}
                  onChange={(e) => setMobileSearch(e.target.value)}
                  placeholder="Search iPhone, Samsung, Charger..."
                  className="w-full border border-neutral-300 rounded-lg pl-9 pr-3 py-2.5 text-sm text-neutral-900 focus:outline-none focus:border-[#d4602c]"
                />
                <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg bg-[#1f5c35] text-white text-xs font-serif font-semibold"
              >
                Go
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── MOBILE CATEGORIES SLIDE-UP SHEET (Triggered by Bottom Bar CATEGORIES) ── */}
      {showCategoriesSheet && (
        <div
          className="md:hidden fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-end justify-center"
          onClick={() => setShowCategoriesSheet(false)}
        >
          <div
            className="w-full bg-white rounded-t-2xl p-5 pb-8 max-h-[70vh] overflow-y-auto shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <span className="font-serif font-bold text-base text-neutral-900">All Categories</span>
              <button
                type="button"
                onClick={() => setShowCategoriesSheet(false)}
                className="p-1 text-neutral-500 hover:text-neutral-900"
                aria-label="Close Categories"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {liveCategories.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-sm text-neutral-500">No categories added yet.</p>
                <Link
                  href="/products"
                  onClick={() => setShowCategoriesSheet(false)}
                  className="inline-block px-4 py-2 rounded-lg bg-[#1f5c35] text-white text-xs font-serif font-semibold"
                >
                  Browse All Products
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-neutral-100">
                <Link
                  href="/products"
                  onClick={() => setShowCategoriesSheet(false)}
                  className="flex items-center justify-between py-3 text-sm font-serif font-semibold text-[#d4602c]"
                >
                  <span>All Products</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
                {liveCategories.map((cat: any) => (
                  <Link
                    key={cat.id}
                    href={`/products?category_id=${cat.id}`}
                    onClick={() => setShowCategoriesSheet(false)}
                    className="flex items-center justify-between py-3 text-sm font-serif text-neutral-900 hover:text-[#d4602c]"
                  >
                    <span>{cat.name}</span>
                    <ChevronRight className="h-4 w-4 text-neutral-400" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── STICKY 5-TAB MOBILE BOTTOM NAVIGATION BAR (Exact Reference with Vertical Hairlines) ── */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-neutral-200 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
      >
        <div className="grid grid-cols-5 divide-x divide-neutral-200 text-center">

          {/* 1. HOME */}
          <Link
            href="/"
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              isHome ? "text-[#d4602c]" : "text-neutral-600 hover:text-[#d4602c]"
            }`}
          >
            <Home className="h-5 w-5 stroke-[1.75]" />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">HOME</span>
          </Link>

          {/* 2. SHOP */}
          <Link
            href="/products"
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              isShop ? "text-[#d4602c]" : "text-neutral-600 hover:text-[#d4602c]"
            }`}
          >
            <Store className="h-5 w-5 stroke-[1.75]" />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">SHOP</span>
          </Link>

          {/* 3. CATEGORIES */}
          <button
            type="button"
            onClick={() => setShowCategoriesSheet(true)}
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              showCategoriesSheet ? "text-[#d4602c]" : "text-neutral-600 hover:text-[#d4602c]"
            }`}
          >
            <List className="h-5 w-5 stroke-[1.75]" />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">CATEGORIES</span>
          </button>

          {/* 4. SEARCH */}
          <button
            type="button"
            onClick={() => setShowSearchModal(true)}
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              showSearchModal ? "text-[#d4602c]" : "text-neutral-600 hover:text-[#d4602c]"
            }`}
          >
            <Search className="h-5 w-5 stroke-[1.75]" />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">SEARCH</span>
          </button>

          {/* 5. ACCOUNT */}
          <Link
            href="/account"
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              isAccount ? "text-[#d4602c]" : "text-neutral-600 hover:text-[#d4602c]"
            }`}
          >
            <User className="h-5 w-5 stroke-[1.75]" />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">ACCOUNT</span>
          </Link>

        </div>
      </nav>
    </>
  );
}
