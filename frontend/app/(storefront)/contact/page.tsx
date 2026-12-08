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
            desc: "Call or message us for immediate help.",
            value: phone,
            href: cleanPhone.length >= 10 ? `https://wa.me/${cleanPhone}` : `tel:${phone}`,
            bg: "bg-[#E6F1ED]",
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
            bg: "bg-[#DDEAF0]",
          },
        ]
      : []),
    {
      icon: MapPin,
      title: "Our Store",
      desc: "Nationwide delivery dispatched from our hub.",
      value: address,
      href: null as string | null,
      bg: "bg-[#EFE8DC]",
    },
    {
      icon: Clock,
      title: "Business Hours",
      desc: "We're open 6 days a week.",
      value: "Sat–Thu · 10AM – 8PM",
      href: null as string | null,
      bg: "bg-[#E4ECDC]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] pb-24 md:pb-16">
      {/* Header Banner */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#F1ECE1] via-[#E8E0D1] to-[#DCD1BC] border border-[#E0DDD5] px-6 sm:px-12 py-12 lg:py-16 text-center">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-wider text-[#5A6B65] uppercase mb-3">
            <Link href="/" className="hover:text-[#0E3A2F] transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-[#0E3A2F]">Contact</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#12231E] mb-3 tracking-tight">
            Contact {storeName}
          </h1>
          <p className="text-[#465952] text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            Have a question about phone model compatibility, your delivery, or bulk accessories? We&apos;re happy to help.
          </p>
        </div>
      </div>

      {/* Contact Cards */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5 mb-10">
          {contacts.map(({ icon: Icon, title, desc, value, href, bg }) => {
            const content = (
              <>
                <div
                  className={`h-12 w-12 rounded-2xl ${bg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}
                >
                  <Icon className="h-5 w-5 text-[#0E3A2F]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold tracking-wider uppercase text-[#5A6B65] mb-1">
                    {title}
                  </p>
                  <p className="text-xs text-[#5A6B65] mb-2 leading-relaxed">{desc}</p>
                  <p className="text-sm font-bold text-[#12231E] break-words">{value}</p>
                </div>
              </>
            );
            return href ? (
              <a
                key={title}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group flex items-start gap-4 p-6 bg-white rounded-3xl border border-[#EAE8E2] shadow-sm hover:shadow-md hover:border-[#0E3A2F]/30 transition-all"
              >
                {content}
              </a>
            ) : (
              <div
                key={title}
                className="group flex items-start gap-4 p-6 bg-white rounded-3xl border border-[#EAE8E2] shadow-sm"
              >
                {content}
              </div>
            );
          })}
        </div>

        {/* WhatsApp CTA (only shown when WhatsApp/phone is configured in Admin Settings) */}
        {cleanPhone.length >= 10 && (
          <div className="bg-[#0E3A2F] rounded-3xl p-8 sm:p-10 text-center shadow-md">
            <div className="h-14 w-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto mb-5">
              <MessageCircle className="h-7 w-7 text-[#D6E2C5]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2.5">
              Prefer WhatsApp?
            </h2>
            <p className="text-[#E4ECDC]/80 text-sm mb-6 max-w-sm mx-auto">
              Chat with us directly on WhatsApp for quick model recommendations and order support.
            </p>
            <a
              href={`https://wa.me/${cleanPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#D6E2C5] hover:bg-white text-[#0E3A2F] text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
