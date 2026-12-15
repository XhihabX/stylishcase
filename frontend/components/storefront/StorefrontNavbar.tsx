"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/lib/context/CartContext";
import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth";
import { useStorefrontCategories, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import {
  ShoppingBag,
  Search,
  User,
  Heart,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Home,
  Store,
  Info,
  PhoneCall,
  Truck,
  RotateCcw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useState, useEffect, useRef, Suspense } from "react";
import { formatCurrency, getImageUrl } from "@/lib/utils";

const DEFAULT_SHORTCUT_CATEGORIES = [
  { name: "iPhone Case", href: "/products?search=iPhone" },
  { name: "Lens Protector", href: "/products?search=Lens" },
  { name: "Samsung Case", href: "/products?search=Samsung" },
  { name: "Charger", href: "/products?search=Charger" },
  { name: "Glass Protector", href: "/products?search=Glass" },
  { name: "Accessories", href: "/products" },
];

type NavLinkItem = {
  label: string;
  href: string;
};

function isNavLinkActive(
  linkHref: string,
  pathname: string | null,
  searchParams: ReturnType<typeof useSearchParams> | null
): boolean {
  const cleanPath = (pathname || "/").replace(/\/+$/, "") || "/";
  const [targetPathRaw, targetQuery = ""] = linkHref.split("?");
  const targetPath = targetPathRaw.replace(/\/+$/, "") || "/";

  if (targetPath === "/") {
    return cleanPath === "/";
  }

  if (cleanPath !== targetPath && !cleanPath.startsWith(`${targetPath}/`)) {
    return false;
  }

  // For /products links, distinguish cleanly between Shop, Deals, New Arrivals, and Category links
  if (targetPath === "/products") {
    const activeCatId = searchParams?.get("category_id") || "";
    const activeCat = searchParams?.get("category") || "";
    const activeSort = searchParams?.get("sort") || "";
    const activeSearch = searchParams?.get("search") || "";

    if (!targetQuery) {
      // Plain "Shop" (/products) is active only when no specific category, sort tab, or search is active
      return !activeCatId && !activeCat && !activeSort && !activeSearch;
    }

    const expected = new URLSearchParams(targetQuery);
    const expCatId = expected.get("category_id");
    const expSort = expected.get("sort");
    const expSearch = expected.get("search");

    if (expCatId) return activeCatId === expCatId;
    if (expSort) return activeSort === expSort && !activeCatId && !activeCat;
    if (expSearch) return activeSearch.toLowerCase() === expSearch.toLowerCase();
  }

  return true;
}

function DesktopNavLinks({
  navLinks,
  pathname,
}: {
  navLinks: NavLinkItem[];
  pathname: string | null;
}) {
  const searchParams = useSearchParams();
  return (
    <nav className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none]">
      {navLinks.map((link) => {
        const isActive = isNavLinkActive(link.href, pathname, searchParams);
        return (
          <Link
            key={`${link.label}-${link.href}`}
            href={link.href}
            className={`relative px-3.5 py-1.5 rounded-full text-[13px] whitespace-nowrap transition-all ${
              isActive
                ? "bg-[#E6F1ED] text-[#0E3A2F] font-bold border border-[#0E3A2F]/15 shadow-[0_1px_4px_rgba(14,58,47,0.08)]"
                : "text-[#3B4E47] font-medium border border-transparent hover:text-[#0E3A2F] hover:bg-[#F3F2EE]"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function StorefrontNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { items, setIsCartOpen } = useCart();
  const { user: customer } = useCustomerAuth();
  const { data: categories } = useStorefrontCategories();
  const { data: config } = useStorefrontConfig();

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileCatId, setExpandedMobileCatId] = useState<number | null>(null);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCatDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setCatDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const general = config?.general || (config as any)?.data?.general || {};
  const siteName = general.store_name || general.site_name || "Stylish Case BD";
  const rawLogo = general.site_logo;
  const siteLogo = rawLogo ? getImageUrl(rawLogo) : null;
  const customAnnouncement = (general.announcement_bar_text || "").trim();

  const cartCount = mounted ? items.reduce((acc, item) => acc + item.quantity, 0) : 0;
  const cartSubtotal = mounted
    ? items.reduce((acc, item) => {
        const price =
          Number(item.variant?.discount_price) ||
          Number(item.variant?.price) ||
          Number(item.product?.discount_price) ||
          Number(item.product?.base_price) ||
          0;
        return acc + price * item.quantity;
      }, 0)
    : 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setMobileMenuOpen(false);
    if (q) {
      router.push(`/products?search=${encodeURIComponent(q)}`);
    } else {
      router.push("/products");
    }
  };

  const allCategories: any[] = Array.isArray(categories) ? categories : [];
  const parentCategories = allCategories.filter((c: any) => !c.parent_id);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Shop", href: "/products" },
    { label: "Deals", href: "/products?sort=deals" },
    { label: "New Arrivals", href: "/products?sort=newest" },
    ...(parentCategories.length > 0
      ? parentCategories.slice(0, 3).map((c: any) => ({
          label: c.name,
          href: `/products?category_id=${c.id}`,
        }))
      : [
          { label: "iPhone Cases", href: "/products?search=iPhone" },
          { label: "Samsung Cases", href: "/products?search=Samsung" },
        ]),
    { label: "Track Order", href: "/track-order" },
    { label: "Contact", href: "/contact" },
  ];

  const BrandLogo = ({ compact = false }: { compact?: boolean }) =>
    siteLogo ? (
      <img
        src={siteLogo}
        alt={siteName}
        className={compact ? "h-8 w-auto object-contain" : "h-10 w-auto object-contain"}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = "none";
        }}
      />
    ) : (
      <div className="flex items-center gap-2.5 group">
        {/* Bespoke MagSafe Phone-Case Brand Emblem */}
        <div
          className={`${
            compact ? "w-8 h-8 rounded-lg" : "w-10 h-10 rounded-xl"
          } bg-gradient-to-br from-[#0E3A2F] via-[#134D3E] to-[#0A2921] ring-1 ring-[#C89B3C]/45 shadow-[0_4px_12px_rgba(14,58,47,0.22)] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-[1.03]`}
        >
          <svg
            viewBox="0 0 36 36"
            fill="none"
            className={compact ? "w-5 h-5" : "w-6 h-6"}
            aria-hidden="true"
          >
            {/* Sleek Phone Case Silhouette */}
            <rect
              x="9.5"
              y="4.5"
              width="17"
              height="27"
              rx="4.5"
              fill="#145342"
              stroke="#F7F6F2"
              strokeWidth="1.6"
            />
            {/* Precision Camera Island */}
            <rect
              x="12"
              y="7"
              width="6.5"
              height="6.5"
              rx="1.8"
              fill="#0B2D24"
              stroke="#D6E2C5"
              strokeWidth="1"
            />
            <circle cx="14" cy="9.1" r="0.95" fill="#E4BD64" />
            <circle cx="14" cy="11.6" r="0.95" fill="#D6E2C5" />
            <circle cx="16.5" cy="10.3" r="0.85" fill="#D6E2C5" />
            {/* Signature Warm-Gold MagSafe Ring */}
            <circle cx="18" cy="20" r="4.2" stroke="#E4BD64" strokeWidth="1.7" />
            <line
              x1="18"
              y1="26"
              x2="18"
              y2="28.3"
              stroke="#E4BD64"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            {/* Corner Luxury Glint */}
            <path
              d="M27.5 6.5L28.3 8.2L30 9L28.3 9.8L27.5 11.5L26.7 9.8L25 9L26.7 8.2L27.5 6.5Z"
              fill="#E4BD64"
            />
          </svg>
        </div>

        {/* Highlighted Brand-Matched Wordmark */}
        <div className="flex flex-col leading-none text-left">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              className={`font-serif font-bold tracking-[0.04em] ${
                compact ? "text-[15.5px]" : "text-[20px]"
              }`}
            >
              <span className="text-[#0E3A2F]">STYLISH</span>{" "}
              <span className="bg-gradient-to-r from-[#166E4E] via-[#1D7A57] to-[#B6862C] bg-clip-text text-transparent">
                CASE
              </span>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#0E3A2F] text-[#E4BD64] text-[8.5px] font-extrabold tracking-[0.14em] uppercase leading-none">
              BD
            </span>
          </div>
          <span className="text-[8.5px] text-[#6B7A73] tracking-[0.24em] uppercase mt-1 font-semibold">
            PROTECT IN STYLE
          </span>
        </div>
      </div>
    );

  return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-[0_1px_10px_rgba(14,58,47,0.06)]">
        {/* ── TIER 1: Deep Forest Pine Top Utility Bar (Reference Match) ── */}
        <div className="bg-[#0E3A2F] text-white text-[11px] font-medium">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-8 sm:h-9 flex items-center justify-center gap-4 sm:gap-8 overflow-hidden">
            {customAnnouncement && !customAnnouncement.includes("Free Delivery All Over") ? (
              <span className="truncate tracking-wide">{customAnnouncement}</span>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Truck className="w-3.5 h-3.5 text-[#D6E2C5] shrink-0" />
                  <span>Nationwide Cash on Delivery</span>
                </span>
                <span className="hidden sm:inline text-white/25">|</span>
                <span className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap">
                  <RotateCcw className="w-3.5 h-3.5 text-[#D6E2C5] shrink-0" />
                  <span>7-Day Easy Model Exchange</span>
                </span>
                <span className="hidden md:inline text-white/25">|</span>
                <span className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D6E2C5] shrink-0" />
                  <span>Doorstep Inspection Ready</span>
                </span>
              </>
            )}
          </div>
        </div>

        {/* ── TIER 2: Main Crisp White Header (Logo + Pill Search + Account/Wishlist/Cart) ── */}
        <div className="bg-white border-b border-[#ECEAE4]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative flex items-center justify-between h-14 sm:h-[70px] gap-4">
              {/* Left: Mobile Hamburger / Desktop Logo */}
              <div className="flex items-center gap-3 z-10 shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 -ml-2 text-[#0E3A2F] hover:bg-[#F3F2EE] rounded-full transition-colors"
                  aria-label="Open Navigation Menu"
                >
                  <Menu className="h-5 w-5 stroke-[2]" />
                </button>

                <Link href="/" className="hidden lg:flex items-center">
                  <BrandLogo />
                </Link>
              </div>

              {/* Mobile Centered Brand Logo */}
              <Link
                href="/"
                className="lg:hidden absolute left-1/2 -translate-x-1/2 flex items-center"
              >
                <BrandLogo compact />
              </Link>

              {/* Center: Wide Pill Search Bar (Desktop) */}
              <form
                onSubmit={handleSearch}
                className="hidden lg:flex flex-1 max-w-xl mx-6 items-center bg-[#F3F2EE] rounded-full p-1 pl-5 border border-[#E7E5DF] focus-within:border-[#0E3A2F]/40 focus-within:bg-white transition-all"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search phone cases, iPhone 16, MagSafe, chargers..."
                  className="flex-1 bg-transparent text-sm text-[#12231E] placeholder-[#7B8B85] focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  className="h-9 px-5 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  aria-label="Search Products"
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>

              {/* Right: Account, Wishlist, Cart (Stacked Label Style on Desktop) */}
              <div className="flex items-center gap-2 sm:gap-5 z-10 shrink-0">
                <Link
                  href={customer ? "/account" : "/login"}
                  className="hidden lg:flex flex-col items-center justify-center gap-0.5 text-[#12231E] hover:text-[#0E3A2F] transition-colors group"
                >
                  <User className="h-5 w-5 stroke-[1.75] group-hover:scale-105 transition-transform" />
                  <span className="text-[11px] font-medium text-[#5A6B65] group-hover:text-[#0E3A2F]">
                    {customer ? "Account" : "Account"}
                  </span>
                </Link>

                <Link
                  href="/wishlist"
                  className="hidden lg:flex flex-col items-center justify-center gap-0.5 text-[#12231E] hover:text-[#0E3A2F] transition-colors group"
                >
                  <Heart className="h-5 w-5 stroke-[1.75] group-hover:scale-105 transition-transform" />
                  <span className="text-[11px] font-medium text-[#5A6B65] group-hover:text-[#0E3A2F]">
                    Wishlist
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="flex items-center gap-2.5 text-[#12231E] hover:text-[#0E3A2F] transition-colors group cursor-pointer"
                  aria-label="Open Shopping Cart"
                >
                  <div className="flex flex-col items-center justify-center gap-0.5">
                    <div className="relative">
                      <ShoppingBag className="h-5 w-5 sm:h-[22px] sm:w-[22px] stroke-[1.75] group-hover:scale-105 transition-transform" />
                      <span className="absolute -top-1.5 -right-2 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-[#0E3A2F] text-white text-[10px] font-bold leading-none shadow-sm">
                        {cartCount}
                      </span>
                    </div>
                    <span className="hidden lg:block text-[11px] font-medium text-[#5A6B65] group-hover:text-[#0E3A2F]">
                      Cart
                    </span>
                  </div>
                  {cartSubtotal > 0 && (
                    <span className="hidden xl:inline-block text-xs font-bold text-[#0E3A2F] bg-[#E6F1ED] px-2.5 py-1 rounded-full">
                      {formatCurrency(cartSubtotal)}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── TIER 3: Desktop Secondary White Navigation Strip ("All Categories" Pill + Links) ── */}
        <div className="hidden lg:block bg-white border-b border-[#E7E5DF]">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-6">
            {/* Deep Forest Pine "All Categories" Pill Button & Dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setCatDropdownOpen((v) => !v)}
                className="h-9 px-5 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer shadow-sm"
              >
                <Menu className="h-3.5 w-3.5" />
                <span>All Categories</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${catDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>

              {catDropdownOpen && (
                <div className="absolute left-0 top-full mt-2 w-64 bg-white rounded-2xl border border-[#E7E5DF] shadow-[0_12px_32px_rgba(14,58,47,0.12)] py-2 z-50">
                  <Link
                    href="/products"
                    onClick={() => setCatDropdownOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 text-xs font-semibold text-[#0E3A2F] hover:bg-[#F8F7F4] transition-colors"
                  >
                    <span>All Mobile Accessories</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                  <div className="border-t border-[#F0EEE8] my-1" />
                  {parentCategories.length > 0
                    ? parentCategories.map((cat: any) => (
                        <div key={cat.id} className="group/cat relative">
                          <Link
                            href={`/products?category_id=${cat.id}`}
                            onClick={() => setCatDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2.5 text-xs font-medium text-[#12231E] hover:bg-[#E6F1ED]/60 hover:text-[#0E3A2F] transition-colors"
                          >
                            <span>{cat.name}</span>
                            {cat.children && cat.children.length > 0 && (
                              <ChevronRight className="h-3.5 w-3.5 text-[#5A6B65]" />
                            )}
                          </Link>
                          {cat.children && cat.children.length > 0 && (
                            <div className="hidden group-hover/cat:block absolute left-full top-0 ml-1 w-56 bg-white rounded-2xl border border-[#E7E5DF] shadow-xl py-2 z-50">
                              {cat.children.map((child: any) => (
                                <Link
                                  key={child.id}
                                  href={`/products?category_id=${child.id}`}
                                  onClick={() => setCatDropdownOpen(false)}
                                  className="block px-4 py-2 text-xs font-medium text-[#12231E] hover:bg-[#E6F1ED]/60 hover:text-[#0E3A2F] transition-colors"
                                >
                                  {child.name}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    : DEFAULT_SHORTCUT_CATEGORIES.map((c) => (
                        <Link
                          key={c.name}
                          href={c.href}
                          onClick={() => setCatDropdownOpen(false)}
                          className="flex items-center justify-between px-4 py-2.5 text-xs font-medium text-[#12231E] hover:bg-[#E6F1ED]/60 hover:text-[#0E3A2F] transition-colors"
                        >
                          <span>{c.name}</span>
                          <ChevronRight className="h-3.5 w-3.5 text-[#5A6B65]" />
                        </Link>
                      ))}
                </div>
              )}
            </div>

            {/* Clean Horizontal Navigation Links (Query-Aware Active Pill Highlight) */}
            <Suspense
              fallback={
                <nav className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none]">
                  {navLinks.map((link) => (
                    <Link
                      key={`${link.label}-${link.href}`}
                      href={link.href}
                      className="relative px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap text-[#3B4E47] hover:text-[#0E3A2F] hover:bg-[#F3F2EE] transition-all"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              }
            >
              <DesktopNavLinks navLinks={navLinks} pathname={pathname} />
            </Suspense>
          </div>
        </div>
      </header>

      {/* ── MOBILE FULL-HEIGHT LEFT SLIDE-OVER SIDEBAR DRAWER ── */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[80] flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#0E3A2F]/45 backdrop-blur-[2px] transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Sidebar Panel */}
          <aside className="relative w-[84%] max-w-[320px] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-250">
            {/* Deep Forest Pine Sidebar Header */}
            <div className="bg-[#0E3A2F] text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex flex-col leading-none">
                <span className="font-serif font-bold text-base tracking-wide">STYLISH CASE BD</span>
                <span className="text-[10px] text-[#D6E2C5] tracking-[0.2em] uppercase mt-1">
                  Mobile Accessories
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close Menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Search Inside Sidebar */}
            <div className="p-4 bg-[#F8F7F4] border-b border-[#E7E5DF]">
              <form onSubmit={handleSearch} className="relative flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your phone model..."
                  className="w-full bg-white text-sm text-[#12231E] placeholder-[#7B8B85] rounded-full pl-4 pr-11 py-2.5 border border-[#E7E5DF] focus:outline-none focus:border-[#0E3A2F]"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 w-8 h-8 rounded-full bg-[#0E3A2F] text-white flex items-center justify-center"
                  aria-label="Search"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>

            {/* Scrollable Links & Expandable Categories */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {/* Quick Navigation */}
              <div className="space-y-1">
                <p className="px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5A6B65] mb-1.5">
                  Menu
                </p>
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#12231E] hover:bg-[#E6F1ED]/60 hover:text-[#0E3A2F] transition-colors"
                >
                  <Home className="h-4 w-4 text-[#0E3A2F]" />
                  <span>Home</span>
                </Link>
                <Link
                  href="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#12231E] hover:bg-[#E6F1ED]/60 hover:text-[#0E3A2F] transition-colors"
                >
                  <Store className="h-4 w-4 text-[#0E3A2F]" />
                  <span>Shop All Accessories</span>
                </Link>
                <Link
                  href={customer ? "/account" : "/login"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#12231E] hover:bg-[#E6F1ED]/60 hover:text-[#0E3A2F] transition-colors"
                >
                  <User className="h-4 w-4 text-[#0E3A2F]" />
                  <span>{customer ? "My Account & Orders" : "Sign In / Track Order"}</span>
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#12231E] hover:bg-[#E6F1ED]/60 hover:text-[#0E3A2F] transition-colors"
                >
                  <Heart className="h-4 w-4 text-[#0E3A2F]" />
                  <span>Wishlist</span>
                </Link>
              </div>

              {/* Categories Accordion */}
              <div className="space-y-1">
                <p className="px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#5A6B65] mb-1.5">
                  Categories
                </p>
                {parentCategories.length > 0
                  ? parentCategories.map((cat: any) => {
                      const hasChildren = cat.children && cat.children.length > 0;
                      const isExpanded = expandedMobileCatId === cat.id;
                      return (
                        <div key={cat.id} className="rounded-xl overflow-hidden">
                          <div className="flex items-center justify-between px-3 py-2.5 hover:bg-[#F8F7F4] rounded-xl">
                            <Link
                              href={`/products?category_id=${cat.id}`}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex-1 text-sm font-medium text-[#12231E] hover:text-[#0E3A2F]"
                            >
                              {cat.name}
                            </Link>
                            {hasChildren && (
                              <button
                                type="button"
                                onClick={() => setExpandedMobileCatId(isExpanded ? null : cat.id)}
                                className="p-1 text-[#5A6B65] hover:text-[#0E3A2F]"
                                aria-label="Toggle Subcategories"
                              >
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                                />
                              </button>
                            )}
                          </div>
                          {hasChildren && isExpanded && (
                            <div className="pl-6 pr-3 pb-2 space-y-1 bg-[#F8F7F4]/60">
                              {cat.children.map((child: any) => (
                                <Link
                                  key={child.id}
                                  href={`/products?category_id=${child.id}`}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="block py-1.5 text-xs font-medium text-[#5A6B65] hover:text-[#0E3A2F]"
                                >
                                  {child.name}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  : DEFAULT_SHORTCUT_CATEGORIES.map((c) => (
                      <Link
                        key={c.name}
                        href={c.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-[#12231E] hover:bg-[#F8F7F4] hover:text-[#0E3A2F]"
                      >
                        <span>{c.name}</span>
                        <ChevronRight className="h-4 w-4 text-[#5A6B65]" />
                      </Link>
                    ))}
              </div>

              {/* Help Links */}
              <div className="space-y-1 border-t border-[#E7E5DF] pt-4">
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#5A6B65] hover:text-[#0E3A2F]"
                >
                  <Info className="h-4 w-4" />
                  <span>About Us</span>
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-[#5A6B65] hover:text-[#0E3A2F]"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>Customer Care</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
