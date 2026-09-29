"use client";

import Link from "next/link";
import { useCart } from "@/lib/context/CartContext";
import { useAuth } from "@/lib/hooks/useAuth";
import { useStorefrontCategories, useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { ShoppingBag, Search, User, Heart, Menu, X } from "lucide-react";
import { useState } from "react";
import { getImageUrl } from "@/lib/utils";

export default function StorefrontNavbar() {
  const { items, setIsCartOpen } = useCart();
  const { user } = useAuth();
  const { data: categories } = useStorefrontCategories();
  const { data: config } = useStorefrontConfig();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const siteName = config?.general?.store_name || config?.general?.site_name || config?.data?.general?.site_name || "Mirfashion";
  const rawLogo = config?.general?.site_logo || config?.data?.general?.site_logo;
  const siteLogo = rawLogo ? getImageUrl(rawLogo) : "/logo.png";
  const announcementText = config?.general?.announcement_bar_text || config?.data?.general?.announcement_bar_text || `Free Nationwide Delivery  ·  Premium Men's Panjabi  ·  ${siteName}`;

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  // Extract subcategories only for the storefront navbar links
  const subcategories = categories?.flatMap((c: any) => {
    if (c.children && c.children.length > 0) return c.children;
    return c;
  }).filter((c: any, idx: number, self: any[]) => 
    self.findIndex((x: any) => x.id === c.id) === idx && 
    (c.parent_id || !categories?.some((p: any) => p.id !== c.id && (p.parent_id === c.id || c.children?.some((ch: any) => ch.id === p.id))))
  ) || [];

  const navLinks = subcategories.slice(0, 6).map((c: any) => ({
    label: c.name,
    href: `/products?category=${c.name.toLowerCase().replace(/[\s&]+/g, '-').replace(/-+/g, '-')}`
  }));

  return (
    <>
      {/* Announcement Bar */}
      <div style={{ backgroundColor: "#050315", color: "#DEDCFF" }} className="text-[10px] sm:text-xs font-semibold tracking-widest text-center py-2 px-4 uppercase">
        {announcementText}
      </div>

      {/* Main Navbar */}
      <div style={{ backgroundColor: "#DEDCFF", borderBottom: "1px solid #C7C2F5" }} className="relative z-40">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">

            {/* Left — Logo */}
            <div className="flex-shrink-0 flex items-center h-full">
              <Link href="/" className="flex items-center h-full py-1 gap-2.5">
                <img
                  src={siteLogo}
                  alt={siteName}
                  className="h-9 sm:h-11 w-auto object-contain max-w-[160px]"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = "/logo.png";
                  }}
                />
                <span style={{ color: "#050315" }} className="hidden font-extrabold text-sm sm:text-base md:text-lg tracking-tight uppercase">
                  {siteName}
                </span>
              </Link>
            </div>

            {/* Center — Desktop Nav */}
            <nav className="hidden md:flex flex-wrap justify-center flex-1 mx-4 gap-x-4 gap-y-2 lg:gap-x-8">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  style={{ color: "#050315" }}
                  className="text-[11px] lg:text-xs font-bold tracking-[0.10em] lg:tracking-[0.15em] hover:text-[#57547A] transition-colors uppercase whitespace-nowrap"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            {/* Right — Icons */}
            <div className="flex items-center gap-5 sm:gap-7">
              <Link href="/products" style={{ color: "#050315" }} className="hover:text-[#57547A] transition-colors hidden sm:block">
                <Search className="h-[26px] w-[26px]" strokeWidth={1.2} />
              </Link>

              <Link href={user ? "/account" : "/login"} style={{ color: "#050315" }} className="hover:text-[#57547A] transition-colors hidden sm:block">
                <User className="h-[26px] w-[26px]" strokeWidth={1.2} />
              </Link>

              <Link href="/wishlist" style={{ color: "#050315" }} className="hover:text-[#57547A] transition-colors">
                <Heart className="h-[26px] w-[26px]" strokeWidth={1.2} />
              </Link>

              <button
                onClick={() => setIsCartOpen(true)}
                style={{ color: "#050315" }}
                className="hover:text-[#57547A] transition-colors relative"
              >
                <ShoppingBag className="h-[26px] w-[26px]" strokeWidth={1.2} />
                {cartCount > 0 && (
                  <span
                    style={{ backgroundColor: "#FF6F59", color: "#FFFFFF" }}
                    className="absolute -top-1.5 -right-1.5 flex h-[16px] w-[16px] items-center justify-center rounded-full text-[10px] font-bold"
                  >
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                style={{ color: "#050315" }}
                className="md:hidden hover:text-[#57547A] ml-2"
              >
                {mobileMenuOpen
                  ? <X className="h-7 w-7" strokeWidth={1.2} />
                  : <Menu className="h-7 w-7" strokeWidth={1.2} />
                }
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div style={{ backgroundColor: "#DEDCFF", borderTop: "1px solid #C7C2F5" }} className="md:hidden absolute w-full left-0 px-4 py-4 shadow-lg">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ color: "#050315" }}
                  className="block px-3 py-2 text-sm font-bold tracking-[0.15em] hover:bg-[#C7C2F5]/40 rounded uppercase"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
