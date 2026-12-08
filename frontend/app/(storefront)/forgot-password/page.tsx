"use client";

import { useState } from "react";
import Link from "next/link";
import { storefrontApi } from "@/lib/api/storefront";
import { ChevronLeft, Mail, Loader2, CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await storefrontApi.forgotPassword({ email: email.trim() });
      setSubmittedMsg(
        res?.message || "If an account matches that email address, we have sent a password reset link."
      );
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to process your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center px-4 py-14 pb-28 md:pb-16">
      <div className="w-full max-w-md">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6B65] hover:text-[#0E3A2F] transition-colors mb-7"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Sign In
        </Link>

        <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-[0_8px_36px_rgba(14,58,47,0.06)] p-8 sm:p-10 space-y-6">
          <div className="flex flex-col items-center text-center">
            <div className="h-12 w-12 rounded-2xl bg-[#E6F1ED] text-[#0E3A2F] flex items-center justify-center mb-3">
              <Mail className="h-6 w-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#12231E] tracking-tight">
              Forgot Password?
            </h1>
            <p className="text-[#5A6B65] text-sm mt-1.5">
              Enter your account email and we&apos;ll send a secure link to reset your password.
            </p>
          </div>

          {submittedMsg ? (
            <div className="rounded-2xl bg-[#E6F1ED] border border-[#0E3A2F]/15 p-5 text-center space-y-3">
              <CheckCircle2 className="h-8 w-8 text-[#1D7A57] mx-auto" />
              <p className="text-sm font-semibold text-[#12231E]">{submittedMsg}</p>
              <p className="text-xs text-[#5A6B65]">
                Please check your inbox and spam folder. Reset links stay active for 60 minutes.
              </p>
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#0E3A2F] text-white text-xs font-bold uppercase tracking-wider mt-2 hover:bg-[#0A2B23] transition-colors"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3.5 rounded-2xl bg-[#F8EAE8] border border-[#D9534F]/30 text-[#C94A3D] text-xs font-semibold text-center">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#12231E] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-[#E7E5DF] bg-[#F8F7F4] px-4 py-3.5 text-sm text-[#12231E] outline-none focus:bg-white focus:ring-2 focus:ring-[#0E3A2F]/15 focus:border-[#0E3A2F] transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 rounded-full flex items-center justify-center gap-2 bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold tracking-wider uppercase transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Send Reset Link"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
