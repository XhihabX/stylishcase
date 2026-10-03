"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { ChevronRight, Loader2, FileText } from "lucide-react";

export default function CmsPageClient({ slug }: { slug: string }) {
  const [sanitizedHtml, setSanitizedHtml] = useState<string>("");

  const { data: page, isLoading, isError } = useQuery({
    queryKey: ["cms-page", slug],
    queryFn: async () => {
      const res = await apiClient.get(`/pages/${slug}`);
      return res.data.data;
    },
    enabled: !!slug,
  });

  useEffect(() => {
    if (page?.content) {
      import("isomorphic-dompurify").then((DOMPurify) => {
        setSanitizedHtml(DOMPurify.default.sanitize(page.content));
      }).catch(() => {
        setSanitizedHtml(page.content);
      });
    } else {
      setSanitizedHtml("<p>No content provided for this page.</p>");
    }
  }, [page?.content]);

  return (
    <div style={{ backgroundColor: "#F5F4FF", color: "#050315" }} className="min-h-screen pb-16">
      {/* ── Header Banner ─────────────────────────────────────────── */}
      <div className="w-full bg-[#050315] relative overflow-hidden">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14 relative z-10 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-[0.2em] text-[#DEDCFF]/60 uppercase mb-3">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3 text-[#DEDCFF]/30" />
            <span className="text-white">{page?.title || slug}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif-brand font-bold text-white tracking-tight mb-2 uppercase">
            {page?.title || (slug.replace(/-/g, " "))}
          </h1>
          {page?.meta_description && (
            <p className="text-[#DEDCFF]/70 max-w-xl text-xs sm:text-sm leading-relaxed">
              {page.meta_description}
            </p>
          )}
        </div>
      </div>

      {/* ── Page Content Container ────────────────────────────────── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#57547A]">
            <Loader2 className="h-8 w-8 animate-spin text-[#050315] mb-3" />
            <p className="text-xs font-bold uppercase tracking-wider">Loading Content...</p>
          </div>
        ) : isError || !page ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-[#C7C2F5]/60 space-y-4">
            <FileText className="h-12 w-12 text-[#57547A]/30 mx-auto" />
            <h3 className="text-lg font-bold text-[#050315]">Page Not Found</h3>
            <p className="text-xs text-[#57547A]">The requested page could not be located or has been unpublished.</p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 bg-[#050315] text-[#DEDCFF] rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              Return to Homepage
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-[#C7C2F5]/60 prose max-w-none text-[#050315]">
            <div 
              className="cms-html-content space-y-4 text-sm sm:text-base leading-relaxed text-[#050315]"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml || (page.content || "<p>No content provided for this page.</p>") }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
