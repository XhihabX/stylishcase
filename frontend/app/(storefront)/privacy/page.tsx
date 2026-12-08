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
    <div className="min-h-screen bg-[#F8F7F4] py-10 lg:py-16 px-4 sm:px-6 lg:px-8 pb-28 md:pb-16">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#5A6B65] mb-7">
          <Link href="/" className="hover:text-[#0E3A2F] transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-[#0E3A2F]">{page?.title || "Privacy Policy"}</span>
        </div>

        <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-sm p-6 sm:p-10 lg:p-12">
          <div className="flex items-center gap-3.5 mb-5">
            <div className="h-11 w-11 rounded-2xl bg-[#E6F1ED] flex items-center justify-center shrink-0">
              <ShieldCheck className="h-5 w-5 text-[#0E3A2F]" />
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#12231E] tracking-tight">
              {page?.title || "Privacy Policy"}
            </h1>
          </div>

          <p className="text-xs font-bold text-[#5A6B65] uppercase tracking-wider mb-8 border-b border-[#EAE8E2] pb-4">
            Official Privacy Statement
          </p>

          {sanitizedHtml ? (
            <div
              className="space-y-4 text-[#465952] leading-relaxed text-sm sm:text-base"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          ) : (
            <div className="space-y-5 text-[#465952] leading-relaxed text-sm sm:text-base">
              <p>
                At <strong className="text-[#12231E]">Stylish Case BD</strong>, we respect your privacy and are committed to protecting your personal data. This Privacy Policy outlines how we collect, use, and safeguard your information when you visit our store or place an order with us.
              </p>

              <div className="p-5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2]">
                <h2 className="text-base font-serif font-bold text-[#12231E] mb-2">
                  1. Information We Collect
                </h2>
                <p className="text-xs sm:text-sm">
                  When you place an order or create an account, we collect necessary fulfillment details including your full name, phone number, delivery address, and optional email.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2]">
                <h2 className="text-base font-serif font-bold text-[#12231E] mb-2">
                  2. How We Use Your Data
                </h2>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>To process, pack, and deliver your mobile accessory orders.</li>
                  <li>To communicate delivery notifications and courier tracking updates.</li>
                  <li>To provide responsive customer service and handle model exchange requests.</li>
                  <li>To maintain security and prevent unauthorized access or fraudulent orders.</li>
                </ul>
              </div>

              <div className="p-5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2]">
                <h2 className="text-base font-serif font-bold text-[#12231E] mb-2">
                  3. Data Sharing &amp; Protection
                </h2>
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
