"use client";

import Link from "next/link";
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
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { formatCurrency, getImageUrl } from "@/lib/utils";
import { useRouter } from "next/navigation";

const DEFAULT_SHORTCUT_CATEGORIES = [
  { name: "iPhone Case", href: "/products?search=iPhone" },
  { name: "Lens Protector", href: "/products?search=Lens" },
  { name: "Samsung Case", href: "/products?search=Samsung" },
  { name: "Charger", href: "/products?search=Charger" },
  { name: "Glass Protector", href: "/products?search=Glass" },
  { name: "Accessories", href: "/products" },
];

export default function StorefrontNavbar() {
  const router = useRouter();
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

  // Lock page scroll while mobile left sidebar is open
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

  const siteName = config?.general?.store_name || config?.general?.site_name || "Stylish Case BD";
  const rawLogo = config?.general?.site_logo;
  const siteLogo = rawLogo ? getImageUrl(rawLogo) : null;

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
    { label: "Shop All", href: "/products" },
    ...(parentCategories.length > 0
      ? parentCategories.slice(0, 6).map((c: any) => ({
          label: c.name,
          href: `/products?category_id=${c.id}`,
        }))
      : DEFAULT_SHORTCUT_CATEGORIES.map((c) => ({
          label: c.name,
          href: c.href,
        }))),
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 bg-[#000000] text-white shadow-sm">
        {/* ── Main Solid Black Bar (Exact Mobile Reference + bdapplee.com Desktop Layout) ── */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative flex items-center justify-between h-14 sm:h-16 lg:h-[72px] gap-4">

            {/* Left: Hamburger Menu (Mobile -> Opens Left Sidebar) / Brand Wordmark (Desktop) */}
            <div className="flex items-center gap-3 z-10 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="text-white hover:text-[#e66437] transition-colors lg:hidden p-1.5 -ml-1.5 cursor-pointer"
                aria-label="Open Navigation Sidebar"
                aria-expanded={mobileMenuOpen}
              >
                <Menu className="h-6 w-6 stroke-[2]" />
              </button>

              {/* Desktop Logo */}
              <Link href="/" className="hidden lg:flex items-center gap-2.5">
                {siteLogo ? (
                  <img
                    src={siteLogo}
                    alt={siteName}
                    className="h-10 w-auto object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex flex-col leading-none">
                    <span className="font-extrabold text-[22px] tracking-[0.06em] uppercase text-white flex items-center gap-1.5">
                      <span>STYLISH CASE</span>
                      <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[#e66437] text-white text-[11px] font-black tracking-wider">
                        BD
                      </span>
                    </span>
                    <span className="text-[10px] text-[#3a9d5d] tracking-[0.22em] mt-1 font-medium">
                      Wholesale and retail
                    </span>
                  </div>
                )}
              </Link>
            </div>

            {/* Mobile/Tablet Centered Brand Logo (Exact Reference Symmetry) */}
            <Link
              href="/"
              className="lg:hidden absolute left-1/2 -translate-x-1/2 flex flex-col items-center justify-center text-center leading-none"
            >
              {siteLogo ? (
                <img
                  src={siteLogo}
                  alt={siteName}
                  className="h-8 sm:h-9 w-auto object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <>
                  <span className="font-extrabold text-[18px] sm:text-xl tracking-[0.06em] uppercase text-white flex items-center gap-1 whitespace-nowrap">
                    <span>STYLISH CASE</span>
                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[#e66437] text-white text-[10px] font-black leading-none">
                      BD
                    </span>
                  </span>
                  <span className="text-[9px] text-[#3a9d5d] tracking-[0.22em] mt-0.5 font-medium">
                    Wholesale and retail
                  </span>
                </>
              )}
            </Link>

            {/* Desktop Centered Search Bar (bdapplee.com Style with Burnt-Orange Button) */}
            <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-xl mx-6">
              <div className="flex w-full rounded-md overflow-hidden border border-neutral-700 focus-within:border-[#e66437] bg-white transition-colors">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for phone cases, models, chargers..."
                  className="flex-1 bg-white text-neutral-900 placeholder-neutral-500 text-sm px-4 py-2.5 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search Products"
                  className="px-5 bg-[#e66437] hover:bg-[#cf5428] text-white font-semibold text-sm flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Search className="h-4 w-4" />
                  <span>Search</span>
                </button>
              </div>
            </form>

            {/* Right: Desktop Account/Wishlist + Shopping Bag with Burnt-Orange Badge */}
            <div className="flex items-center gap-3 sm:gap-5 z-10 shrink-0">
              <Link
                href={customer ? "/account" : "/login"}
                className="hidden lg:flex items-center gap-2 text-neutral-200 hover:text-[#e66437] transition-colors"
                aria-label="Account"
              >
                <User className="h-5 w-5" />
                <div className="hidden xl:flex flex-col leading-tight text-left">
                  <span className="text-[10px] text-neutral-400">Account</span>
                  <span className="text-xs font-semibold text-white">
                    {customer ? customer.name?.split(" ")[0] || "Profile" : "Login / Join"}
                  </span>
                </div>
              </Link>

              <Link
                href="/wishlist"
                className="hidden lg:flex items-center gap-1.5 text-neutral-200 hover:text-[#e66437] transition-colors p-1"
                aria-label="Wishlist"
              >
                <Heart className="h-5 w-5" />
              </Link>

              {/* Shopping Bag Button with Burnt-Orange Counter Badge & Desktop Subtotal */}
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="text-white hover:text-[#e66437] transition-colors relative flex items-center gap-2.5 p-1 cursor-pointer"
                aria-label="Open Shopping Bag"
              >
                <span className="relative inline-flex">
                  <ShoppingBag className="h-6 w-6 stroke-[1.75]" />
                  <span className="absolute -bottom-1 -right-1.5 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-[#e66437] text-white text-[10px] font-bold leading-none shadow-sm">
                    {cartCount}
                  </span>
                </span>
                <span className="hidden lg:flex flex-col leading-tight text-left">
                  <span className="text-[10px] text-neutral-400">My Cart</span>
                  <span className="text-xs font-bold text-white font-mono">
                    {formatCurrency(cartSubtotal)}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Desktop Secondary Bar: "All Categories" Dropdown + Quick Category Links ── */}
        <div className="hidden lg:block bg-[#141414] border-t border-neutral-800/90 border-b border-neutral-800">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center h-11 gap-6">
            {/* All Categories Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setCatDropdownOpen((v) => !v)}
                className="flex items-center justify-between gap-3 px-4 h-11 bg-[#e66437] hover:bg-[#cf5428] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer min-w-[210px]"
              >
                <span className="flex items-center gap-2">
                  <Menu className="h-4 w-4" />
                  <span>All Categories</span>
                </span>
                <ChevronDown className={`h-4 w-4 transition-transform ${catDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {catDropdownOpen && (
                <div className="absolute left-0 top-full w-64 bg-white text-neutral-900 rounded-b-lg shadow-2xl border border-neutral-200 py-1.5 z-50">
                  {parentCategories.length > 0 ? (
                    parentCategories.map((cat: any) => {
                      const children = Array.isArray(cat.children) ? cat.children : [];
                      return (
                        <div key={cat.id} className="group/cat relative">
                          <Link
                            href={`/products?category_id=${cat.id}`}
                            onClick={() => setCatDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2.5 text-sm font-serif text-neutral-800 hover:bg-orange-50 hover:text-[#d4602c] transition-colors"
                          >
                            <span>{cat.name}</span>
                            {children.length > 0 && <ChevronRight className="h-3.5 w-3.5 text-neutral-400" />}
                          </Link>
                          {children.length > 0 && (
                            <div className="hidden group-hover/cat:block absolute left-full top-0 w-56 bg-white border border-neutral-200 rounded-r-lg shadow-xl py-1.5">
                              {children.map((sub: any) => (
                                <Link
                                  key={sub.id}
                                  href={`/products?category_id=${sub.id}`}
                                  onClick={() => setCatDropdownOpen(false)}
                                  className="block px-4 py-2 text-xs font-medium text-neutral-700 hover:bg-orange-50 hover:text-[#d4602c] transition-colors"
                                >
                                  {sub.name}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    DEFAULT_SHORTCUT_CATEGORIES.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setCatDropdownOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 text-sm font-serif text-neutral-800 hover:bg-orange-50 hover:text-[#d4602c] transition-colors"
                      >
                        <span>{item.name}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-neutral-300" />
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Horizontal Category Links */}
            <nav className="flex items-center gap-6 overflow-x-auto no-scrollbar">
              {navLinks.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="text-xs font-semibold tracking-wide text-neutral-200 hover:text-[#e66437] transition-colors whitespace-nowrap"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* ── Mobile / Tablet Left Slide-Over Sidebar Drawer (bdapplee.com White Drawer + Black Header) ── */}
      <div
        className={`fixed inset-0 z-[70] lg:hidden transition-opacity duration-300 ${
          mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        {/* Dimmed Backdrop */}
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Left Sidebar Panel */}
        <aside
          className={`fixed inset-y-0 left-0 w-[82vw] max-w-[320px] bg-white text-neutral-900 shadow-2xl flex flex-col transform transition-transform duration-300 ease-out ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Solid Black Brand Header */}
          <div className="flex items-center justify-between px-4 h-14 bg-[#000000] text-white shrink-0 border-b border-neutral-800">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex flex-col leading-none"
            >
              <span className="font-extrabold text-[16px] tracking-[0.06em] uppercase text-white flex items-center gap-1">
                <span>STYLISH CASE</span>
                <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[#e66437] text-white text-[9px] font-black leading-none">
                  BD
                </span>
              </span>
              <span className="text-[8.5px] text-[#3a9d5d] tracking-[0.2em] mt-0.5 font-medium">
                Wholesale and retail
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="p-1.5 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              aria-label="Close Sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Phone Model Search Bar */}
          <div className="p-3.5 border-b border-neutral-200 bg-neutral-50 shrink-0">
            <form onSubmit={handleSearch} className="flex rounded-md overflow-hidden border border-neutral-300 bg-white focus-within:border-[#e66437]">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search phone model or case..."
                className="flex-1 bg-white text-neutral-900 placeholder-neutral-400 text-xs px-3 py-2.5 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="px-3.5 bg-[#e66437] hover:bg-[#cf5428] text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Scrollable Sidebar Body */}
          <div className="flex-1 overflow-y-auto divide-y divide-neutral-100">
            {/* Categories Accordion Section */}
            <div className="py-2">
              <div className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-[#d4602c]">
                Categories
              </div>
              {parentCategories.length > 0 ? (
                parentCategories.map((cat: any) => {
                  const children = Array.isArray(cat.children) ? cat.children : [];
                  const isExpanded = expandedMobileCatId === cat.id;
                  return (
                    <div key={cat.id} className="border-b border-neutral-100 last:border-b-0">
                      <div className="flex items-center justify-between">
                        <Link
                          href={`/products?category_id=${cat.id}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex-1 px-4 py-3 text-[13.5px] font-serif text-neutral-900 hover:text-[#d4602c] transition-colors"
                        >
                          {cat.name}
                        </Link>
                        {children.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => setExpandedMobileCatId(isExpanded ? null : cat.id)}
                            className="px-3.5 py-3 text-neutral-500 hover:text-[#d4602c] cursor-pointer"
                            aria-label={`Expand ${cat.name}`}
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180 text-[#d4602c]" : ""}`} />
                          </button>
                        ) : (
                          <Link
                            href={`/products?category_id=${cat.id}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className="px-3.5 py-3 text-neutral-300"
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Link>
                        )}
                      </div>
                      {children.length > 0 && isExpanded && (
                        <div className="bg-neutral-50 pl-6 pr-4 py-1.5 space-y-1 border-t border-neutral-100">
                          {children.map((sub: any) => (
                            <Link
                              key={sub.id}
                              href={`/products?category_id=${sub.id}`}
                              onClick={() => setMobileMenuOpen(false)}
                              className="block py-2 text-xs font-medium text-neutral-700 hover:text-[#d4602c] transition-colors"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                DEFAULT_SHORTCUT_CATEGORIES.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-3 text-[13.5px] font-serif text-neutral-900 hover:bg-orange-50 hover:text-[#d4602c] transition-colors border-b border-neutral-100 last:border-b-0"
                  >
                    <span>{item.name}</span>
                    <ChevronRight className="h-4 w-4 text-neutral-300" />
                  </Link>
                ))
              )}
            </div>

            {/* Quick Storefront Navigation Links */}
            <div className="py-2">
              <div className="px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                Menu
              </div>
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 hover:text-[#d4602c]"
              >
                <Home className="h-4 w-4 text-neutral-500" /> Home
              </Link>
              <Link
                href="/products"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 hover:text-[#d4602c]"
              >
                <Store className="h-4 w-4 text-neutral-500" /> Shop All Accessories
              </Link>
              <Link
                href={customer ? "/account" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 hover:text-[#d4602c]"
              >
                <User className="h-4 w-4 text-neutral-500" /> {customer ? "My Account & Orders" : "Login / Register"}
              </Link>
              <Link
                href="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 hover:text-[#d4602c]"
              >
                <Heart className="h-4 w-4 text-neutral-500" /> Wishlist
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 hover:text-[#d4602c]"
              >
                <Info className="h-4 w-4 text-neutral-500" /> About Us
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 hover:text-[#d4602c]"
              >
                <PhoneCall className="h-4 w-4 text-neutral-500" /> Contact Support
              </Link>
            </div>
          </div>

          {/* Sidebar Bottom Bar */}
          <div className="p-3.5 border-t border-neutral-200 bg-neutral-50 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsCartOpen(true);
              }}
              className="w-full py-2.5 px-4 rounded-md bg-[#1f5c35] hover:bg-[#174728] text-white text-xs font-serif font-semibold flex items-center justify-between cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" /> View Shopping Bag ({cartCount})
              </span>
              <span className="font-mono font-bold">{formatCurrency(cartSubtotal)}</span>
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
