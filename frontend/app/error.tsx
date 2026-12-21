"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, Home, AlertTriangle } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled UI error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#F8F7F4] px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#EAE8E2] shadow-sm p-8 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E6F1ED] text-[#0E3A2F] flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-[#12231E]">
            Something went wrong
          </h1>
          <p className="text-sm text-[#5A6B65] leading-relaxed">
            একটি সাময়িক ত্রুটি হয়েছে। অনুগ্রহ করে পেজটি রিলোড করুন অথবা হোমপেজে ফিরে যান।
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0E3A2F] text-white text-sm font-semibold hover:bg-[#0A2B23] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#EAE8E2] text-[#12231E] text-sm font-semibold hover:bg-[#F3F2EE] transition-colors"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
