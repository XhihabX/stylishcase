"use client";

import { useStorefrontProducts, useStorefrontCategories } from "@/lib/hooks/useStorefront";
import { useCoupons } from "@/lib/hooks/useCoupons";
import { ShoppingCart, Globe, Tag, Layers, ArrowUpRight, CheckCircle2, PackageCheck, Package, ClipboardList, CreditCard } from "lucide-react";
import Link from "next/link";

export default function EcommerceControlCenterPage() {
  const { data: productsData } = useStorefrontProducts();
  const { data: categories } = useStorefrontCategories();
  const { data: coupons } = useCoupons();

  const totalProducts = productsData?.data?.length || 0;
  const totalCategories = categories?.length || 0;
  const totalCoupons = coupons?.filter((c: any) => c.is_active)?.length || 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-primary" /> E-commerce Control Center
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Manage public storefront catalog, branding, orders, and active promotions</p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-all shadow-md"
        >
          <Globe className="h-4 w-4" /> View Live Storefront <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      {/* Stats Summary (Single Row) */}
      <div className="flex flex-nowrap overflow-x-auto gap-4 scrollbar-none pb-1">
        <div className="bg-card border border-border/80 p-5 rounded-2xl shadow-sm min-w-[220px] flex-1 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Catalog Products</span>
            <PackageCheck className="h-5 w-5 text-indigo-400" />
          </div>
          <h2 className="text-2xl font-black text-foreground font-mono">{totalProducts}</h2>
          <p className="text-[11px] text-muted-foreground mt-1 font-medium">Live active items in shop</p>
        </div>

        <div className="bg-card border border-border/80 p-5 rounded-2xl shadow-sm min-w-[220px] flex-1 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Active Categories</span>
            <Layers className="h-5 w-5 text-emerald-400" />
          </div>
          <h2 className="text-2xl font-black text-foreground font-mono">{totalCategories}</h2>
          <p className="text-[11px] text-muted-foreground mt-1 font-medium">Navigation menu collections</p>
        </div>

        <div className="bg-card border border-border/80 p-5 rounded-2xl shadow-sm min-w-[220px] flex-1 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Active Coupons</span>
            <Tag className="h-5 w-5 text-rose-400" />
          </div>
          <h2 className="text-2xl font-black text-foreground font-mono">{totalCoupons}</h2>
          <p className="text-[11px] text-muted-foreground mt-1 font-medium">Promo codes running</p>
        </div>
      </div>

      {/* Quick Action Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        <Link href="/adminportal/superadmin/products" className="group">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-6 hover:border-primary/40 transition-all">
            <Package className="h-8 w-8 text-violet-400 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary transition-colors flex items-center gap-1.5">
              Products Catalog <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Create and manage products, upload high-res images, set prices, colors, sizes, and SKUs.
            </p>
          </div>
        </Link>

        <Link href="/adminportal/superadmin/orders" className="group">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-6 hover:border-primary/40 transition-all">
            <ClipboardList className="h-8 w-8 text-blue-400 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary transition-colors flex items-center gap-1.5">
              Orders & Fulfillment <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Track customer orders, update order status (*Processing, Shipped, Delivered*), and process payments.
            </p>
          </div>
        </Link>

        <Link href="/adminportal/superadmin/orders" className="group">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-6 hover:border-primary/40 transition-all">
            <CreditCard className="h-8 w-8 text-amber-400 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary transition-colors flex items-center gap-1.5">
              Order Dispatch <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Commercial orders fulfillment hub, courier booking, and automated invoice sticker generation.
            </p>
          </div>
        </Link>

        <Link href="/adminportal/superadmin/products/categories" className="group">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-6 hover:border-primary/40 transition-all">
            <Layers className="h-8 w-8 text-indigo-400 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary transition-colors flex items-center gap-1.5">
              Categories & Menu <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Create product categories, parent-sub category structures, and storefront header navigation pills.
            </p>
          </div>
        </Link>

        <Link href="/adminportal/superadmin/marketing/coupons" className="group">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-6 hover:border-primary/40 transition-all">
            <Tag className="h-8 w-8 text-rose-400 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary transition-colors flex items-center gap-1.5">
              Coupons & Discounts <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Set up promotional discount codes, percentage vouchers, and minimum spend rules for checkout.
            </p>
          </div>
        </Link>

        <Link href="/adminportal/superadmin/settings" className="group">
          <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-6 hover:border-primary/40 transition-all">
            <Globe className="h-8 w-8 text-emerald-400 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-bold text-white mb-1 group-hover:text-primary transition-colors flex items-center gap-1.5">
              Store & SEO Settings <ArrowUpRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Configure store name, default currency, SEO meta descriptions, and analytics tracking pixels.
            </p>
          </div>
        </Link>

      </div>

      {/* Store Status Card */}
      <div className="bg-black/60 backdrop-blur-3xl border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Online Storefront is Live</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Static export is synchronized and accepting customer orders 24/7.</p>
          </div>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 rounded-xl bg-white/10 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/20 transition-all shrink-0"
        >
          Open Shop Window
        </a>
      </div>

    </div>
  );
}
