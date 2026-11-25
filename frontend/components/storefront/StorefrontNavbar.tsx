"use client";

import Link from "next/link";
import { useCart } from "@/lib/context/CartContext";
import { useAuth } from "@/lib/hooks/useAuth";
import { useStorefrontCategories, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { ShoppingBag, Search, User, Heart, Menu, X, Shield, PhoneCall, Smartphone } from "lucide-react";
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

  const siteName = config?.general?.store_name || config?.general?.site_name || "Stylish Case";
  const rawLogo = config?.general?.site_logo;
  const siteLogo = rawLogo ? getImageUrl(rawLogo) : null;
  const announcementText = config?.general?.announcement_bar_text || "Free Delivery All Over Bangladesh · Cash on Delivery · 24/7 Support";

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "All Cases", href: "/products" },
    { label: "iPhone", href: "/products?category=iphone-case" },
    { label: "Samsung", href: "/products?category=samsung-case" },
    { label: "Charger", href: "/products?category=charger" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <>
      {/* ── Top Announcement Bar (Reference Standard) ── */}
      <div className="bg-[#050315] text-[#e5b85d] text-[10px] sm:text-xs font-semibold tracking-wider text-center py-2 px-4 border-b border-white/10 flex items-center justify-center gap-3">
        <span>🚚 {announcementText}</span>
      </div>

      {/* ── Main Navigation Header (Black Luxury Bar) ── */}
      <header className="sticky top-0 z-50 bg-[#000000] text-white border-b border-neutral-800 shadow-md">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16 gap-3">

            {/* Left: Hamburger Menu (Mobile) + Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-white hover:text-[#f97316] transition-colors md:hidden p-1"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>

              <Link href="/" className="flex items-center gap-2">
                {siteLogo ? (
                  <img
                    src={siteLogo}
                    alt={siteName}
                    className="h-8 sm:h-10 w-auto object-contain"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    {/* SC Monogram Badge */}
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-gradient-to-br from-[#d4af37] to-[#8c7322] flex items-center justify-center font-extrabold text-black text-sm tracking-tight shadow-sm">
                      SC
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="font-extrabold text-base sm:text-lg tracking-tight uppercase text-white font-serif leading-none">
                        Stylish <span className="text-[#f97316]">Case</span>
                      </span>
                      <span className="text-[8px] sm:text-[9px] text-neutral-400 tracking-widest uppercase">
                        Your Style, Our Case
                      </span>
                    </div>
                  </div>
                )}
              </Link>
            </div>

            {/* Center: Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-6">
              {navLinks.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className="text-xs font-semibold tracking-wider text-neutral-200 hover:text-[#f97316] transition-colors uppercase"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            {/* Center-Right: Search Input (Desktop & Tablet) */}
            <form onSubmit={handleSearch} className="hidden sm:flex flex-1 max-w-xs mx-4 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your phone model..."
                className="w-full bg-neutral-900 text-white placeholder-neutral-400 text-xs rounded-full pl-9 pr-4 py-2 border border-neutral-700 focus:outline-none focus:border-[#f97316] transition-all"
              />
              <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            {/* Right: Quick Action Icons */}
            <div className="flex items-center gap-3 sm:gap-5">
              <Link href="/products" className="sm:hidden text-neutral-200 hover:text-[#f97316] transition-colors p-1">
                <Search className="h-5 w-5" />
              </Link>

              <Link href={user ? "/account" : "/login"} className="hidden sm:block text-neutral-200 hover:text-[#f97316] transition-colors p-1">
                <User className="h-5 w-5" />
              </Link>

              <Link href="/wishlist" className="hidden sm:block text-neutral-200 hover:text-[#f97316] transition-colors p-1">
                <Heart className="h-5 w-5" />
              </Link>

              {/* Shopping Bag Button with Vibrant Orange Badge */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="text-neutral-200 hover:text-[#f97316] transition-colors relative p-1"
                aria-label="Open Shopping Bag"
              >
                <ShoppingBag className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-[#e8590c] text-white text-[10px] font-bold shadow-sm">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>

          </div>
        </div>

        {/* ── Mobile Drawer Menu ── */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-neutral-950 border-t border-neutral-800 px-4 py-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="relative mb-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your phone model..."
                className="w-full bg-neutral-900 text-white placeholder-neutral-400 text-xs rounded-full pl-9 pr-4 py-2 border border-neutral-700 focus:outline-none focus:border-[#f97316]"
              />
              <Search className="h-4 w-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            </form>

            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 text-xs font-bold text-neutral-200 hover:bg-neutral-900 rounded-lg uppercase tracking-wider"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
