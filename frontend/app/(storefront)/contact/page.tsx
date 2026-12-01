"use client";

import Link from "next/link";
import { ChevronRight, MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";

export default function ContactPage() {
  const { data: config } = useStorefrontConfig();
  const general = config?.general || config?.data?.general || {};
  const phone = (general.support_phone || "").trim();
  const email = (general.support_email || "").trim();
  const address = (general.store_address || "Dhaka, Bangladesh").trim();
  const storeName = general.store_name || general.site_name || "Stylish Case BD";

  const rawWhatsapp = (general.whatsapp_number || phone || "").replace(/[^0-9]/g, "");
  const cleanPhone = rawWhatsapp.startsWith("01") ? `88${rawWhatsapp}` : rawWhatsapp;

  const contacts = [
    ...(phone
      ? [
          {
            icon: Phone,
            title: "Phone & WhatsApp",
            desc: "Call or WhatsApp us for immediate help.",
            value: phone,
            href: cleanPhone.length >= 10 ? `https://wa.me/${cleanPhone}` : `tel:${phone}`,
          },
        ]
      : []),
    ...(email
      ? [
          {
            icon: Mail,
            title: "Email Support",
            desc: "We reply within 24 hours on business days.",
            value: email,
            href: `mailto:${email}`,
          },
        ]
      : []),
    {
      icon: MapPin,
      title: "Our Store",
      desc: "Nationwide delivery dispatched from our hub.",
      value: address,
      href: null as string | null,
    },
    {
      icon: Clock,
      title: "Business Hours",
      desc: "We're open 6 days a week.",
      value: "Sat–Thu · 10AM – 8PM",
      href: null as string | null,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F8F8]">
      {/* Hero */}
      <div className="w-full bg-[#111111] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/90 to-neutral-900" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20 relative z-10 text-center">
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[#F3F4F6]/50 uppercase mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white">Contact</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-3 uppercase tracking-tight font-serif-brand">
            Contact {storeName}
          </h1>
          <p className="text-[#F3F4F6]/70 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
            Have a question about your phone model compatibility, order, or mobile accessories? We&apos;re happy to help.
          </p>
        </div>
      </div>

      {/* Contact cards */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5 mb-12">
          {contacts.map(({ icon: Icon, title, desc, value, href }) => {
            const content = (
              <>
                <div className="h-12 w-12 rounded-2xl bg-[#111111] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Icon className="h-5 w-5 text-[#F3F4F6]" />
                </div>
                <div>
                  <p className="text-[10px] font-extrabold tracking-widest uppercase text-[#525252] mb-1">{title}</p>
                  <p className="text-xs text-[#525252] mb-2 leading-relaxed">{desc}</p>
                  <p className="text-sm font-extrabold text-[#111111]">{value}</p>
                </div>
              </>
            );
            return href ? (
              <a
                key={title}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group flex items-start gap-5 p-6 bg-white rounded-3xl border border-[#E5E7EB] shadow-sm hover:shadow-md hover:border-[#111111]/20 transition-all"
              >
                {content}
              </a>
            ) : (
              <div
                key={title}
                className="group flex items-start gap-5 p-6 bg-white rounded-3xl border border-[#E5E7EB] shadow-sm"
              >
                {content}
              </div>
            );
          })}
        </div>

        {/* WhatsApp CTA (only shown when WhatsApp/phone is configured in Admin Settings) */}
        {cleanPhone.length >= 10 && (
          <div className="bg-[#111111] rounded-3xl p-8 sm:p-10 text-center">
            <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-5">
              <MessageCircle className="h-7 w-7 text-[#F3F4F6]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white uppercase tracking-tight mb-3 font-serif-brand">
              Prefer WhatsApp?
            </h2>
            <p className="text-[#F3F4F6]/70 text-sm mb-6 max-w-sm mx-auto">
              Chat with us directly on WhatsApp for the fastest response.
            </p>
            <a
              href={`https://wa.me/${cleanPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#25D366] text-white text-sm font-extrabold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
