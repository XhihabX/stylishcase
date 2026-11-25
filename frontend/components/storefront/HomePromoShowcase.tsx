"use client";

import Link from "next/link";
import { getImageUrl } from "@/lib/utils";

interface PromoShowcaseProps {
  showcaseType?: "cases" | "accessories" | "panjabi" | "wallet";
  title?: string;
  subtitle?: string;
  body?: string;
  tagline?: string;
  leftImage?: string;
  rightImage?: string;
  leftButtonText?: string;
  leftButtonUrl?: string;
  rightButtonText?: string;
  rightButtonUrl?: string;
}

export default function HomePromoShowcase({
  showcaseType = "cases",
  title,
  subtitle,
  body,
  tagline,
  leftImage,
  rightImage,
  leftButtonText,
  leftButtonUrl,
  rightButtonText,
  rightButtonUrl,
}: PromoShowcaseProps) {
  const isAccessories = showcaseType === "accessories" || showcaseType === "wallet" || 
    (leftButtonUrl && (leftButtonUrl.includes("accessories") || leftButtonUrl.includes("wallet"))) || 
    (title && (title.toLowerCase().includes("accessories") || title.toLowerCase().includes("wallet")));

  const defaultTitle = isAccessories ? "EXCLUSIVE ACCESSORIES" : "STYLISH CASE";
  const defaultSubtitle = isAccessories ? "CRAFTED WITH PRECISION" : "WHERE STYLE MEETS ULTIMATE PROTECTION.";
  const defaultBody = isAccessories 
    ? "ELEVATE YOUR EVERYDAY ESSENTIALS WITH OUR PREMIUM CHARGERS, TEMPERED GLASS, AND PHONE ACCESSORIES." 
    : "WE BELIEVE A PHONE CASE IS MORE THAN JUST PROTECTION—IT'S ABOUT STYLE, QUALITY, AND CONFIDENCE. THAT'S WHY WE CAREFULLY CRAFT PREMIUM COVERS FOR EVERY LATEST SMARTPHONE.";
  const defaultTagline = isAccessories ? "CERTIFIED QUALITY. TIMELESS DURABILITY." : "YOUR STYLE. YOUR CASE. OUR COMMITMENT.";
  const defaultLeftBtnText = isAccessories ? "Shop Accessories" : "Explore Cases";
  const defaultLeftBtnUrl = isAccessories ? "/products?category=accessories" : "/products?category=iphone-case";
  const defaultRightBtnText = isAccessories ? "BUY NOW" : "ORDER NOW";
  const defaultRightBtnUrl = isAccessories ? "/products?category=accessories" : "/products?category=iphone-case";
  const defaultLeftImg = isAccessories ? "/brand_samsung_banner.jpg" : "/brand_hero_stylish_case.jpg";
  const defaultRightImg = isAccessories ? "/brand_case_lineup.jpg" : "/brand_case_lineup.jpg";

  const displayTitle = (title && title.trim() !== "") ? title : defaultTitle;
  const displaySubtitle = (subtitle && subtitle.trim() !== "") ? subtitle : defaultSubtitle;
  const displayBody = (body && body.trim() !== "") ? body : defaultBody;
  const displayTagline = (tagline && tagline.trim() !== "") ? tagline : defaultTagline;
  const displayLeftBtnText = (leftButtonText && leftButtonText.trim() !== "") ? leftButtonText : defaultLeftBtnText;
  const displayLeftBtnUrl = (leftButtonUrl && leftButtonUrl.trim() !== "") ? leftButtonUrl : defaultLeftBtnUrl;
  const displayRightBtnText = (rightButtonText && rightButtonText.trim() !== "") ? rightButtonText : defaultRightBtnText;
  const displayRightBtnUrl = (rightButtonUrl && rightButtonUrl.trim() !== "") ? rightButtonUrl : defaultRightBtnUrl;

  const resolvedLeftImage = leftImage && leftImage.trim() !== "" ? getImageUrl(leftImage) : defaultLeftImg;
  const resolvedRightImage = rightImage && rightImage.trim() !== "" ? getImageUrl(rightImage) : defaultRightImg;

  return (
    <section className="w-full max-w-[1440px] mx-auto my-12 px-4 sm:px-6 lg:px-8">
      {/* Unified Container Card */}
      <div className="w-full rounded-3xl border-2 border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden bg-white dark:bg-[#0b1329] grid grid-cols-1 lg:grid-cols-12 items-stretch">
        
        {/* ── LEFT COLUMN: Image Flush to Left Edge (Zero Margin/Padding) ── */}
        <div className="lg:col-span-4 relative overflow-hidden group min-h-[300px] lg:min-h-[440px] bg-slate-900 flex flex-col justify-end p-0 m-0">
          <img
            src={resolvedLeftImage}
            alt="Stylish Case Collection"
            className="absolute inset-0 w-full h-full object-contain lg:object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
            onError={(e) => {
              (e.target as HTMLImageElement).src = defaultLeftImg;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
          
          <div className="relative z-10 p-6 sm:p-8 space-y-3">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full bg-white/20 text-white backdrop-blur-md border border-white/30">
              {isAccessories ? "Fast Charging & Sound" : "Drop-Tested Protection"}
            </span>
            <h3 className="text-2xl font-serif font-bold text-white tracking-wide leading-tight">
              {isAccessories ? "Premium Accessories" : "Luxury Case Collection"}
            </h3>
            <p className="text-xs text-slate-200 line-clamp-2">
              {isAccessories ? "Crafted for durability and maximum charging efficiency." : "Engineered with military-grade shockproof borders and crystal clear backplates."}
            </p>
            {displayLeftBtnText && (
              <Link
                href={displayLeftBtnUrl}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 px-5 py-2.5 rounded-xl transition-all"
              >
                {displayLeftBtnText} →
              </Link>
            )}
          </div>
        </div>

        {/* ── CENTER COLUMN: Structured Typography Content Area ── */}
        <div className="lg:col-span-4 bg-white dark:bg-[#0b1329] p-8 sm:p-12 flex flex-col items-center justify-center text-center relative border-y lg:border-y-0 lg:border-x border-slate-200 dark:border-slate-800">
          {/* Top Decorative Ambient Bar */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-1 bg-gradient-to-r from-amber-400 via-indigo-500 to-amber-400 rounded-full" />
          
          <div className="space-y-6 max-w-md mx-auto my-auto py-4">
            <div>
              <h2 className="text-3xl sm:text-4xl font-black text-[#050315] dark:text-white tracking-widest font-sans uppercase">
                {displayTitle}
              </h2>
              <p className="text-xs sm:text-sm font-extrabold text-slate-600 dark:text-indigo-400 tracking-[0.2em] uppercase mt-2">
                {displaySubtitle}
              </p>
            </div>

            <div className="w-12 h-0.5 bg-slate-300 dark:bg-slate-700 mx-auto" />

            <p className="text-xs sm:text-sm font-semibold leading-relaxed text-slate-700 dark:text-slate-300 tracking-wide uppercase">
              {displayBody}
            </p>

            <div className="w-12 h-0.5 bg-slate-300 dark:bg-slate-700 mx-auto" />

            <p className="text-xs sm:text-sm font-black text-[#050315] dark:text-white tracking-wider uppercase">
              {displayTagline}
            </p>
          </div>
        </div>

        {/* ── RIGHT COLUMN: Image Flush to Right Edge (Zero Margin/Padding) ── */}
        <div className="lg:col-span-4 relative overflow-hidden group min-h-[300px] lg:min-h-[440px] bg-slate-900 flex flex-col justify-end p-0 m-0">
          <img
            src={resolvedRightImage}
            alt="Stylish Case Campaign Banner"
            className="absolute inset-0 w-full h-full object-contain lg:object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
            onError={(e) => {
              (e.target as HTMLImageElement).src = defaultRightImg;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

          <div className="relative z-10 p-6 sm:p-8 flex flex-col items-start space-y-3">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full bg-red-600 text-white shadow-lg shadow-red-600/30">
              Limited Edition
            </span>
            <h3 className="text-2xl font-serif font-bold text-white tracking-wide">
              {isAccessories ? "Accessories Edition" : "Camera & Shock Guard"}
            </h3>
            <p className="text-xs text-slate-200 line-clamp-2">
              {isAccessories ? "Slim, durable, and refined for your daily setup." : "Engineered with shock-absorbent edges and tactile metal buttons."}
            </p>
            {displayRightBtnText && (
              <Link
                href={displayRightBtnUrl}
                className="inline-flex items-center justify-center text-xs font-black uppercase tracking-wider text-black bg-white hover:bg-slate-100 px-6 py-3 rounded-xl shadow-xl transition-all"
              >
                {displayRightBtnText}
              </Link>
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
