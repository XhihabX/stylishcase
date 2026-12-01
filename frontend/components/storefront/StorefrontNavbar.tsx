"use client";

import Link from "next/link";
import { useCart } from "@/lib/context/CartContext";
import { useAuth } from "@/lib/hooks/useAuth";
import { useStorefrontCategories, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { ShoppingBag, Search, User, Heart, Menu, X } from "lucide-react";
import { useState } from "react";
import { getImageUrl } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function StorefrontNavbar() {
  const router = useRouter();
  const { items, setIsCartOpen } = useCart();
  const { user } = useAuth();
  const { data: categories } = useStorefrontCategories();
  const { data: config } = useStorefrontConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const siteName = config?.general?.store_name || config?.general?.site_name || "Stylish Case BD";
  const rawLogo = config?.general?.site_logo;
  const siteLogo = rawLogo ? getImageUrl(rawLogo) : null;

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const topCategories = Array.isArray(categories)
    ? categories.filter((c: any) => !c.parent_id).slice(0, 5)
    : [];

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Shop All", href: "/products" },
    ...topCategories.map((c: any) => ({
      label: c.name,
      href: `/products?category_id=${c.id}`,
    })),
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#000000] text-white border-b border-neutral-900 shadow-sm">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-14 sm:h-16 gap-3">

          {/* Left: Hamburger Menu (Mobile) / Logo (Desktop) */}
          <div className="flex items-center gap-3 z-10">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white hover:text-[#e66437] transition-colors lg:hidden p-1.5 -ml-1.5"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6 stroke-[2]" />}
            </button>

            {/* Desktop Logo */}
            <Link href="/" className="hidden lg:flex items-center gap-2.5">
              {siteLogo ? (
                <img
                  src={siteLogo}
                  alt={siteName}
                  className="h-9 w-auto object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <div className="flex flex-col leading-none">
                  <span className="font-extrabold text-xl tracking-[0.06em] uppercase text-white flex items-center gap-1">
                    <span>STYLISH CASE</span>
                    <span className="inline-block px-1.5 py-0.5 rounded bg-[#e66437] text-white text-[11px] font-black tracking-wider">
                      BD
                    </span>
                  </span>
                  <span className="text-[9px] text-[#3a9d5d] tracking-[0.22em] uppercase mt-0.5 font-semibold">
                    Wholesale and Retail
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

          {/* Center: Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-6">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className="text-xs font-semibold tracking-wider text-neutral-200 hover:text-[#e66437] transition-colors uppercase"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right: Desktop Search + Quick Action Icons + Bag with Burnt-Orange Badge */}
          <div className="flex items-center gap-3 sm:gap-4 z-10">
            <form onSubmit={handleSearch} className="hidden lg:flex w-56 xl:w-64 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your phone model..."
                className="w-full bg-neutral-900 text-white placeholder-neutral-400 text-xs rounded-full pl-9 pr-4 py-2 border border-neutral-800 focus:outline-none focus:border-[#e66437] transition-all"
              />
              <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            <Link
              href={user ? "/account" : "/login"}
              className="hidden lg:block text-neutral-200 hover:text-[#e66437] transition-colors p-1"
              aria-label="Account"
            >
              <User className="h-5 w-5" />
            </Link>

            <Link
              href="/wishlist"
              className="hidden lg:block text-neutral-200 hover:text-[#e66437] transition-colors p-1"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
            </Link>

            {/* Shopping Bag Button with Burnt-Orange Counter Badge (Always Visible, Reference Match) */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="text-white hover:text-[#e66437] transition-colors relative p-1"
              aria-label="Open Shopping Bag"
            >
              <ShoppingBag className="h-6 w-6 stroke-[1.75]" />
              <span className="absolute -bottom-0.5 -right-1 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-[#e66437] text-white text-[10px] font-bold leading-none shadow-sm">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile / Tablet Slide-Down Drawer Menu ── */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0a0a0a] border-t border-neutral-800 px-4 py-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your phone model..."
              className="w-full bg-neutral-900 text-white placeholder-neutral-400 text-xs rounded-full pl-9 pr-4 py-2.5 border border-neutral-800 focus:outline-none focus:border-[#e66437]"
            />
            <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </form>

          <div className="grid grid-cols-2 gap-1.5 pt-1">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 text-xs font-semibold text-neutral-200 hover:bg-neutral-900 hover:text-[#e66437] rounded-lg tracking-wide transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
