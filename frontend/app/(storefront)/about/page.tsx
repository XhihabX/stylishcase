"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { ChevronRight, Truck, RefreshCcw, ShieldCheck, Gem, ArrowRight } from "lucide-react";

const values = [
  {
    icon: Truck,
    title: "Fast Nationwide Delivery",
    desc: "We ship to every district across Bangladesh quickly and reliably.",
    bg: "bg-[#E6F1ED]",
  },
  {
    icon: RefreshCcw,
    title: "7-Day Easy Returns",
    desc: "Not satisfied or ordered the wrong model? Exchange or return within 7 days.",
    bg: "bg-[#EFE8DC]",
  },
  {
    icon: ShieldCheck,
    title: "100% Genuine Quality",
    desc: "Every case and accessory is checked for drop protection, precision cutouts, and durability.",
    bg: "bg-[#DDEAF0]",
  },
  {
    icon: Gem,
    title: "Cash on Delivery",
    desc: "Inspect your mobile accessories at your doorstep before paying safely in cash.",
    bg: "bg-[#E4ECDC]",
  },
];

export default function AboutPage() {
  const { data: config } = useStorefrontConfig();
  const [sanitizedHtml, setSanitizedHtml] = useState<string>("");
  const siteName = config?.general?.store_name || config?.general?.site_name || "Stylish Case BD";

  const { data: page } = useQuery({
    queryKey: ["cms-page", "about"],
    queryFn: async () => {
      try {
        const res = await apiClient.get("/pages/about");
        return res.data.data;
      } catch {
        return null;
      }
    },
  });

  useEffect(() => {
    if (!page?.content) {
      setSanitizedHtml("");
      return;
    }
    import("isomorphic-dompurify")
      .then((DOMPurify) => setSanitizedHtml(DOMPurify.default.sanitize(page.content)))
      .catch(() => setSanitizedHtml(""));
  }, [page?.content]);

  return (
    <div className="min-h-screen bg-[#F8F7F4] pb-24 md:pb-16">
      {/* Hero Banner */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#F1ECE1] via-[#E8E0D1] to-[#DCD1BC] border border-[#E0DDD5] px-6 sm:px-12 py-12 lg:py-16 text-center relative overflow-hidden">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-wider text-[#5A6B65] uppercase mb-3">
            <Link href="/" className="hover:text-[#0E3A2F] transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-[#0E3A2F]">About Us</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#12231E] mb-3 tracking-tight">
            {page?.title || "Our Story"}
          </h1>
          <p className="text-[#465952] text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Precision-engineered smartphone covers, MagSafe accessories, lens protectors, and everyday mobile tech crafted for the way you live.
          </p>
        </div>
      </div>

      {/* Story Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="bg-white rounded-3xl border border-[#EAE8E2] p-6 sm:p-10 lg:p-12 shadow-sm mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#E6F1ED] text-[#0E3A2F] text-[11px] font-bold uppercase tracking-wider mb-3">
                Who We Are
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#12231E] tracking-tight mb-5 leading-tight">
                {siteName}
              </h2>
              {sanitizedHtml ? (
                <div
                  className="space-y-4 text-sm text-[#465952] leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
                />
              ) : (
                <div className="space-y-4 text-sm text-[#465952] leading-relaxed">
                  <p>
                    Welcome to <strong className="text-[#12231E]">{siteName}</strong> — your trusted destination for high-protection smartphone covers and certified mobile accessories in Bangladesh. We believe your phone case should protect your device against everyday drops while reflecting refined, effortless style.
                  </p>
                  <p>
                    Our mission is simple: to provide flagship device owners with precision-fit cases that look clean, feel comfortable in hand, and deliver dependable drop protection — from minimalist matte bumpers to MagSafe magnetic shields and sapphire lens guards.
                  </p>
                  <p>
                    Every product is inspected for exact model compatibility, responsive tactile buttons, and raised camera bezel clearance. With nationwide doorstep inspection and Cash on Delivery, you can shop with complete peace of mind.
                  </p>
                </div>
              )}
            </div>

            <div className="relative">
              <div className="aspect-[4/4] rounded-3xl overflow-hidden bg-[#F4F3EF] border border-[#EAE8E2] shadow-sm">
                <img
                  src="/hero-cases.jpg"
                  alt="Stylish Case BD Collection"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 bg-[#0E3A2F] text-white rounded-2xl px-5 py-4 shadow-lg border border-white/15">
                <p className="text-2xl font-serif font-bold leading-none">100%</p>
                <p className="text-[10px] font-bold tracking-widest uppercase text-[#D6E2C5] mt-1">
                  Precision Fit
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Values */}
        <div>
          <div className="text-center mb-8">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#0E3A2F] mb-2">
              Why Choose Us
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#12231E]">
              Our Promise to You
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {values.map(({ icon: Icon, title, desc, bg }) => (
              <div
                key={title}
                className="flex items-start gap-4 p-6 bg-white rounded-3xl border border-[#EAE8E2] shadow-sm"
              >
                <div className={`h-12 w-12 rounded-2xl ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className="h-5 w-5 text-[#0E3A2F]" />
                </div>
                <div>
                  <p className="font-bold text-[#12231E] text-sm mb-1">{title}</p>
                  <p className="text-xs text-[#5A6B65] leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold tracking-wider uppercase transition-colors shadow-sm"
          >
            <span>Explore Our Collection</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
