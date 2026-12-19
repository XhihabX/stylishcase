"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { ChevronRight, Loader2, FileText } from "lucide-react";

export default function CmsPageClient({ slug }: { slug: string }) {
  const [resolvedSlug, setResolvedSlug] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/^\/pages\/([^/]+)/);
      if (match && match[1]) return decodeURIComponent(match[1]);
    }
    return slug;
  });
  const [sanitizedHtml, setSanitizedHtml] = useState<string>("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const match = window.location.pathname.match(/^\/pages\/([^/]+)/);
      if (match && match[1]) {
        const pathSlug = decodeURIComponent(match[1]);
        if (pathSlug !== resolvedSlug) {
          setResolvedSlug(pathSlug);
        }
        return;
      }
    }
    setResolvedSlug(slug);
  }, [slug]);

  const { data: page, isLoading, isError } = useQuery({
    queryKey: ["cms-page", resolvedSlug],
    queryFn: async () => {
      const res = await apiClient.get(`/pages/${resolvedSlug}`);
      return res.data.data;
    },
    enabled: !!resolvedSlug,
  });

  useEffect(() => {
    if (page?.content) {
      import("isomorphic-dompurify")
        .then((DOMPurify) => {
          setSanitizedHtml(DOMPurify.default.sanitize(page.content));
        })
        .catch(() => {
          setSanitizedHtml("<p>Unable to render page content safely.</p>");
        });
    } else {
      setSanitizedHtml("<p>No content provided for this page.</p>");
    }
  }, [page?.content]);

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#12231E] pb-24 md:pb-16">
      {/* ── Header Banner ─────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#F1ECE1] via-[#E8E0D1] to-[#DCD1BC] border border-[#E0DDD5] px-6 sm:px-12 py-10 lg:py-14 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#5A6B65] uppercase mb-3">
            <Link href="/" className="hover:text-[#0E3A2F] transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-[#0E3A2F]">{page?.title || resolvedSlug}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#12231E] tracking-tight mb-2 capitalize">
            {page?.title || resolvedSlug.replace(/-/g, " ")}
          </h1>
          {page?.meta_description && (
            <p className="text-[#465952] max-w-xl text-xs sm:text-sm leading-relaxed">
              {page.meta_description}
            </p>
          )}
        </div>
      </div>

      {/* ── Page Content Container ────────────────────────────────── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#5A6B65]">
            <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F] mb-3" />
            <p className="text-xs font-bold uppercase tracking-wider">Loading Content...</p>
          </div>
        ) : isError || !page ? (
          <div className="bg-white rounded-3xl p-10 text-center shadow-sm border border-[#EAE8E2] space-y-4">
            <FileText className="h-12 w-12 text-[#5A6B65]/40 mx-auto" />
            <h3 className="text-lg font-serif font-bold text-[#12231E]">Page Not Found</h3>
            <p className="text-xs text-[#5A6B65]">
              The requested page could not be located or has been unpublished.
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-2.5 bg-[#0E3A2F] hover:bg-[#0A2B23] text-white rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Return to Homepage
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-[#EAE8E2] prose max-w-none text-[#12231E]">
            <div
              className="cms-html-content space-y-4 text-sm sm:text-base leading-relaxed text-[#465952]"
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
