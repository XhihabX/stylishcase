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
  Search,
  X,
  ChevronRight,
  ChevronDown,
  Smartphone,
  MapPin,
  PackageSearch,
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
  const [openMobileSection, setOpenMobileSection] = useState<"shop" | "service" | "policies" | null>(null);

  const toggleMobileSection = (section: "shop" | "service" | "policies") => {
    setOpenMobileSection((prev) => (prev === section ? null : section));
  };

  const general = config?.general || (config as any)?.data?.general || (config as any) || {};
  const siteName = general.store_name || general.site_name || "Stylish Case BD";
  const supportPhone = (general.support_phone || "").trim();
  const storeAddress = (general.store_address || "Dhaka, Bangladesh").trim();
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
  const parentCategories = liveCategories.filter((c: any) => !c.parent_id);

  const { data: cmsPages } = useQuery({
    queryKey: ["published-pages"],
    queryFn: async () => {
      try {
        const res = await apiClient.get("/pages");
        return res.data.data as Array<{
          id: number;
          title: string;
          slug: string;
          footer_section: string;
          show_in_footer: boolean;
        }>;
      } catch {
        return [];
      }
    },
  });

  const footerPages = cmsPages?.filter((p) => p.show_in_footer) || [];
  const companyPages = footerPages.filter(
    (p) => (p.footer_section || "Company") === "Company" && !["about", "contact"].includes(p.slug)
  );
  const legalPages = footerPages.filter(
    (p) => p.footer_section === "Legal" && !["terms", "privacy"].includes(p.slug)
  );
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
  const isProductDetail = Boolean(pathname && /^\/products\/[^/]+/.test(pathname));
  const isAccount =
    pathname?.startsWith("/account") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/register");

  return (
    <>
      <footer className="bg-[#0E3A2F] text-white pt-10 md:pt-14 pb-24 md:pb-8 border-t border-white/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* ── MOBILE ORGANIC LUXURY FOOTER (< md) ── */}
          <div className="md:hidden">
            {/* Centered Brand Identity Header */}
            <div className="flex flex-col items-center text-center pb-7">
              <Link href="/" className="inline-flex flex-col items-center gap-2.5 group">
                <span className="h-11 w-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-[#D6E2C5] shadow-sm">
                  <Smartphone className="h-5 w-5" />
                </span>
                <div>
                  <span className="font-serif font-bold text-lg tracking-tight text-white block leading-none">
                    {siteName}
                  </span>
                  <span className="text-[10px] tracking-[0.22em] uppercase text-[#D6E2C5]/80 font-semibold mt-1.5 block">
                    Protect In Style
                  </span>
                </div>
              </Link>

              <p className="text-xs text-[#E4ECDC]/75 leading-relaxed max-w-xs mt-3.5">
                Precision-fit phone cases, 9H camera lens protectors, MagSafe gear, and fast chargers delivered nationwide across Bangladesh.
              </p>

              <span className="mt-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.07] border border-white/10 text-[11px] font-medium text-[#D6E2C5]/90">
                <MapPin className="h-3 w-3 shrink-0" />
                <span>{storeAddress}</span>
              </span>

              {/* Quick 1-Tap Action Pills */}
              <div className="grid grid-cols-2 gap-2.5 w-full max-w-xs mt-5">
                <Link
                  href="/track-order"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors"
                >
                  <PackageSearch className="h-3.5 w-3.5 text-[#D6E2C5]" />
                  <span>Track Order</span>
                </Link>
                {whatsappNumber.length >= 10 ? (
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#D6E2C5] hover:bg-white text-[#0E3A2F] text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full bg-[#D6E2C5] hover:bg-white text-[#0E3A2F] text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Support</span>
                  </Link>
                )}
              </div>

              {supportPhone && (
                <a
                  href={`tel:${supportPhone}`}
                  className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-white/90 hover:text-[#D6E2C5] font-mono transition-colors"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-[#D6E2C5]" />
                  <span>{supportPhone}</span>
                </a>
              )}

              {hasAnySocial && (
                <div className="flex items-center justify-center gap-2.5 mt-4">
                  {facebookUrl && (
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#D6E2C5] text-white hover:text-[#0E3A2F] flex items-center justify-center transition-colors"
                      title="Facebook"
                      aria-label="Facebook"
                    >
                      <Facebook className="h-4 w-4 fill-current" />
                    </a>
                  )}
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#D6E2C5] text-white hover:text-[#0E3A2F] flex items-center justify-center transition-colors"
                      title="Instagram"
                      aria-label="Instagram"
                    >
                      <Instagram className="h-4 w-4" />
                    </a>
                  )}
                  {tiktokUrl && (
                    <a
                      href={tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#D6E2C5] text-white hover:text-[#0E3A2F] flex items-center justify-center transition-colors"
                      title="TikTok"
                      aria-label="TikTok"
                    >
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.81 4.47V12.9a8.27 8.27 0 0 0 5.78 2.29V11.7a4.84 4.84 0 0 1-3.77-4.25v-.76h3.77z" />
                      </svg>
                    </a>
                  )}
                  {youtubeUrl && (
                    <a
                      href={youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#D6E2C5] text-white hover:text-[#0E3A2F] flex items-center justify-center transition-colors"
                      title="YouTube"
                      aria-label="YouTube"
                    >
                      <Youtube className="h-4 w-4" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Luxury Collapsible Accordion Navigation */}
            <div className="border-t border-b border-white/10 divide-y divide-white/10">
              {/* Accordion 1: Shop */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleMobileSection("shop")}
                  aria-expanded={openMobileSection === "shop"}
                  className="w-full py-4 flex items-center justify-between text-left"
                >
                  <span className="font-serif font-bold text-sm tracking-wide text-white">Shop</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#D6E2C5] transition-transform duration-200 ${
                      openMobileSection === "shop" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openMobileSection === "shop" && (
                  <ul className="pb-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-[#E4ECDC]/80">
                    <li>
                      <Link href="/products" className="hover:text-white transition-colors block py-0.5">
                        All Accessories
                      </Link>
                    </li>
                    <li>
                      <Link href="/products?sort=newest" className="hover:text-white transition-colors block py-0.5">
                        New Arrivals
                      </Link>
                    </li>
                    <li>
                      <Link href="/products?sort=deals" className="hover:text-white transition-colors block py-0.5">
                        Best Deals
                      </Link>
                    </li>
                    {parentCategories.length > 0 ? (
                      parentCategories.slice(0, 3).map((cat: any) => (
                        <li key={cat.id}>
                          <Link
                            href={`/products?category_id=${cat.id}`}
                            className="hover:text-white transition-colors block py-0.5 truncate"
                          >
                            {cat.name}
                          </Link>
                        </li>
                      ))
                    ) : (
                      <>
                        <li>
                          <Link href="/products?search=iPhone" className="hover:text-white transition-colors block py-0.5">
                            iPhone Cases
                          </Link>
                        </li>
                        <li>
                          <Link href="/products?search=Samsung" className="hover:text-white transition-colors block py-0.5">
                            Samsung Cases
                          </Link>
                        </li>
                        <li>
                          <Link href="/products?search=Protector" className="hover:text-white transition-colors block py-0.5">
                            Lens &amp; Glass Guards
                          </Link>
                        </li>
                      </>
                    )}
                  </ul>
                )}
              </div>

              {/* Accordion 2: Customer Service */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleMobileSection("service")}
                  aria-expanded={openMobileSection === "service"}
                  className="w-full py-4 flex items-center justify-between text-left"
                >
                  <span className="font-serif font-bold text-sm tracking-wide text-white">Customer Service</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#D6E2C5] transition-transform duration-200 ${
                      openMobileSection === "service" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openMobileSection === "service" && (
                  <ul className="pb-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-[#E4ECDC]/80">
                    <li>
                      <Link href="/track-order" className="hover:text-white transition-colors block py-0.5">
                        Track Order
                      </Link>
                    </li>
                    <li>
                      <Link href="/account" className="hover:text-white transition-colors block py-0.5">
                        My Account &amp; Orders
                      </Link>
                    </li>
                    <li>
                      <Link href="/wishlist" className="hover:text-white transition-colors block py-0.5">
                        Saved Wishlist
                      </Link>
                    </li>
                    <li>
                      <Link href="/contact" className="hover:text-white transition-colors block py-0.5">
                        Contact Support
                      </Link>
                    </li>
                    <li>
                      <Link href="/about" className="hover:text-white transition-colors block py-0.5">
                        About {siteName}
                      </Link>
                    </li>
                    {companyPages.map((p) => (
                      <li key={p.id}>
                        <Link
                          href={getPageUrl(p.slug)}
                          className="hover:text-white transition-colors block py-0.5 truncate"
                        >
                          {p.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Accordion 3: Support & Policies */}
              <div>
                <button
                  type="button"
                  onClick={() => toggleMobileSection("policies")}
                  aria-expanded={openMobileSection === "policies"}
                  className="w-full py-4 flex items-center justify-between text-left"
                >
                  <span className="font-serif font-bold text-sm tracking-wide text-white">Support &amp; Policies</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#D6E2C5] transition-transform duration-200 ${
                      openMobileSection === "policies" ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openMobileSection === "policies" && (
                  <div className="pb-4 space-y-3">
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-[#E4ECDC]/80">
                      <li>
                        <Link href="/terms" className="hover:text-white transition-colors block py-0.5">
                          Terms &amp; 7-Day Returns
                        </Link>
                      </li>
                      <li>
                        <Link href="/privacy" className="hover:text-white transition-colors block py-0.5">
                          Privacy Policy
                        </Link>
                      </li>
                      {legalPages.map((p) => (
                        <li key={p.id}>
                          <Link
                            href={getPageUrl(p.slug)}
                            className="hover:text-white transition-colors block py-0.5 truncate"
                          >
                            {p.title}
                          </Link>
                        </li>
                      ))}
                    </ul>

                    {facebookUrl && (
                      <a
                        href={facebookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white/10 hover:bg-white/15 rounded-2xl p-2.5 border border-white/15 flex items-center justify-between gap-2.5 transition-colors"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="h-8 w-8 rounded-full bg-[#1877F2] flex items-center justify-center shrink-0">
                            <Facebook className="h-4 w-4 text-white fill-white" />
                          </div>
                          <div className="min-w-0 text-left">
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-xs text-white truncate">
                                {facebookPageName}
                              </span>
                              <BadgeCheck className="h-3.5 w-3.5 text-[#D6E2C5] shrink-0" />
                            </div>
                            {facebookFollowers && (
                              <p className="text-[10px] text-[#E4ECDC]/75 truncate">
                                {facebookFollowers}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-white text-[#0E3A2F] text-[10px] font-bold shrink-0">
                          Follow
                        </span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── DESKTOP Balanced 4-Column Deep Forest Pine Footer Grid (md+) ── */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-12 gap-9 lg:gap-10 text-left items-start pb-11 border-b border-white/10">
            {/* Column 1 (4 Cols): Brand Identity & Social Circles */}
            <div className="lg:col-span-4 space-y-4">
              <Link href="/" className="inline-flex items-center gap-3 group">
                <span className="h-10 w-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#D6E2C5] shrink-0">
                  <Smartphone className="h-5 w-5" />
                </span>
                <div>
                  <span className="font-serif font-bold text-lg tracking-tight text-white block leading-none">
                    {siteName}
                  </span>
                  <span className="text-[10px] tracking-[0.2em] uppercase text-[#D6E2C5]/80 font-semibold mt-1 block">
                    Protect In Style
                  </span>
                </div>
              </Link>

              <p className="text-xs text-[#E4ECDC]/75 leading-relaxed max-w-xs">
                Precision-fit phone cases, 9H camera lens protectors, MagSafe gear, and fast chargers delivered nationwide across Bangladesh.
              </p>

              <p className="text-xs text-[#D6E2C5]/80 inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>{storeAddress}</span>
              </p>

              {hasAnySocial && (
                <div className="flex items-center gap-2.5 pt-1">
                  {facebookUrl && (
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#D6E2C5] text-white hover:text-[#0E3A2F] flex items-center justify-center transition-colors"
                      title="Facebook"
                      aria-label="Facebook"
                    >
                      <Facebook className="h-4 w-4 fill-current" />
                    </a>
                  )}
                  {instagramUrl && (
                    <a
                      href={instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#D6E2C5] text-white hover:text-[#0E3A2F] flex items-center justify-center transition-colors"
                      title="Instagram"
                      aria-label="Instagram"
                    >
                      <Instagram className="h-4 w-4" />
                    </a>
                  )}
                  {tiktokUrl && (
                    <a
                      href={tiktokUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#D6E2C5] text-white hover:text-[#0E3A2F] flex items-center justify-center transition-colors"
                      title="TikTok"
                      aria-label="TikTok"
                    >
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.81 4.47V12.9a8.27 8.27 0 0 0 5.78 2.29V11.7a4.84 4.84 0 0 1-3.77-4.25v-.76h3.77z" />
                      </svg>
                    </a>
                  )}
                  {youtubeUrl && (
                    <a
                      href={youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-9 w-9 rounded-full bg-white/10 hover:bg-[#D6E2C5] text-white hover:text-[#0E3A2F] flex items-center justify-center transition-colors"
                      title="YouTube"
                      aria-label="YouTube"
                    >
                      <Youtube className="h-4 w-4" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Column 2 (2 Cols): Shop */}
            <div className="lg:col-span-2 space-y-3.5">
              <h4 className="font-serif font-bold text-sm text-white">Shop</h4>
              <ul className="space-y-2.5 text-xs text-[#E4ECDC]/75">
                <li>
                  <Link href="/products" className="hover:text-white transition-colors block">
                    All Accessories
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?sort=newest"
                    className="hover:text-white transition-colors block"
                  >
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link
                    href="/products?sort=deals"
                    className="hover:text-white transition-colors block"
                  >
                    Best Deals
                  </Link>
                </li>
                {parentCategories.length > 0 ? (
                  parentCategories.slice(0, 3).map((cat: any) => (
                    <li key={cat.id}>
                      <Link
                        href={`/products?category_id=${cat.id}`}
                        className="hover:text-white transition-colors block truncate"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))
                ) : (
                  <>
                    <li>
                      <Link
                        href="/products?search=iPhone"
                        className="hover:text-white transition-colors block"
                      >
                        iPhone Cases
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/products?search=Samsung"
                        className="hover:text-white transition-colors block"
                      >
                        Samsung Cases
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/products?search=Protector"
                        className="hover:text-white transition-colors block"
                      >
                        Lens &amp; Glass Guards
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* Column 3 (3 Cols): Customer Service */}
            <div className="lg:col-span-3 space-y-3.5">
              <h4 className="font-serif font-bold text-sm text-white">Customer Service</h4>
              <ul className="space-y-2.5 text-xs text-[#E4ECDC]/75">
                <li>
                  <Link href="/track-order" className="hover:text-white transition-colors block">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/account" className="hover:text-white transition-colors block">
                    My Account &amp; Orders
                  </Link>
                </li>
                <li>
                  <Link href="/wishlist" className="hover:text-white transition-colors block">
                    Saved Wishlist
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors block">
                    Contact Support
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white transition-colors block">
                    About {siteName}
                  </Link>
                </li>
                {companyPages.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={getPageUrl(p.slug)}
                      className="hover:text-white transition-colors block"
                    >
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4 (3 Cols): Support & Policies */}
            <div className="lg:col-span-3 space-y-3.5">
              <h4 className="font-serif font-bold text-sm text-white">Support &amp; Policies</h4>

              <ul className="space-y-2.5 text-xs text-[#E4ECDC]/75">
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors block">
                    Terms &amp; 7-Day Returns
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors block">
                    Privacy Policy
                  </Link>
                </li>
                {legalPages.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={getPageUrl(p.slug)}
                      className="hover:text-white transition-colors block"
                    >
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>

              {(supportPhone || whatsappNumber.length >= 10) && (
                <div className="pt-2 space-y-2.5">
                  {supportPhone && (
                    <a
                      href={`tel:${supportPhone}`}
                      className="inline-flex items-center gap-2 text-sm font-bold text-white hover:text-[#D6E2C5] transition-colors font-mono"
                    >
                      <PhoneCall className="h-4 w-4 text-[#D6E2C5]" />
                      <span>{supportPhone}</span>
                    </a>
                  )}
                  {whatsappNumber.length >= 10 && (
                    <div>
                      <a
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D6E2C5] hover:bg-white text-[#0E3A2F] text-xs font-bold transition-colors"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Chat on WhatsApp</span>
                      </a>
                    </div>
                  )}
                </div>
              )}

              {facebookUrl && (
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/10 hover:bg-white/15 rounded-2xl p-2.5 border border-white/15 flex items-center justify-between gap-2.5 transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-[#1877F2] flex items-center justify-center shrink-0">
                      <Facebook className="h-4 w-4 text-white fill-white" />
                    </div>
                    <div className="min-w-0 text-left">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-xs text-white truncate">
                          {facebookPageName}
                        </span>
                        <BadgeCheck className="h-3.5 w-3.5 text-[#D6E2C5] shrink-0" />
                      </div>
                      {facebookFollowers && (
                        <p className="text-[10px] text-[#E4ECDC]/75 truncate">
                          {facebookFollowers}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white text-[#0E3A2F] text-[10px] font-bold shrink-0">
                    Follow
                  </span>
                </a>
              )}
            </div>
          </div>

          {/* ── Single Clean Integrated Bottom Legal Bar ── */}
          <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-3.5 md:gap-4 text-xs text-[#E4ECDC]/70">
            <div className="order-1 md:order-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/10 text-[11px] font-medium text-[#E4ECDC]">
              <span>Bangladesh (BDT ৳)</span>
              <span className="opacity-40">·</span>
              <span className="text-[#D6E2C5]">Nationwide COD</span>
            </div>

            <div className="order-2 md:order-2 flex items-center justify-center flex-wrap gap-x-3 gap-y-1 md:gap-5">
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <span className="md:hidden opacity-30">·</span>
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
              <span className="md:hidden opacity-30">·</span>
              <Link href="/contact" className="hover:text-white transition-colors">
                Support
              </Link>
            </div>

            <p className="order-3 md:order-1 text-center md:text-left text-[11px] md:text-xs text-[#E4ECDC]/60 md:text-[#E4ECDC]/70">
              &copy; {new Date().getFullYear()} {siteName}. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* ── FLOATING CIRCULAR DEEP PINE CHAT BUBBLE (hidden on mobile PDP to avoid sticky buy bar overlap) ── */}
      {whatsappNumber.length >= 10 ? (
        <a
          href={`https://wa.me/${whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${isProductDetail ? "hidden md:flex" : "flex"} fixed bottom-16 right-3.5 md:bottom-6 md:right-6 z-40 w-12 h-12 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white items-center justify-center shadow-[0_6px_20px_rgba(14,58,47,0.35)] border border-white/15 hover:scale-105 active:scale-95 transition-all`}
          aria-label="Direct WhatsApp Chat"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      ) : (
        <Link
          href="/contact"
          className={`${isProductDetail ? "hidden md:flex" : "flex"} fixed bottom-16 right-3.5 md:bottom-6 md:right-6 z-40 w-12 h-12 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white items-center justify-center shadow-[0_6px_20px_rgba(14,58,47,0.35)] border border-white/15 hover:scale-105 active:scale-95 transition-all`}
          aria-label="Contact Customer Support"
        >
          <MessageCircle className="w-5 h-5" />
        </Link>
      )}

      {/* ── MOBILE INSTANT SEARCH MODAL ── */}
      {showSearchModal && (
        <div
          className="md:hidden fixed inset-0 z-[60] bg-[#12231E]/50 backdrop-blur-sm flex items-start justify-center pt-16 px-4"
          onClick={() => setShowSearchModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl border border-[#EAE8E2] space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-serif font-bold text-base text-[#12231E]">
                Search Accessories
              </span>
              <button
                type="button"
                onClick={() => setShowSearchModal(false)}
                className="p-1.5 rounded-full text-[#5A6B65] hover:bg-[#F3F2EE] hover:text-[#12231E]"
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
                  className="w-full bg-[#F3F2EE] border border-[#E7E5DF] rounded-full pl-9 pr-3 py-2.5 text-sm text-[#12231E] placeholder:text-[#5A6B65]/70 focus:outline-none focus:border-[#0E3A2F] focus:bg-white"
                />
                <Search className="h-4 w-4 text-[#5A6B65] absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-semibold transition-colors"
              >
                Go
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── MOBILE CATEGORIES SLIDE-UP SHEET ── */}
      {showCategoriesSheet && (
        <div
          className="md:hidden fixed inset-0 z-[60] bg-[#12231E]/50 backdrop-blur-sm flex items-end justify-center"
          onClick={() => setShowCategoriesSheet(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 pb-8 max-h-[70vh] overflow-y-auto shadow-2xl border-t border-[#EAE8E2] space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAE8E2] pb-3">
              <span className="font-serif font-bold text-base text-[#12231E]">All Categories</span>
              <button
                type="button"
                onClick={() => setShowCategoriesSheet(false)}
                className="p-1.5 rounded-full text-[#5A6B65] hover:bg-[#F3F2EE] hover:text-[#12231E]"
                aria-label="Close Categories"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {liveCategories.length === 0 ? (
              <div className="py-6 text-center space-y-2.5">
                <p className="text-sm text-[#5A6B65]">No categories added yet.</p>
                <Link
                  href="/products"
                  onClick={() => setShowCategoriesSheet(false)}
                  className="inline-block px-5 py-2.5 rounded-full bg-[#0E3A2F] text-white text-xs font-semibold"
                >
                  Browse All Products
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#F3F2EE]">
                <Link
                  href="/products"
                  onClick={() => setShowCategoriesSheet(false)}
                  className="flex items-center justify-between py-3 text-sm font-semibold text-[#0E3A2F]"
                >
                  <span>All Products</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
                {liveCategories.map((cat: any) => (
                  <Link
                    key={cat.id}
                    href={`/products?category_id=${cat.id}`}
                    onClick={() => setShowCategoriesSheet(false)}
                    className="flex items-center justify-between py-3 text-sm font-medium text-[#12231E] hover:text-[#0E3A2F]"
                  >
                    <span>{cat.name}</span>
                    <ChevronRight className="h-4 w-4 text-[#5A6B65]" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── STICKY 5-TAB MOBILE BOTTOM NAVIGATION BAR (hidden on PDP where Sticky Buy Bar occupies bottom-0) ── */}
      {!isProductDetail && (
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE8E2] shadow-[0_-2px_12px_rgba(14,58,47,0.06)]"
      >
        <div className="grid grid-cols-5 divide-x divide-[#F3F2EE] text-center">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              isHome ? "text-[#0E3A2F] font-bold" : "text-[#5A6B65] hover:text-[#0E3A2F]"
            }`}
          >
            <Home className={`h-5 w-5 ${isHome ? "stroke-[2.2]" : "stroke-[1.75]"}`} />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">HOME</span>
          </Link>

          <Link
            href="/products"
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              isShop ? "text-[#0E3A2F] font-bold" : "text-[#5A6B65] hover:text-[#0E3A2F]"
            }`}
          >
            <Store className={`h-5 w-5 ${isShop ? "stroke-[2.2]" : "stroke-[1.75]"}`} />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">SHOP</span>
          </Link>

          <button
            type="button"
            onClick={() => setShowCategoriesSheet(true)}
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              showCategoriesSheet
                ? "text-[#0E3A2F] font-bold"
                : "text-[#5A6B65] hover:text-[#0E3A2F]"
            }`}
          >
            <List className="h-5 w-5 stroke-[1.75]" />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">
              CATEGORIES
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowSearchModal(true)}
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              showSearchModal
                ? "text-[#0E3A2F] font-bold"
                : "text-[#5A6B65] hover:text-[#0E3A2F]"
            }`}
          >
            <Search className="h-5 w-5 stroke-[1.75]" />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">
              SEARCH
            </span>
          </button>

          <Link
            href="/account"
            className={`flex flex-col items-center justify-center py-2 transition-colors ${
              isAccount ? "text-[#0E3A2F] font-bold" : "text-[#5A6B65] hover:text-[#0E3A2F]"
            }`}
          >
            <User className={`h-5 w-5 ${isAccount ? "stroke-[2.2]" : "stroke-[1.75]"}`} />
            <span className="text-[9.5px] font-semibold mt-0.5 tracking-wide uppercase">
              ACCOUNT
            </span>
          </Link>
        </div>
      </nav>
      )}
    </>
  );
}
