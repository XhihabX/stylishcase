"use client";

import Link from "next/link";
import { useProducts, useProductCategories } from "@/lib/hooks/useProducts";
import { useCoupons } from "@/lib/hooks/useCoupons";
import { useAllSettings } from "@/lib/hooks/useSettings";
import {
  Store,
  Globe,
  ArrowUpRight,
  Package,
  PackageCheck,
  Layers,
  Tag,
  ClipboardList,
  Truck,
  LayoutTemplate,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Zap,
  Target,
  BarChart3,
  Loader2,
} from "lucide-react";

// Settings values may arrive as plain strings or as { value } objects.
const readSetting = (raw: any): string => {
  if (raw === null || raw === undefined) return "";
  if (typeof raw === "object" && "value" in raw) return String(raw.value ?? "").trim();
  return String(raw).trim();
};

const countHeroSlides = (raw: any): number => {
  const v = typeof raw === "object" && raw !== null && !Array.isArray(raw) && "value" in raw ? raw.value : raw;
  if (Array.isArray(v)) return v.length;
  if (typeof v === "string" && v.trim()) {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  }
  return 0;
};

export default function OnlineStoreOverviewPage() {
  const { data: allProducts, isLoading: productsLoading } = useProducts({ per_page: 1 });
  const { data: activeProducts } = useProducts({ status: "active", per_page: 1 });
  const { data: categories } = useProductCategories();
  const { data: coupons } = useCoupons();
  const { data: settings, isLoading: settingsLoading, isError: settingsError } = useAllSettings();

  const totalProducts = (allProducts as any)?.meta?.total ?? (allProducts as any)?.data?.length ?? 0;
  const activeCount = (activeProducts as any)?.meta?.total ?? (activeProducts as any)?.data?.length ?? 0;
  const totalCategories = Array.isArray(categories) ? categories.length : 0;
  const activeCoupons = Array.isArray(coupons) ? coupons.filter((c: any) => c.is_active).length : 0;

  const s: any = settings || {};
  const general = s.general || {};
  const marketing = s.marketing || {};
  const integrations = s.integrations || {};
  const homepage = s.homepage || {};

  const pixelId = readSetting(marketing.facebook_pixel_id) || readSetting(integrations.facebook_pixel_id);
  const capiToken = readSetting(marketing.facebook_capi_token) || readSetting(integrations.facebook_capi_token);
  const ga4Id = readSetting(marketing.ga4_measurement_id);

  const readiness = [
    {
      label: "Store logo uploaded",
      done: Boolean(readSetting(general.site_logo)),
      href: "/adminportal/superadmin/settings/?tab=general",
    },
    {
      label: "Support phone or WhatsApp number",
      done: Boolean(readSetting(general.support_phone) || readSetting(general.whatsapp_number)),
      href: "/adminportal/superadmin/settings/?tab=general",
    },
    {
      label: "Shipping fees configured",
      done: Boolean(readSetting(general.inside_dhaka_fee) && readSetting(general.outside_dhaka_fee)),
      href: "/adminportal/superadmin/settings/?tab=general",
    },
    {
      label: "Homepage hero banner added",
      done: countHeroSlides(homepage.hero_slides) > 0,
      href: "/adminportal/superadmin/settings/?tab=homepage",
    },
    {
      label: "At least one active product",
      done: activeCount > 0,
      href: "/adminportal/superadmin/products/new/",
    },
    {
      label: "Facebook Pixel connected",
      done: Boolean(pixelId),
      href: "/adminportal/superadmin/settings/?tab=marketing",
    },
    {
      label: "Google Analytics 4 connected",
      done: Boolean(ga4Id),
      href: "/adminportal/superadmin/settings/?tab=marketing",
    },
  ];
  const doneCount = readiness.filter((r) => r.done).length;
  const readinessPct = Math.round((doneCount / readiness.length) * 100);

  const kpis = [
    { label: "Total Products", value: totalProducts, hint: "All products in catalog", icon: Package, color: "text-indigo-400" },
    { label: "Active Products", value: activeCount, hint: "Status set to active", icon: PackageCheck, color: "text-emerald-400" },
    { label: "Categories", value: totalCategories, hint: "Main & sub categories", icon: Layers, color: "text-sky-400" },
    { label: "Active Coupons", value: activeCoupons, hint: "Promo codes running", icon: Tag, color: "text-rose-400" },
  ];

  const tracking = [
    {
      label: "Meta Pixel",
      sub: "Browser events (PageView, AddToCart, Purchase)",
      icon: Target,
      active: Boolean(pixelId),
      detail: pixelId ? `ID ${pixelId.slice(0, 6)}…` : "Not configured",
    },
    {
      label: "Meta Conversions API",
      sub: "Server-side purchase events (ad-blocker safe)",
      icon: Zap,
      active: Boolean(pixelId && capiToken),
      detail: pixelId && capiToken ? "Token saved" : "Token missing",
    },
    {
      label: "Google Analytics 4",
      sub: "Visitor sessions and product views",
      icon: BarChart3,
      active: Boolean(ga4Id),
      detail: ga4Id || "Not configured",
    },
  ];

  const actions = [
    { label: "Add Product", desc: "Create a product with model & color variants", href: "/adminportal/superadmin/products/new/", icon: PlusCircle },
    { label: "Categories", desc: "Organize main and sub categories", href: "/adminportal/superadmin/products/categories/", icon: Layers },
    { label: "Orders", desc: "Confirm, edit, and update order status", href: "/adminportal/superadmin/orders/", icon: ClipboardList },
    { label: "Shipments", desc: "Courier bookings, labels, and tracking", href: "/adminportal/superadmin/shipments/", icon: Truck },
    { label: "Coupons", desc: "Discount codes and promo rules", href: "/adminportal/superadmin/marketing/coupons/", icon: Tag },
    { label: "Homepage Builder", desc: "Hero slides, promo cards, shelves, trust bar", href: "/adminportal/superadmin/settings/?tab=homepage", icon: LayoutTemplate },
  ];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto pb-12">
      {/* Header */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 border border-emerald-400/30 flex items-center justify-center shadow-lg shadow-emerald-500/25 shrink-0">
            <Store className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">Online Store</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Catalog health, store readiness, and marketing tracking at a glance
            </p>
          </div>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="admin-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold self-start lg:self-auto"
        >
          <Globe className="h-4 w-4" /> View Live Store <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="admin-card p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">{k.label}</span>
              <k.icon className={`h-5 w-5 ${k.color}`} />
            </div>
            <div className="text-2xl font-black text-foreground font-mono">
              {productsLoading && k.label.includes("Products") ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : k.value}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">{k.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Store Readiness */}
        <div className="admin-card p-6 lg:col-span-3 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-foreground">Store Readiness</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Complete these to give customers a trustworthy shopping experience.</p>
            </div>
            {!settingsLoading && !settingsError && (
              <span className={`admin-badge ${readinessPct === 100 ? "admin-badge-success" : "admin-badge-warning"} shrink-0`}>
                {doneCount}/{readiness.length} done
              </span>
            )}
          </div>

          {settingsLoading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : settingsError ? (
            <div className="admin-callout text-xs text-muted-foreground flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
              Store settings are only visible to admins with settings access. Ask a Super Admin to review store readiness.
            </div>
          ) : (
            <>
              <div className="h-2 w-full rounded-full bg-border overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${readinessPct === 100 ? "bg-emerald-500" : "bg-amber-500"}`}
                  style={{ width: `${readinessPct}%` }}
                />
              </div>
              <ul className="divide-y divide-border">
                {readiness.map((r) => (
                  <li key={r.label} className="flex items-center justify-between gap-3 py-3">
                    <span className="flex items-center gap-2.5 text-sm text-foreground">
                      {r.done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />
                      )}
                      {r.label}
                    </span>
                    {r.done ? (
                      <span className="text-[11px] font-semibold text-emerald-500">Done</span>
                    ) : (
                      <Link href={r.href} className="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1 shrink-0">
                        Set up <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {/* Marketing & Tracking */}
        <div id="marketing" className="admin-card p-6 lg:col-span-2 space-y-4 scroll-mt-24">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-foreground">Marketing &amp; Tracking</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Ad and analytics connections for your storefront.</p>
            </div>
            <Link
              href="/adminportal/superadmin/settings/?tab=marketing"
              className="admin-btn-secondary px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
            >
              Configure <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          {settingsError ? (
            <p className="text-xs text-muted-foreground">Tracking status requires settings access.</p>
          ) : (
            <div className="space-y-3">
              {tracking.map((t) => (
                <div key={t.label} className="rounded-xl border border-border p-3.5 flex items-start gap-3">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <t.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-foreground truncate">{t.label}</span>
                      <span className={`admin-badge ${t.active ? "admin-badge-success" : "admin-badge-warning"} shrink-0`}>
                        {settingsLoading ? "…" : t.active ? "Active" : "Off"}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{t.sub}</p>
                    <p className="text-[11px] font-mono text-muted-foreground mt-1 truncate">{settingsLoading ? "" : t.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {actions.map((a) => (
            <Link key={a.label} href={a.href} className="admin-card p-5 group flex items-start gap-3.5 hover:border-primary/40 transition-colors">
              <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <a.icon className="h-5 w-5 text-primary" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-1">
                  {a.label}
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
