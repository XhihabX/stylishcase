"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/lib/hooks/useAuth";
import { Eye, EyeOff, Sparkles, Loader2, AlertCircle } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function AdminLoginPage() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setApiError(null);
    try {
      await login(data.email, data.password);
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { message?: string; errors?: { email?: string[] } } };
      };
      setApiError(
        err?.response?.data?.errors?.email?.[0] ||
          err?.response?.data?.message ||
          "Login failed. Please try again."
      );
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-indigo-950 via-violet-950 to-purple-950 p-12 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -left-40 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl" />
          <div className="absolute top-1/2 -right-20 w-96 h-96 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="absolute -bottom-20 left-1/4 w-72 h-72 rounded-full bg-purple-500/10 blur-3xl" />
        </div>

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative">
          <div className="flex items-center gap-3 mb-12">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 shadow-xl">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-lg font-bold text-white">Stylish Case BD</p>
              <p className="text-xs text-indigo-300/70">E-commerce Admin Portal</p>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Complete control over your accessories business
          </h1>
          <p className="text-indigo-200/70 text-lg leading-relaxed">
            From inventory to customer doorstep — cases, lens protectors,
            chargers, and nationwide COD fulfillment unified in one dashboard.
          </p>
        </div>

        {/* Feature pills */}
        <div className="relative space-y-3">
          {[
            "📦 Smartphone models & variant inventory tracking",
            "🛒 E-commerce storefront & nationwide COD fulfillment",
            "👥 Granular RBAC — full control over who sees what",
            "📊 Real-time dashboard with live KPIs",
          ].map((feature) => (
            <div
              key={feature}
              className="flex items-center gap-3 rounded-lg bg-white/5 border border-white/10 px-4 py-3 text-sm text-indigo-200"
            >
              {feature}
            </div>
          ))}
        </div>

        <p className="relative text-xs text-indigo-300/40">
          © 2026 Stylish Case. All rights reserved.
        </p>
      </div>

      {/* Right panel — login form */}
      <div className="flex flex-1 flex-col items-center justify-center min-h-screen py-10 px-4 sm:px-8">
        <div className="w-full max-w-[420px] my-auto">
          {/* Mobile logo */}
          <div className="flex items-center justify-center gap-3 mb-8 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg">
              <Sparkles className="h-4.5 w-4.5 text-white" />
            </div>
            <p className="text-xl font-bold text-foreground">Stylish Case BD Admin</p>
          </div>

          <div className="mb-8 text-center sm:text-left">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Sign in to your account
            </h2>
            <p className="text-muted-foreground text-sm">
              Enter your admin credentials below.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
            id="admin-login-form"
          >
            {/* API Error */}
            {apiError && (
              <div className="flex items-start gap-3 rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3">
                <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                <p className="text-sm text-destructive">{apiError}</p>
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={`w-full rounded-lg border bg-input px-4 py-3 text-sm text-foreground placeholder-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/50 focus:border-primary ${
                  errors.email ? "border-destructive" : "border-border"
                }`}
                placeholder="admin@stylishcasebd.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-destructive">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  className={`w-full rounded-lg border bg-input px-4 py-3 pr-12 text-sm text-foreground placeholder-muted-foreground outline-none transition-all focus:ring-2 focus:ring-primary/50 focus:border-primary ${
                    errors.password ? "border-destructive" : "border-border"
                  }`}
                  placeholder="••••••••"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4.5 w-4.5" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed glow-primary"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            This is the admin panel. Customers shop at{" "}
            <a
              href="/"
              className="text-primary hover:underline"
            >
              your storefront
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
