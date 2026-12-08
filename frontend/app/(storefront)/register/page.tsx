"use client";

import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth";
import { ChevronLeft, Loader2, Eye, EyeOff, Smartphone } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    phone: z
      .string()
      .regex(/^01[3-9]\d{8}$/, "Must be a valid Bangladeshi phone number (e.g. 01712345678)")
      .optional()
      .or(z.literal("")),
    password: z.string().min(8, "Password must be at least 8 characters"),
    password_confirmation: z.string().min(8, "Please confirm your password"),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Passwords don't match",
    path: ["password_confirmation"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { register: customerRegister } = useCustomerAuth();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setError(null);
    setIsSubmitting(true);
    try {
      await customerRegister({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        password: data.password,
        password_confirmation: data.password_confirmation,
      });
    } catch (e: any) {
      setError(e.response?.data?.message || "Registration failed. Please check your details.");
      setIsSubmitting(false);
    }
  };

  const fc =
    "w-full rounded-2xl border border-[#E7E5DF] bg-[#F8F7F4] px-4 py-3.5 text-sm text-[#12231E] outline-none focus:bg-white focus:ring-2 focus:ring-[#0E3A2F]/15 focus:border-[#0E3A2F] transition-all placeholder:text-[#5A6B65]/60";
  const fcErr =
    "w-full rounded-2xl border border-[#D9534F] bg-[#F8EAE8] px-4 py-3.5 text-sm text-[#12231E] outline-none focus:ring-2 focus:ring-[#D9534F]/20 transition-all placeholder:text-[#D9534F]/60";

  return (
    <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center px-4 py-14 pb-28 md:pb-16">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6B65] hover:text-[#0E3A2F] transition-colors mb-7"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Shop
        </Link>

        <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-[0_8px_36px_rgba(14,58,47,0.06)] p-8 sm:p-10">
          <div className="flex flex-col items-center mb-7">
            <div className="h-12 w-12 rounded-2xl bg-[#0E3A2F] text-[#D6E2C5] flex items-center justify-center mb-3 shadow-sm">
              <Smartphone className="h-6 w-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#12231E] tracking-tight text-center">
              Create Account
            </h1>
            <p className="text-[#5A6B65] text-sm text-center mt-1">
              Join Stylish Case BD for faster checkout &amp; order tracking
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 rounded-2xl bg-[#F8EAE8] border border-[#D9534F]/30 text-[#C94A3D] text-xs font-semibold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input
                {...register("name")}
                type="text"
                className={errors.name ? fcErr : fc}
                placeholder="Full Name"
              />
              {errors.name && (
                <p className="text-[#D9534F] text-xs mt-1.5 ml-1 font-medium">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div>
              <input
                {...register("email")}
                type="email"
                className={errors.email ? fcErr : fc}
                placeholder="Email Address"
              />
              {errors.email && (
                <p className="text-[#D9534F] text-xs mt-1.5 ml-1 font-medium">
                  {errors.email.message}
                </p>
              )}
            </div>
            <div>
              <input
                {...register("phone")}
                type="tel"
                className={errors.phone ? fcErr : fc}
                placeholder="Phone Number (Optional, e.g. 017...)"
              />
              {errors.phone && (
                <p className="text-[#D9534F] text-xs mt-1.5 ml-1 font-medium">
                  {errors.phone.message}
                </p>
              )}
            </div>
            <div>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPass ? "text" : "password"}
                  className={`${errors.password ? fcErr : fc} pr-12`}
                  placeholder="Password (min 8 characters)"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5A6B65] hover:text-[#12231E] transition-colors cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[#D9534F] text-xs mt-1.5 ml-1 font-medium">
                  {errors.password.message}
                </p>
              )}
            </div>
            <div>
              <input
                {...register("password_confirmation")}
                type="password"
                className={errors.password_confirmation ? fcErr : fc}
                placeholder="Confirm Password"
              />
              {errors.password_confirmation && (
                <p className="text-[#D9534F] text-xs mt-1.5 ml-1 font-medium">
                  {errors.password_confirmation.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-full flex items-center justify-center gap-2 bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold tracking-wider uppercase transition-colors shadow-sm disabled:opacity-50 mt-2 cursor-pointer"
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Create Account"}
            </button>
          </form>

          <p className="text-center text-[#5A6B65] mt-7 text-sm">
            Already have an account?{" "}
            <Link href="/login" className="font-bold text-[#0E3A2F] hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
