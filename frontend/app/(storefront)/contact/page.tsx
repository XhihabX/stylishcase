"use client";

import Link from "next/link";
import { ChevronRight, MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";

export default function ContactPage() {
  const { data: config } = useStorefrontConfig();
  const phone = config?.general?.support_phone || config?.data?.general?.support_phone || "+880 1700-000000";
  const email = config?.general?.support_email || config?.data?.general?.support_email || "support@stylishcase.com";
  const address = config?.general?.store_address || config?.data?.general?.store_address || "Dhaka, Bangladesh";
  const storeName = config?.general?.store_name || config?.general?.site_name || "Stylish Case";

  const cleanPhone = phone.replace(/[^0-9]/g, "");

  const contacts = [
    {
      icon: Phone,
      title: "Phone & WhatsApp",
      desc: "Call or WhatsApp us for immediate help.",
      value: phone,
      href: `https://wa.me/${cleanPhone}`,
      accent: "#050315",
    },
    {
      icon: Mail,
      title: "Email Support",
      desc: "We reply within 24 hours on business days.",
      value: email,
      href: `mailto:${email}`,
      accent: "#050315",
    },
    {
      icon: MapPin,
      title: "Our Store",
      desc: "Visit us in person at our showroom.",
      value: address,
      href: "#",
      accent: "#050315",
    },
    {
      icon: Clock,
      title: "Business Hours",
      desc: "We're open 6 days a week.",
      value: "Sat–Thu · 10AM – 8PM",
      href: "#",
      accent: "#050315",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F4FF]">

      {/* Hero */}
      <div className="w-full bg-[#050315] relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1600&auto=format&fit=crop" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#050315] via-[#050315]/80 to-transparent" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14 lg:py-20 relative z-10 text-center">
          <div className="flex items-center justify-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[#DEDCFF]/50 uppercase mb-4">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white">Contact</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-3 uppercase tracking-tight font-serif-brand">Contact {storeName}</h1>
          <p className="text-[#DEDCFF]/70 text-sm sm:text-base max-w-md mx-auto leading-relaxed">
            Have a question about your order or our products? We're always happy to help.
          </p>
        </div>
      </div>

      {/* Contact cards */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5 mb-12">
          {contacts.map(({ icon: Icon, title, desc, value, href }) => (
            <a
              key={title}
              href={href}
              className="group flex items-start gap-5 p-6 bg-white rounded-3xl border border-[#C7C2F5] shadow-sm hover:shadow-md hover:border-[#050315]/20 transition-all"
            >
              <div className="h-12 w-12 rounded-2xl bg-[#050315] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Icon className="h-5 w-5 text-[#DEDCFF]" />
              </div>
              <div>
                <p className="text-[10px] font-extrabold tracking-widest uppercase text-[#57547A] mb-1">{title}</p>
                <p className="text-xs text-[#57547A] mb-2 leading-relaxed">{desc}</p>
                <p className="text-sm font-extrabold text-[#050315]">{value}</p>
              </div>
            </a>
          ))}
        </div>

        {/* WhatsApp CTA */}
        <div className="bg-[#050315] rounded-3xl p-8 sm:p-10 text-center">
          <div className="h-14 w-14 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-5">
            <MessageCircle className="h-7 w-7 text-[#DEDCFF]" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white uppercase tracking-tight mb-3 font-serif-brand">Prefer WhatsApp?</h2>
          <p className="text-[#DEDCFF]/70 text-sm mb-6 max-w-sm mx-auto">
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
      </div>
    </div>
  );
}
