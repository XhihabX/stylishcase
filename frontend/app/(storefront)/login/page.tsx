"use client";

import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth";
import { ChevronLeft, Loader2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login: customerLogin } = useCustomerAuth();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await customerLogin(data.email, data.password);
    } catch (e: any) {
      setError(e.response?.data?.message || "Invalid email or password.");
      setIsSubmitting(false);
    }
  };

  const fc = "w-full rounded-2xl border border-[#C7C2F5] bg-white px-5 py-4 text-sm text-[#050315] outline-none focus:ring-2 focus:ring-[#050315]/20 focus:border-[#050315] transition-all placeholder:text-[#57547A]/60";
  const fcErr = "w-full rounded-2xl border border-red-400 bg-red-50 px-5 py-4 text-sm text-[#050315] outline-none focus:ring-2 focus:ring-red-300 transition-all placeholder:text-red-300";

  return (
    <div className="min-h-screen bg-[#F5F4FF] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        {/* Back link */}
        <Link href="/" className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase text-[#57547A] hover:text-[#050315] transition-colors mb-10">
          <ChevronLeft className="h-3.5 w-3.5" /> Back to Shop
        </Link>

        {/* Card */}
        <div className="bg-white rounded-3xl border border-[#C7C2F5] shadow-[0_4px_40px_rgba(5,3,21,0.06)] p-8 sm:p-10">

          {/* Logo / Brand */}
          <div className="flex justify-center mb-8">
            <img src="/logo.png" alt="Logo" className="h-14 w-auto object-contain" onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#050315] mb-1 tracking-tight text-center uppercase font-serif-brand">
            Welcome Back
          </h1>
          <p className="text-[#57547A] text-sm text-center mb-8">Sign in to your account to continue</p>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input {...register("email")} type="email" className={errors.email ? fcErr : fc} placeholder="Email Address" />
              {errors.email && <p className="text-red-500 text-xs mt-1.5 ml-1 font-medium">{errors.email.message}</p>}
            </div>

            <div>
              <div className="relative">
                <input {...register("password")} type={showPass ? "text" : "password"} className={`${errors.password ? fcErr : fc} pr-12`} placeholder="Password" />
                <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#57547A] hover:text-[#050315] transition-colors">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1.5 ml-1 font-medium">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-14 rounded-2xl flex items-center justify-center gap-3 bg-[#050315] text-[#DEDCFF] text-xs font-extrabold tracking-[0.2em] uppercase hover:bg-[#57547A] transition-all shadow-md disabled:opacity-50 mt-2"
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Log In"}
            </button>
          </form>

          <p className="text-center text-[#57547A] mt-8 text-sm">
            Don't have an account?{" "}
            <Link href="/register" className="font-bold text-[#050315] hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
