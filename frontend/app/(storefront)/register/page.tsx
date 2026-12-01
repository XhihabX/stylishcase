"use client";

import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth";
import { ChevronLeft, Loader2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^01[3-9]\d{8}$/, "Must be a valid Bangladeshi phone number (e.g. 01712345678)").optional().or(z.literal('')),
  password: z.string().min(8, "Password must be at least 8 characters"),
  password_confirmation: z.string().min(8, "Please confirm your password"),
}).refine((data) => data.password === data.password_confirmation, {
  message: "Passwords don't match",
  path: ["password_confirmation"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: customerRegister } = useCustomerAuth();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await customerRegister({ name: data.name, email: data.email, phone: data.phone || null, password: data.password, password_confirmation: data.password_confirmation });
    } catch (e: any) {
      setError(e.response?.data?.message || "Registration failed. Please check your details.");
      setIsSubmitting(false);
    }
  };

  const fc = "w-full rounded-2xl border border-[#E5E7EB] bg-white px-5 py-4 text-sm text-[#111111] outline-none focus:ring-2 focus:ring-[#111111]/20 focus:border-[#111111] transition-all placeholder:text-[#525252]/60";
  const fcErr = "w-full rounded-2xl border border-red-400 bg-red-50 px-5 py-4 text-sm text-[#111111] outline-none focus:ring-2 focus:ring-red-300 transition-all placeholder:text-red-300";

  return (
    <div className="min-h-screen bg-[#F8F8F8] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">

        <Link href="/" className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase text-[#525252] hover:text-[#111111] transition-colors mb-10">
          <ChevronLeft className="h-3.5 w-3.5" /> Back to Shop
        </Link>

        <div className="bg-white rounded-3xl border border-[#E5E7EB] shadow-[0_4px_40px_rgba(5,3,21,0.06)] p-8 sm:p-10">

          <div className="flex justify-center mb-8">
            <img src="/logo.png" alt="Logo" className="h-14 w-auto object-contain" onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] mb-1 tracking-tight text-center uppercase font-serif-brand">
            Create Account
          </h1>
          <p className="text-[#525252] text-sm text-center mb-8">Join us today and start shopping</p>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm font-medium text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input {...register("name")} type="text" className={errors.name ? fcErr : fc} placeholder="Full Name" />
              {errors.name && <p className="text-red-500 text-xs mt-1.5 ml-1 font-medium">{errors.name.message}</p>}
            </div>
            <div>
              <input {...register("email")} type="email" className={errors.email ? fcErr : fc} placeholder="Email Address" />
              {errors.email && <p className="text-red-500 text-xs mt-1.5 ml-1 font-medium">{errors.email.message}</p>}
            </div>
            <div>
              <input {...register("phone")} type="tel" className={errors.phone ? fcErr : fc} placeholder="Phone Number (Optional, e.g. 017...)" />
              {errors.phone && <p className="text-red-500 text-xs mt-1.5 ml-1 font-medium">{errors.phone.message}</p>}
            </div>
            <div>
              <div className="relative">
                <input {...register("password")} type={showPass ? "text" : "password"} className={`${errors.password ? fcErr : fc} pr-12`} placeholder="Password (min 8 characters)" />
                <button type="button" onClick={() => setShowPass(s => !s)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#525252] hover:text-[#111111] transition-colors">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1.5 ml-1 font-medium">{errors.password.message}</p>}
            </div>
            <div>
              <input {...register("password_confirmation")} type="password" className={errors.password_confirmation ? fcErr : fc} placeholder="Confirm Password" />
              {errors.password_confirmation && <p className="text-red-500 text-xs mt-1.5 ml-1 font-medium">{errors.password_confirmation.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-14 rounded-2xl flex items-center justify-center gap-3 bg-[#111111] text-[#F3F4F6] text-xs font-extrabold tracking-[0.2em] uppercase hover:bg-[#525252] transition-all shadow-md disabled:opacity-50 mt-2"
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Account"}
            </button>
          </form>

          <p className="text-center text-[#525252] mt-8 text-sm">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-[#111111] hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
