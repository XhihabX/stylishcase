"use client";

import Link from "next/link";
import { ChevronRight, Truck, RefreshCcw, ShieldCheck, Gem } from "lucide-react";

const values = [
  { icon: Truck,       title: "Fast Nationwide Delivery",  desc: "We ship to every corner of Bangladesh quickly and reliably." },
  { icon: RefreshCcw,  title: "7-Day Easy Returns",        desc: "Not satisfied? Return within 7 days — no questions asked." },
  { icon: ShieldCheck, title: "100% Genuine Quality",      desc: "Every case and accessory is tested for drop protection, precision fit, and durability." },
  { icon: Gem,         title: "Cash on Delivery",          desc: "Pay safely when your order arrives at your door." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F8F8F8]">

      {/* Hero */}
      <div className="w-full bg-[#111111] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?q=80&w=1600&auto=format&fit=crop" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/80 to-transparent" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20 relative z-10 text-center">
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[#F3F4F6]/50 uppercase mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white">About</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-3 uppercase tracking-tight font-serif-brand">Our Story</h1>
          <p className="text-[#F3F4F6]/70 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Premium protective smartphone covers, MagSafe accessories, and precision-engineered mobile tech.
          </p>
        </div>
      </div>

      {/* Story Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center mb-16">
          <div>
            <p className="text-[10px] font-extrabold tracking-[0.25em] uppercase text-[#525252] mb-3">Who We Are</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] uppercase tracking-tight mb-5 font-serif-brand leading-tight">
              Stylish Case BD
            </h2>
            <div className="space-y-4 text-sm text-[#525252] leading-relaxed">
              <p>
                Welcome to <strong className="text-[#111111]">Stylish Case BD</strong> — your premier destination for high-protection, luxury smartphone covers and certified mobile accessories in Bangladesh. We believe that your phone case should not only protect your device against drops and scratches, but also make a bold style statement.
              </p>
              <p>
                Our mission is simple: to provide flagship device owners with precision-fit cases that look stunning, feel premium, and deliver certified drop protection — from military-grade bumpers to luxury vegan leather and MagSafe magnetic kickstands.
              </p>
              <p>
                Every product is tested for exact model compatibility, responsive tactile buttons, and lens bezel clearance. With nationwide doorstep verification and Cash on Delivery via Steadfast Logistics, you can shop with 100% confidence.
              </p>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1603539947678-cd3954ed515d?q=80&w=800&auto=format&fit=crop"
                alt="Stylish Case Collection"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 -left-4 bg-[#111111] text-[#F3F4F6] rounded-2xl p-4 shadow-xl">
              <p className="text-2xl font-extrabold">100%</p>
              <p className="text-[10px] font-bold tracking-widest uppercase text-[#F3F4F6]/70">Genuine Fit</p>
            </div>
          </div>
        </div>

        {/* Values */}
        <div>
          <p className="text-[10px] font-extrabold tracking-[0.25em] uppercase text-[#525252] mb-3 text-center">Why Choose Us</p>
          <h2 className="text-2xl font-extrabold text-[#111111] uppercase tracking-tight mb-8 text-center font-serif-brand">Our Promise to You</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {values.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 p-5 bg-white rounded-3xl border border-[#E5E7EB] shadow-sm">
                <div className="h-11 w-11 rounded-2xl bg-[#111111] flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5 text-[#F3F4F6]" />
                </div>
                <div>
                  <p className="font-extrabold text-[#111111] text-sm mb-1">{title}</p>
                  <p className="text-xs text-[#525252] leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-14 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-10 py-4 rounded-2xl bg-[#111111] text-[#F3F4F6] text-xs font-extrabold tracking-widest uppercase hover:bg-[#525252] transition-all shadow-md"
          >
            Explore Our Collection
          </Link>
        </div>
      </div>
    </div>
  );
}
