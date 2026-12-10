"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { ChevronRight, FileText } from "lucide-react";

export default function TermsPage() {
  const { data: config } = useStorefrontConfig();
  const [sanitizedHtml, setSanitizedHtml] = useState<string>("");
  const siteName = config?.general?.store_name || config?.general?.site_name || "Stylish Case BD";
  const insideDhakaFee = Number(config?.shipping?.inside_dhaka_fee ?? 70);
  const outsideDhakaFee = Number(config?.shipping?.outside_dhaka_fee ?? 130);

  const { data: page } = useQuery({
    queryKey: ["cms-page", "terms"],
    queryFn: async () => {
      try {
        const res = await apiClient.get("/pages/terms");
        return res.data.data;
      } catch {
        return null;
      }
    },
  });

  const effectiveContent = page?.content || config?.general?.terms_content;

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
          <span className="text-[#0E3A2F]">{page?.title || "Terms & Conditions"}</span>
        </div>

        <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-sm p-6 sm:p-10 lg:p-12">
          <div className="flex items-center gap-3.5 mb-5">
            <div className="h-11 w-11 rounded-2xl bg-[#E6F1ED] flex items-center justify-center shrink-0">
              <FileText className="h-5 w-5 text-[#0E3A2F]" />
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#12231E] tracking-tight">
              {page?.title || "Terms & Conditions"}
            </h1>
          </div>

          <p className="text-xs font-bold text-[#5A6B65] uppercase tracking-wider mb-8 border-b border-[#EAE8E2] pb-4">
            Official Store Policy
          </p>

          {sanitizedHtml ? (
            <div
              className="space-y-4 text-[#465952] leading-relaxed text-sm sm:text-base"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          ) : (
            <div className="space-y-5 text-[#465952] leading-relaxed text-sm sm:text-base">
              <p>
                Welcome to <strong className="text-[#12231E]">{siteName}</strong>. By accessing our website and ordering our mobile accessories, you agree to comply with the following Terms &amp; Conditions.
              </p>

              <div className="p-5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2]">
                <h2 className="text-base font-serif font-bold text-[#12231E] mb-2">
                  1. Orders &amp; Pricing
                </h2>
                <p className="text-xs sm:text-sm">
                  All product prices are listed in BDT (Bangladeshi Taka). We reserve the right to update prices or correct listing errors without prior notice. Orders are confirmed via Cash on Delivery (COD).
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2]">
                <h2 className="text-base font-serif font-bold text-[#12231E] mb-2">
                  2. Shipping &amp; Delivery
                </h2>
                <p className="text-xs sm:text-sm">
                  Standard delivery inside Dhaka is ৳{insideDhakaFee} and outside Dhaka is ৳{outsideDhakaFee}. Estimated delivery times are 24–48 hours inside Dhaka and 48–72 hours nationwide via our courier partners.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2]">
                <h2 className="text-base font-serif font-bold text-[#12231E] mb-2">
                  3. Returns &amp; Model Exchange Policy
                </h2>
                <p className="text-xs sm:text-sm">
                  We offer a 7-day return and exchange policy for unused mobile accessories in their original packaging. Please inspect your phone case, protector, or charger in front of the delivery rider. If you receive a damaged item or wrong phone model, contact our support team immediately for a replacement.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2]">
                <h2 className="text-base font-serif font-bold text-[#12231E] mb-2">
                  4. Product Imagery &amp; Compatibility
                </h2>
                <p className="text-xs sm:text-sm">
                  We strive to display accurate colors, finishes, and camera cutout details. Minor tone variations may occur depending on screen calibration. Always verify your exact smartphone model before placing an order.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
