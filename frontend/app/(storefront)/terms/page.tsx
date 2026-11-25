"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { useStorefrontConfig } from "@/lib/hooks/useStorefront";
import { ChevronRight, FileText } from "lucide-react";

export default function TermsPage() {
  const { data: config } = useStorefrontConfig();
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

  return (
    <div className="min-h-screen bg-[#F5F4FF] py-12 lg:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase text-[#57547A] mb-8">
          <Link href="/" className="hover:text-[#050315] transition-colors">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-[#050315]">{page?.title || "Terms & Conditions"}</span>
        </div>

        <div className="bg-white rounded-3xl border border-[#C7C2F5] shadow-sm p-6 sm:p-10 lg:p-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-2xl bg-[#050315] flex items-center justify-center">
              <FileText className="h-5 w-5 text-[#DEDCFF]" />
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#050315] tracking-tight uppercase font-serif-brand">
              {page?.title || "Terms & Conditions"}
            </h1>
          </div>
          
          <p className="text-xs font-bold text-[#57547A] uppercase tracking-wider mb-8 border-b border-[#C7C2F5] pb-4">
            Official Store Policy
          </p>

          {effectiveContent ? (
            <div 
              className="space-y-4 text-[#57547A] leading-relaxed text-sm sm:text-base"
              dangerouslySetInnerHTML={{ __html: effectiveContent }}
            />
          ) : (
            <div className="space-y-6 text-[#57547A] leading-relaxed text-sm sm:text-base">
              <p>
                Welcome to <strong className="text-[#050315]">Stylish Case</strong>. By accessing our website and ordering our products, you agree to comply with the following Terms & Conditions.
              </p>

              <div className="p-5 rounded-2xl bg-[#F5F4FF] border border-[#C7C2F5]">
                <h2 className="text-base font-extrabold text-[#050315] uppercase tracking-wider mb-2">1. Orders & Pricing</h2>
                <p className="text-xs sm:text-sm">
                  All product prices are listed in BDT (Bangladeshi Taka). We reserve the right to modify prices or correct errors without prior notice. An order is confirmed once submitted via Cash on Delivery or digital payment.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F5F4FF] border border-[#C7C2F5]">
                <h2 className="text-base font-extrabold text-[#050315] uppercase tracking-wider mb-2">2. Shipping & Delivery</h2>
                <p className="text-xs sm:text-sm">
                  Standard delivery within Dhaka is ৳70 and outside Dhaka is ৳130. Standard delivery times are 2–3 business days within Dhaka and 3–5 business days nationwide via courier partners.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F5F4FF] border border-[#C7C2F5]">
                <h2 className="text-base font-extrabold text-[#050315] uppercase tracking-wider mb-2">3. Returns & Exchange Policy</h2>
                <p className="text-xs sm:text-sm">
                  We offer a 7-day return and exchange policy for unworn items with original tags intact. If you receive a damaged or incorrect size, contact our support team immediately for a replacement.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F5F4FF] border border-[#C7C2F5]">
                <h2 className="text-base font-extrabold text-[#050315] uppercase tracking-wider mb-2">4. Product Imagery & Authenticity</h2>
                <p className="text-xs sm:text-sm">
                  We make every effort to display true product colors and details. Slight variations in fabric texture or embroidery pattern may occur due to handcrafted manufacturing techniques.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
