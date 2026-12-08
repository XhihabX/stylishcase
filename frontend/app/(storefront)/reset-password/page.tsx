"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { storefrontApi } from "@/lib/api/storefront";
import { ChevronLeft, Lock, Loader2, CheckCircle2, Eye, EyeOff } from "lucide-react";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") || "";
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await storefrontApi.resetPassword({
        email: email.trim(),
        token: token.trim(),
        password,
        password_confirmation: confirmPassword,
      });
      setSuccessMsg(res?.message || "Your password has been reset successfully.");
    } catch (err: any) {
      const errs = err.response?.data?.errors;
      const firstErr = errs ? (Object.values(errs).flat()[0] as string) : null;
      setError(firstErr || err.response?.data?.message || "Unable to reset password.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const fc =
    "w-full rounded-2xl border border-[#E7E5DF] bg-[#F8F7F4] px-4 py-3.5 text-sm text-[#12231E] outline-none focus:bg-white focus:ring-2 focus:ring-[#0E3A2F]/15 focus:border-[#0E3A2F] transition-all";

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
            <div className="h-12 w-12 rounded-2xl bg-[#0E3A2F] text-[#D6E2C5] flex items-center justify-center mb-3">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#12231E] tracking-tight">
              Set New Password
            </h1>
            <p className="text-[#5A6B65] text-sm mt-1">
              Choose a strong password (8+ chars with upper, lower, number &amp; symbol).
            </p>
          </div>

          {successMsg ? (
            <div className="rounded-2xl bg-[#E6F1ED] border border-[#0E3A2F]/15 p-5 text-center space-y-3">
              <CheckCircle2 className="h-8 w-8 text-[#1D7A57] mx-auto" />
              <p className="text-sm font-semibold text-[#12231E]">{successMsg}</p>
              <Link
                href="/login"
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#0E3A2F] text-white text-xs font-bold uppercase tracking-wider mt-2 hover:bg-[#0A2B23] transition-colors"
              >
                Sign In Now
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
                <label className="block text-xs font-semibold text-[#12231E] mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={fc}
                  placeholder="you@example.com"
                />
              </div>

              {!initialToken && (
                <div>
                  <label className="block text-xs font-semibold text-[#12231E] mb-1">Reset Token</label>
                  <input
                    type="text"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    className={`${fc} font-mono text-xs`}
                    placeholder="Paste reset token from email"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#12231E] mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${fc} pr-12`}
                    placeholder="New strong password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5A6B65] hover:text-[#12231E] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#12231E] mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={fc}
                  placeholder="Re-enter new password"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 rounded-full flex items-center justify-center gap-2 bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold tracking-wider uppercase transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Reset Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F]" />
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
