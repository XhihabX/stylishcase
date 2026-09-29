"use client";

import { useAllSettings } from "@/lib/hooks/useSettings";
import Link from "next/link";
import { 
  BarChart3, 
  Share2, 
  Ticket, 
  Zap, 
  Target, 
  Settings2, 
  ShieldCheck, 
  ArrowRight
} from "lucide-react";

export default function MarketingDashboardPage() {
  const { data: allSettings, isLoading } = useAllSettings();

  const pixelId = allSettings?.marketing?.facebook_pixel_id || allSettings?.integrations?.facebook_pixel_id || "";
  const capiToken = allSettings?.marketing?.facebook_capi_token || allSettings?.integrations?.facebook_capi_token || "";
  const ga4Id = allSettings?.marketing?.ga4_measurement_id || "";

  const isCapiConfigured = Boolean(pixelId && capiToken);
  const isPixelConfigured = Boolean(pixelId);
  const isGa4Configured = Boolean(ga4Id);

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2.5">
            <Share2 className="h-6 w-6 text-indigo-400" />
            Marketing & Meta CAPI Hub
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Manage Facebook Pixel, Meta Conversions API (CAPI), Google Analytics 4, and Promotional Coupons.
          </p>
        </div>

        <Link
          href="/adminportal/superadmin/settings"
          className="admin-btn-secondary py-2 px-4 flex items-center gap-2 text-xs font-bold"
        >
          <Settings2 className="h-4 w-4 text-indigo-400" />
          Configure API Credentials
        </Link>
      </div>

      {/* Integration Status Cards Grid (Single Row) */}
      <div className="flex flex-nowrap overflow-x-auto gap-4 scrollbar-none pb-1">
        {/* Meta CAPI Status Card */}
        <div className="admin-glass-card p-5 space-y-3 relative overflow-hidden min-w-[240px] flex-1 shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <Zap className="h-4 w-4" /> Meta CAPI (Server-Side)
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isCapiConfigured ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-amber-500/10 text-amber-300 border-amber-500/20'}`}>
              {isCapiConfigured ? '🟢 Active & Dispatched' : '🟡 Token Pending'}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Sends SHA-256 hashed orders directly from Laravel server to Meta Graph API v19.0 (bypasses iOS 14+ ad-blockers).
          </p>
          <div className="pt-2 flex items-center justify-between text-xs font-medium border-t border-white/[0.06]">
            <span className="text-slate-400">Target Endpoint:</span>
            <span className="font-mono text-indigo-300">graph.facebook.com</span>
          </div>
        </div>

        {/* Browser Pixel Status Card */}
        <div className="admin-glass-card p-5 space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <Target className="h-4 w-4" /> Facebook Pixel (Browser)
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isPixelConfigured ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
              {isPixelConfigured ? '🟢 Active' : '⚪ Not Injected'}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Injects <code className="text-blue-300 font-mono">fbq('track', 'PageView')</code> script into customer browser storefront.
          </p>
          <div className="pt-2 flex items-center justify-between text-xs font-medium border-t border-white/[0.06]">
            <span className="text-slate-400">Pixel ID:</span>
            <span className="font-mono text-slate-200">{pixelId ? pixelId.slice(0, 8) + '...' : 'Not Configured'}</span>
          </div>
        </div>

        {/* GA4 Status Card */}
        <div className="admin-glass-card p-5 space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4" /> Google Analytics 4
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${isGa4Configured ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
              {isGa4Configured ? '🟢 Active' : '⚪ Not Injected'}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Tracks webstore visitor sessions, product views, and cart additions via GA4 Measurement ID.
          </p>
          <div className="pt-2 flex items-center justify-between text-xs font-medium border-t border-white/[0.06]">
            <span className="text-slate-400">Measurement ID:</span>
            <span className="font-mono text-slate-200">{ga4Id || 'Not Configured'}</span>
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Promotional Coupons Banner */}
        <div className="admin-glass-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Ticket className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-foreground">Discount Coupons & Promo Codes</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Create percentage or fixed-amount discount codes for sales campaigns, festive Eid offers, or VIP customer rewards.
            </p>
          </div>

          <Link
            href="/adminportal/superadmin/marketing/coupons"
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-between transition-all shadow-md group"
          >
            <span>Manage Coupon Codes</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* CAPI Settings Direct Link */}
        <div className="admin-glass-card p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-foreground">Meta Pixel & CAPI Credentials</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Enter your Facebook Pixel ID & Access Token, and run live CAPI connection tests using Meta Graph API v19.0.
            </p>
          </div>

          <Link
            href="/adminportal/superadmin/settings"
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-between transition-all shadow-md group"
          >
            <span>Configure Pixel & CAPI Credentials</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
