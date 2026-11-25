"use client";

import Link from "next/link";
import { 
  PhoneCall, 
  BadgeCheck, 
  Instagram, 
  Facebook, 
  Twitter, 
  Youtube, 
  Home, 
  LayoutGrid, 
  ShoppingBag, 
  MessageCircle, 
  User, 
  CheckCircle2, 
  CreditCard, 
  Heart, 
  Search,
  ExternalLink 
} from "lucide-react";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { useCart } from "@/lib/context/CartContext";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { useState } from "react";

export default function StorefrontFooter() {
  const { data: config } = useStorefrontConfig();
  const { items, setIsCartOpen } = useCart();
  
  const general = config?.general || (config as any)?.data?.general || (config as any) || {};
  const siteName = general.store_name || general.site_name || "Stylish Case";
  const supportPhone = general.support_phone || "+880 1700-000000";
  const supportEmail = general.support_email || "support@stylishcase.shop";
  const facebookUrl = (general.facebook_url && general.facebook_url.trim()) ? general.facebook_url : "https://www.facebook.com/stylishcase";
  const facebookPageName = (general.facebook_page_name && general.facebook_page_name.trim()) ? general.facebook_page_name : siteName;
  const facebookFollowers = (general.facebook_followers_text && general.facebook_followers_text.trim()) ? general.facebook_followers_text : "935K followers • 1 following";
  const whatsappNumber = general.whatsapp_number || supportPhone.replace(/[^0-9]/g, "");
  const instagramUrl = (general.instagram_url && general.instagram_url.trim()) ? general.instagram_url : "#";
  const youtubeUrl = (general.youtube_url && general.youtube_url.trim()) ? general.youtube_url : "#";
  const tiktokUrl = (general.tiktok_url && general.tiktok_url.trim()) ? general.tiktok_url : "#";

  const totalCartCount = items.reduce((acc, item) => acc + item.quantity, 0);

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
  const companyPages = footerPages.filter(p => (p.footer_section || "Company") === "Company");
  const legalPages = footerPages.filter(p => p.footer_section === "Legal");
  const helpPages = footerPages.filter(p => p.footer_section === "Help" || p.footer_section === "Customer Service");
  const otherPages = footerPages.filter(p => !["Company", "Legal", "Help", "Customer Service"].includes(p.footer_section));
  const getPageUrl = (slug: string) => {
    if (["about", "contact", "terms", "privacy"].includes(slug)) {
      return `/${slug}`;
    }
    return `/pages/${slug}`;
  };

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
                <span>FOR ANY HELP, YOU MAY CALL US AT</span>
              </div>

              <div className="space-y-1">
                <a 
                  href={`tel:${supportPhone}`} 
                  className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight hover:text-[#E87A1E] transition-colors block font-mono"
                >
                  {supportPhone}
                </a>
                <p className="text-sm font-semibold text-neutral-300">Customer Service Hotline</p>
                <p className="text-xs text-neutral-400 leading-relaxed max-w-sm">
                  Track your order, inquire about size exchanges, or get doorstep verification assistance.
                </p>
              </div>

              {/* Direct WhatsApp CTA Button */}
              <div className="pt-1">
                <a
                  href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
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
            </div>

            {/* Column 2 (2 Cols): Company Links */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="font-extrabold text-xs sm:text-sm uppercase tracking-wider text-white border-b border-neutral-600/40 pb-2">
                Company
              </h4>
              <ul className="space-y-2.5 text-xs text-neutral-300">
                <li><Link href="/about" className="hover:text-white transition-colors block">About Us</Link></li>
                <li><Link href="/" className="hover:text-white transition-colors block">Stylish Case</Link></li>
                <li><Link href="/products?category=iphone-case" className="hover:text-white transition-colors block">iPhone Cases</Link></li>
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
                Legal & Care
              </h4>
              <ul className="space-y-2.5 text-xs text-neutral-300">
                <li><Link href="/terms" className="hover:text-white transition-colors block">Terms of Service</Link></li>
                <li><Link href="/privacy" className="hover:text-white transition-colors block">Privacy Policy</Link></li>
                <li><Link href="/checkout" className="hover:text-white transition-colors block">Order Tracking</Link></li>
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

              {/* Minimalist White Social Icons Row */}
              <div className="flex items-center gap-4 text-white py-0.5">
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#E87A1E] transition-colors" title="Instagram">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href={tiktokUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#E87A1E] transition-colors" title="TikTok">
                  <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.81 4.47V12.9a8.27 8.27 0 0 0 5.78 2.29V11.7a4.84 4.84 0 0 1-3.77-4.25v-.76h3.77z"/></svg>
                </a>
                <a href={facebookUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#E87A1E] transition-colors" title="Facebook">
                  <Facebook className="h-5 w-5 fill-current" />
                </a>
                <a href="#" className="text-white hover:text-[#E87A1E] transition-colors" title="X (Twitter)">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href={youtubeUrl} target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#E87A1E] transition-colors" title="YouTube">
                  <Youtube className="h-5 w-5" />
                </a>
              </div>

              {/* ── Facebook Section Pill Card (Follow Button Cleanly Right-Aligned & Vertically Centered) ── */}
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#EBEBEB] hover:bg-[#E2E2E2] rounded-2xl p-3 sm:p-3.5 text-slate-900 shadow-sm border border-neutral-300/80 flex items-center justify-between gap-3 max-w-md transition-all duration-200 block group"
              >
                {/* Left side: Avatar + Page Name & Follower Count */}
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
                    <p className="text-xs text-slate-600 truncate mt-0.5 font-medium">
                      {facebookFollowers}
                    </p>
                  </div>
                </div>

                {/* Right side: Vertically centered Follow Action Pill */}
                <div className="ml-auto shrink-0 flex items-center">
                  <span className="px-3.5 py-1.5 rounded-full bg-[#1877F2] group-hover:bg-[#166fe5] text-white text-xs font-black tracking-wider transition-colors shadow-xs">
                    Follow
                  </span>
                </div>
              </a>
            </div>

          </div>

          {/* ── Bottom Bar: Nationwide COD Notice & Copyright ── */}
          <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-300">
            <div className="flex items-center gap-3 text-left">
              <CreditCard className="h-5 w-5 text-neutral-400 shrink-0" />
              <p className="text-xs text-neutral-300">
                Cash on Delivery (COD) available nationwide with doorstep inspection via Steadfast Logistics.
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
            <span>Your order is handled daily with a lot of</span>
            <Heart className="h-4 w-4 text-rose-500 fill-rose-500 inline shrink-0" />
            <span>and delivered nationwide!</span>
          </p>
        </div>
      </div>

      {/* ── FLOATING BLACK CHAT BUBBLE (Exact Screenshot Standard) ── */}
      <a 
        href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-16 right-4 z-40 w-12 h-12 rounded-full bg-black text-white flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-all"
        aria-label="Direct WhatsApp Chat"
      >
        <MessageCircle className="h-6 w-6 text-white" />
      </a>

      {/* ── STICKY MOBILE BOTTOM NAVIGATION BAR (Exact Mockup Standard) ── */}
      <nav 
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-2xl py-1.5 px-2"
      >
        <div className="grid grid-cols-5 items-center text-center">

          {/* 1. HOME */}
          <Link 
            href="/" 
            className="flex flex-col items-center justify-center py-1 text-slate-700 hover:text-[#e8590c] active:scale-95 transition-all"
          >
            <Home className="h-5 w-5" />
            <span className="text-[9px] font-bold mt-0.5 tracking-wider uppercase">HOME</span>
          </Link>

          {/* 2. SHOP */}
          <Link 
            href="/products" 
            className="flex flex-col items-center justify-center py-1 text-slate-700 hover:text-[#e8590c] active:scale-95 transition-all"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="text-[9px] font-bold mt-0.5 tracking-wider uppercase">SHOP</span>
          </Link>

          {/* 3. CATEGORIES */}
          <Link 
            href="/products" 
            className="flex flex-col items-center justify-center py-1 text-slate-700 hover:text-[#e8590c] active:scale-95 transition-all"
          >
            <LayoutGrid className="h-5 w-5" />
            <span className="text-[9px] font-bold mt-0.5 tracking-wider uppercase">CATEGORIES</span>
          </Link>

          {/* 4. SEARCH */}
          <Link 
            href="/products" 
            className="flex flex-col items-center justify-center py-1 text-slate-700 hover:text-[#e8590c] active:scale-95 transition-all"
          >
            <Search className="h-5 w-5" />
            <span className="text-[9px] font-bold mt-0.5 tracking-wider uppercase">SEARCH</span>
          </Link>

          {/* 5. ACCOUNT */}
          <Link 
            href="/account" 
            className="flex flex-col items-center justify-center py-1 text-slate-700 hover:text-[#e8590c] active:scale-95 transition-all"
          >
            <User className="h-5 w-5" />
            <span className="text-[9px] font-bold mt-0.5 tracking-wider uppercase">ACCOUNT</span>
          </Link>

        </div>
      </nav>
    </>
  );
}
