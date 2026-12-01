"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { ChevronRight, ShieldCheck } from "lucide-react";

export default function PrivacyPage() {
  const { data: config } = useStorefrontConfig();
  const [sanitizedHtml, setSanitizedHtml] = useState<string>("");

  const { data: page } = useQuery({
    queryKey: ["cms-page", "privacy"],
    queryFn: async () => {
      try {
        const res = await apiClient.get("/pages/privacy");
        return res.data.data;
      } catch {
        return null;
      }
    },
  });

  const effectiveContent = page?.content || config?.general?.privacy_content;

  useEffect(() => {
    if (!effectiveContent) {
      setSanitizedHtml("");
      return;
    }
    import("isomorphic-dompurify")
      .then((DOMPurify) => setSanitizedHtml(DOMPurify.default.sanitize(effectiveContent)))
      .catch(() => setSanitizedHtml(""));
  }, [effectiveContent]);

  return (
    <div className="min-h-screen bg-[#F5F4FF] py-12 lg:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase text-[#57547A] mb-8">
          <Link href="/" className="hover:text-[#050315] transition-colors">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-[#050315]">{page?.title || "Privacy Policy"}</span>
        </div>

        <div className="bg-white rounded-3xl border border-[#C7C2F5] shadow-sm p-6 sm:p-10 lg:p-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-2xl bg-[#050315] flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-[#DEDCFF]" />
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#050315] tracking-tight uppercase font-serif-brand">
              {page?.title || "Privacy Policy"}
            </h1>
          </div>

          <p className="text-xs font-bold text-[#57547A] uppercase tracking-wider mb-8 border-b border-[#C7C2F5] pb-4">
            Official Privacy Statement
          </p>

          {sanitizedHtml ? (
            <div
              className="space-y-4 text-[#57547A] leading-relaxed text-sm sm:text-base"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          ) : (
            <div className="space-y-6 text-[#57547A] leading-relaxed text-sm sm:text-base">
              <p>
                At <strong className="text-[#050315]">Stylish Case BD</strong>, we respect your privacy and are committed to protecting your personal data. This Privacy Policy outlines how we collect, use, and safeguard your information when you visit our store or place an order with us.
              </p>

              <div className="p-5 rounded-2xl bg-[#F5F4FF] border border-[#C7C2F5]">
                <h2 className="text-base font-extrabold text-[#050315] uppercase tracking-wider mb-2">1. Information We Collect</h2>
                <p className="text-xs sm:text-sm">
                  When you place an order or create an account, we collect necessary fulfillment details including your full name, phone number, delivery address, and optional email.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F5F4FF] border border-[#C7C2F5]">
                <h2 className="text-base font-extrabold text-[#050315] uppercase tracking-wider mb-2">2. How We Use Your Data</h2>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>To process, pack, and deliver your mobile accessory orders.</li>
                  <li>To communicate delivery notifications and courier tracking updates.</li>
                  <li>To provide responsive customer service and handle model exchange requests.</li>
                  <li>To maintain security and prevent unauthorized access or fraudulent orders.</li>
                </ul>
              </div>

              <div className="p-5 rounded-2xl bg-[#F5F4FF] border border-[#C7C2F5]">
                <h2 className="text-base font-extrabold text-[#050315] uppercase tracking-wider mb-2">3. Data Sharing &amp; Protection</h2>
                <p className="text-xs sm:text-sm">
                  We never sell or rent your personal data. Your delivery details are shared only with trusted courier partners strictly to complete delivery. All traffic is protected using HTTPS/SSL encryption.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
