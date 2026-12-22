"use client";

import React from "react";

export const PASTEL_MEDALLION_CLASSES = [
  "bg-gradient-to-br from-[#E2F2EC] via-[#F2F9F6] to-[#CBE5DC] text-[#0E3A2F]",
  "bg-gradient-to-br from-[#FCEAE6] via-[#FFF6F4] to-[#F5D4CC] text-[#7D2E28]",
  "bg-gradient-to-br from-[#FBF0DA] via-[#FFF9EE] to-[#F2DFB8] text-[#6E4D1F]",
  "bg-gradient-to-br from-[#E4F0FA] via-[#F3F9FF] to-[#CBE0F4] text-[#1E456B]",
  "bg-gradient-to-br from-[#F4E7F8] via-[#FBF5FD] to-[#E5CEF0] text-[#5B2E73]",
  "bg-gradient-to-br from-[#F9EDE0] via-[#FFF7EF] to-[#F0D7BC] text-[#7A441D]",
];

/**
 * Sort subcategories with LATEST PHONE MODELS FIRST (highest model number descending).
 * Example: iPhone 17 -> iPhone 16 Pro Max -> iPhone 16 Pro -> iPhone 16 -> iPhone 15 -> iPhone 14 -> iPhone 13 -> iPhone 12.
 * Samsung: S25 Ultra -> S24 Ultra -> S23 Ultra -> S22 Ultra.
 * Non-numbered subcategories sort alphabetically after numbered models.
 */
export function sortSubcategoriesLatestFirst<T extends { name?: string | null; id?: number | string }>(
  list: T[]
): T[] {
  const parseRank = (rawName: string) => {
    const lower = rawName.toLowerCase();
    // Match generation numbers like "iphone 17", "16 pro", "s25", "a55", "note 20", "pixel 9"
    const numMatch = lower.match(/(?:iphone|galaxy|samsung|pixel|oneplus|xiaomi|redmi|note|fold|flip|s|a|m)?\s*(\d{1,3})\b/);
    const genNum = numMatch ? parseInt(numMatch[1], 10) : -1;

    // Tier priority within the same generation: Ultra / Pro Max > Pro > Plus > Air > Base > Mini/SE
    let tier = 2;
    if (lower.includes("pro max") || lower.includes("ultra")) tier = 5;
    else if (lower.includes("pro")) tier = 4;
    else if (lower.includes("plus") || lower.includes("+")) tier = 3;
    else if (lower.includes("air") || lower.includes("fe")) tier = 2.5;
    else if (lower.includes("mini") || lower.includes("se")) tier = 1;

    return { genNum, tier, lower };
  };

  return [...list].sort((a, b) => {
    const ra = parseRank(String(a.name || ""));
    const rb = parseRank(String(b.name || ""));

    // Numbered models always come before non-numbered categories, highest number first
    if (ra.genNum !== rb.genNum) {
      return rb.genNum - ra.genNum;
    }
    if (ra.tier !== rb.tier) {
      return rb.tier - ra.tier;
    }
    return ra.lower.localeCompare(rb.lower);
  });
}

/**
 * Resolve a realistic studio phone-model image for a category/subcategory medallion.
 * Priority:
 *  1) Admin custom uploaded category image_url
 *  2) Matching studio phone-model photo in /models/*.jpg (iPhone 12-17, Samsung S24/S25, All Cases)
 *  3) Real active product sample_image_url from that subcategory
 */
export function resolveCategoryMedallionImage(
  name: string,
  options?: { isAll?: boolean; imageUrl?: string | null; sampleImageUrl?: string | null }
): string | null {
  if (options?.imageUrl && String(options.imageUrl).trim()) {
    return options.imageUrl;
  }
  if (options?.isAll) {
    return "/models/all-cases.jpg";
  }

  const n = (name || "").toLowerCase();
  if (n.includes("iphone") || /\b1[2-7]\b/.test(n)) {
    if (/\b17\b/.test(n)) return "/models/iphone-17.jpg";
    if (/\b16\b/.test(n)) return "/models/iphone-16.jpg";
    if (/\b15\b/.test(n)) return "/models/iphone-15.jpg";
    if (/\b14\b/.test(n)) return "/models/iphone-14.jpg";
    if (/\b13\b/.test(n)) return "/models/iphone-13.jpg";
    if (/\b12\b/.test(n) || /\b11\b/.test(n)) return "/models/iphone-12.jpg";
  }

  if (n.includes("samsung") || n.includes("galaxy") || /\bs2[2-5]\b/.test(n)) {
    if (/\bs25\b/.test(n)) return "/models/samsung-s25.jpg";
    if (/\bs24\b/.test(n) || /\bs23\b/.test(n) || /\bs22\b/.test(n)) return "/models/samsung-s24.jpg";
  }

  if (options?.sampleImageUrl && String(options.sampleImageUrl).trim()) {
    return options.sampleImageUrl;
  }

  return null;
}

export function CategoryMedallionIcon({
  name,
  isAll = false,
  className = "w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_2px_4px_rgba(14,58,47,0.12)]",
}: {
  name: string;
  isAll?: boolean;
  className?: string;
}) {
  const n = (name || "").toLowerCase();

  // 0. "All {Category}" collection medallion icon
  if (isAll) {
    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="7" y="7" width="13.5" height="13.5" rx="4" fill="#0E3A2F" />
        <rect x="23.5" y="7" width="13.5" height="13.5" rx="4" fill="#1E6352" />
        <rect x="7" y="23.5" width="13.5" height="13.5" rx="4" fill="#C9A25B" />
        <rect x="23.5" y="23.5" width="13.5" height="13.5" rx="4" fill="#0E3A2F" fillOpacity="0.82" />
        <circle cx="13.75" cy="13.75" r="2.2" fill="#E6F1ED" />
        <circle cx="30.25" cy="13.75" r="2.2" fill="#E6F1ED" />
        <circle cx="13.75" cy="30.25" r="2.2" fill="#FFFBEB" />
        <circle cx="30.25" cy="30.25" r="2.2" fill="#E6F1ED" />
      </svg>
    );
  }

  // 1. iPhone 17 Series — Iconic Horizontal Camera Visor Bar + "17" badge
  if (n.includes("iphone") && /\b17\b/.test(n)) {
    const label = n.includes("pro") ? "17P" : "17";
    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="11" y="4.5" width="22" height="35" rx="5.8" fill="#1E293B" stroke="#0F172A" strokeWidth="1.4" />
        <rect x="12.6" y="6.1" width="18.8" height="31.8" rx="4.5" fill="#334155" />
        {/* Full-width Horizontal Visor Camera Bar */}
        <rect x="14" y="8" width="16" height="6.8" rx="3.2" fill="#0F172A" stroke="#94A3B8" strokeWidth="0.9" />
        <circle cx="17.5" cy="11.4" r="1.8" fill="#1E293B" stroke="#CBD5E1" strokeWidth="0.9" />
        <circle cx="22" cy="11.4" r="1.8" fill="#1E293B" stroke="#CBD5E1" strokeWidth="0.9" />
        <circle cx="26.8" cy="11.4" r="1.1" fill="#FDE68A" />
        {/* MagSafe + Model Badge */}
        <circle cx="22" cy="24.8" r="5" stroke="#E2E8F0" strokeWidth="1.7" strokeOpacity="0.85" />
        <rect x="15.5" y="21.5" width="13" height="6.8" rx="3.4" fill="#0E3A2F" />
        <text x="22" y="26.5" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="800" fontFamily="Inter, Arial, sans-serif">
          {label}
        </text>
      </svg>
    );
  }

  // 2. iPhone 16 Series (Base = Vertical Pill Dual Lens | Pro = Triple Lens Titanium)
  if (n.includes("iphone") && /\b16\b/.test(n)) {
    const isPro = n.includes("pro");
    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="11" y="4.5" width="22" height="35" rx="5.8" fill={isPro ? "#C8A986" : "#3B5B8A"} stroke={isPro ? "#7C5E3B" : "#1E3A5F"} strokeWidth="1.4" />
        <rect x="12.6" y="6.1" width="18.8" height="31.8" rx="4.5" fill={isPro ? "#DBC09E" : "#4E73A8"} />
        {isPro ? (
          <>
            <rect x="14.2" y="7.8" width="10.2" height="10.2" rx="2.8" fill="#1F2937" stroke="#7C5E3B" strokeWidth="1" />
            <circle cx="17.4" cy="10.8" r="1.65" fill="#0F172A" stroke="#E2E8F0" strokeWidth="0.9" />
            <circle cx="17.4" cy="15.0" r="1.65" fill="#0F172A" stroke="#E2E8F0" strokeWidth="0.9" />
            <circle cx="21.6" cy="12.9" r="1.65" fill="#0F172A" stroke="#E2E8F0" strokeWidth="0.9" />
          </>
        ) : (
          <>
            {/* Iconic Vertical Pill Dual-Lens Camera Island */}
            <rect x="14.5" y="7.8" width="5.6" height="10.4" rx="2.8" fill="#1E293B" stroke="#CBD5E1" strokeWidth="0.9" />
            <circle cx="17.3" cy="10.6" r="1.65" fill="#0F172A" stroke="#93C5FD" strokeWidth="0.85" />
            <circle cx="17.3" cy="15.4" r="1.65" fill="#0F172A" stroke="#93C5FD" strokeWidth="0.85" />
            <circle cx="22.1" cy="13" r="1" fill="#FDE68A" />
          </>
        )}
        <circle cx="22" cy="25.5" r="5" stroke="#FFFFFF" strokeWidth="1.7" strokeOpacity="0.85" />
        <rect x="15.5" y="22.2" width="13" height="6.8" rx="3.4" fill="#0E3A2F" />
        <text x="22" y="27.2" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="800" fontFamily="Inter, Arial, sans-serif">
          {isPro ? "16P" : "16"}
        </text>
      </svg>
    );
  }

  // 3. iPhone 13 / 14 / 15 Series (Base = Diagonal Dual Lens | Pro = Triple Lens)
  const iphoneDiagMatch = n.includes("iphone") ? n.match(/\b(15|14|13)\b/) : null;
  if (iphoneDiagMatch) {
    const gen = iphoneDiagMatch[1];
    const isPro = n.includes("pro");
    const bodyColors: Record<string, [string, string, string]> = {
      "15": ["#2F5D50", "#3D7565", "#1A3A31"],
      "14": ["#5B4B8A", "#7261A8", "#3B2E63"],
      "13": ["#9B4D5A", "#B56270", "#6B2E38"],
    };
    const [fillOuter, fillInner, strokeCol] = bodyColors[gen] || ["#2F5D50", "#3D7565", "#1A3A31"];

    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="11" y="4.5" width="22" height="35" rx="5.8" fill={fillOuter} stroke={strokeCol} strokeWidth="1.4" />
        <rect x="12.6" y="6.1" width="18.8" height="31.8" rx="4.5" fill={fillInner} />
        <rect x="14.2" y="7.8" width="10" height="10" rx="2.6" fill="#1E293B" stroke="#E2E8F0" strokeWidth="0.85" strokeOpacity="0.6" />
        {isPro ? (
          <>
            <circle cx="17.2" cy="10.8" r="1.6" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.85" />
            <circle cx="17.2" cy="14.8" r="1.6" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.85" />
            <circle cx="21.4" cy="12.8" r="1.6" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.85" />
          </>
        ) : (
          <>
            {/* Iconic Diagonal Dual-Lens Layout */}
            <circle cx="17.1" cy="10.6" r="1.75" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.9" />
            <circle cx="21.3" cy="14.9" r="1.75" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.9" />
            <circle cx="21.4" cy="10.4" r="0.9" fill="#FDE68A" />
          </>
        )}
        <circle cx="22" cy="25.5" r="5" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.8" />
        <rect x="15.5" y="22.2" width="13" height="6.8" rx="3.4" fill="#12231E" />
        <text x="22" y="27.2" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="800" fontFamily="Inter, Arial, sans-serif">
          {isPro ? `${gen}P` : gen}
        </text>
      </svg>
    );
  }

  // 4. iPhone 11 / 12 Series (Vertical Dual Lens in Square Bump)
  const iphoneVertMatch = n.includes("iphone") ? n.match(/\b(12|11)\b/) : null;
  if (iphoneVertMatch) {
    const gen = iphoneVertMatch[1];
    const isPro = n.includes("pro");
    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="11" y="4.5" width="22" height="35" rx="5.8" fill="#475569" stroke="#1E293B" strokeWidth="1.4" />
        <rect x="12.6" y="6.1" width="18.8" height="31.8" rx="4.5" fill="#64748B" />
        <rect x="14.2" y="7.8" width="9.6" height="9.8" rx="2.5" fill="#1E293B" stroke="#CBD5E1" strokeWidth="0.85" strokeOpacity="0.6" />
        {/* Vertical Dual Lenses */}
        <circle cx="17.2" cy="10.6" r="1.65" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.85" />
        <circle cx="17.2" cy="14.9" r="1.65" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.85" />
        {isPro ? (
          <circle cx="21.2" cy="12.8" r="1.65" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.85" />
        ) : (
          <circle cx="21.2" cy="12.8" r="0.95" fill="#FDE68A" />
        )}
        <circle cx="22" cy="25.5" r="5" stroke="#FFFFFF" strokeWidth="1.6" strokeOpacity="0.8" />
        <rect x="15.5" y="22.2" width="13" height="6.8" rx="3.4" fill="#0E3A2F" />
        <text x="22" y="27.2" textAnchor="middle" fill="#FFFFFF" fontSize="5.4" fontWeight="800" fontFamily="Inter, Arial, sans-serif">
          {isPro ? `${gen}P` : gen}
        </text>
      </svg>
    );
  }

  // 5. Camera Lens Protectors — Rose-Gold & Gunmetal 9H Sapphire 3-Ring Cluster with Optical Glare
  if (n.includes("lens") || n.includes("camera")) {
    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6.5" y="6.5" width="31" height="31" rx="9" fill="#2A3138" stroke="#181D22" strokeWidth="1.4" />
        <rect x="8.5" y="8.5" width="27" height="27" rx="7.2" fill="#3B454F" />
        <circle cx="16.5" cy="16.5" r="5.1" fill="#D9A384" stroke="#B67B5B" strokeWidth="1" />
        <circle cx="16.5" cy="16.5" r="3.4" fill="#1C2B3A" />
        <circle cx="15.4" cy="15.3" r="1.2" fill="#7DD3FC" fillOpacity="0.9" />
        <circle cx="16.5" cy="27.5" r="5.1" fill="#D9A384" stroke="#B67B5B" strokeWidth="1" />
        <circle cx="16.5" cy="27.5" r="3.4" fill="#1C2B3A" />
        <circle cx="15.4" cy="26.3" r="1.2" fill="#7DD3FC" fillOpacity="0.9" />
        <circle cx="27.8" cy="22" r="5.1" fill="#D9A384" stroke="#B67B5B" strokeWidth="1" />
        <circle cx="27.8" cy="22" r="3.4" fill="#1C2B3A" />
        <circle cx="26.7" cy="20.8" r="1.2" fill="#7DD3FC" fillOpacity="0.9" />
        <path d="M32.5 9.5l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1 1-2.4z" fill="#FBBF24" />
      </svg>
    );
  }

  // 6. Samsung Galaxy Cases (Specific S22/S23/S24/S25 badge if present, else classic Ultra icon)
  if (n.includes("samsung") || n.includes("galaxy") || /\bs2[0-9]\b/.test(n) || n.includes("android") || n.includes("oneplus") || n.includes("pixel")) {
    const sMatch = n.match(/\b(s2[0-9]|a\d{2})\b/i);
    const badge = sMatch ? sMatch[1].toUpperCase() : null;
    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="11.5" y="4.5" width="21" height="35" rx="5" fill="#0E3A2F" stroke="#08251E" strokeWidth="1.4" />
        <rect x="13" y="6" width="18" height="32" rx="3.8" fill="#145041" />
        <path d="M33.2 13.5v4.5M33.2 20v3" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="17" cy="10.2" r="2.1" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.1" />
        <circle cx="16.5" cy="9.8" r="0.7" fill="#38BDF8" />
        <circle cx="17" cy="15.4" r="2.1" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.1" />
        <circle cx="16.5" cy="15" r="0.7" fill="#38BDF8" />
        <circle cx="17" cy="20.6" r="2.1" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.1" />
        <circle cx="16.5" cy="20.2" r="0.7" fill="#38BDF8" />
        <circle cx="21.8" cy="12.8" r="1.2" fill="#FDE68A" />
        <circle cx="21.8" cy="17.8" r="1.2" fill="#94A3B8" />
        <circle cx="22" cy="28" r="5" stroke="#E8D5B5" strokeWidth="1.9" fill="#0E3A2F" fillOpacity="0.4" />
        {badge ? (
          <>
            <rect x="15" y="24.6" width="14" height="6.8" rx="3.4" fill="#FBF0DA" />
            <text x="22" y="29.6" textAnchor="middle" fill="#0E3A2F" fontSize="5.2" fontWeight="800" fontFamily="Inter, Arial, sans-serif">
              {badge}
            </text>
          </>
        ) : (
          <path d="M22 34.4v2" stroke="#E8D5B5" strokeWidth="1.8" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  // 7. Fast Chargers & Cables
  if (n.includes("charger") || n.includes("cable") || n.includes("adapter") || n.includes("power") || n.includes("gan")) {
    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="17" y="5" width="2.6" height="6.5" rx="1" fill="#94A3B8" stroke="#64748B" strokeWidth="0.9" />
        <rect x="24.4" y="5" width="2.6" height="6.5" rx="1" fill="#94A3B8" stroke="#64748B" strokeWidth="0.9" />
        <rect x="12.5" y="11" width="19" height="17" rx="4.5" fill="#FFFFFF" stroke="#0E3A2F" strokeWidth="1.5" />
        <rect x="14.5" y="13" width="15" height="13" rx="3" fill="#F4F3EF" />
        <path d="M23.5 14.5l-4.8 6h3.4l-1.5 5 5-6.2h-3.4l1.3-4.8z" fill="#F59E0B" stroke="#B45309" strokeWidth="0.8" strokeLinejoin="round" />
        <path d="M22 28v4.5c0 3.2-2.5 5.4-5.7 5.4-3.2 0-5.5-2.1-5.5-5.3v-8" stroke="#0E3A2F" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="9" y="20.5" width="3.6" height="4.8" rx="1.2" fill="#E6F1ED" stroke="#0E3A2F" strokeWidth="1.4" />
      </svg>
    );
  }

  // 8. Tempered Glass Screen Protectors
  if (n.includes("glass") || n.includes("screen") || n.includes("protector") || n.includes("tempered")) {
    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="16.5" y="5.5" width="19" height="30.5" rx="4.2" fill="#1E293B" stroke="#0F172A" strokeWidth="1.3" />
        <rect x="23" y="8.2" width="6" height="1.5" rx="0.75" fill="#475569" />
        <rect x="8.5" y="10" width="19.5" height="29" rx="4.2" fill="#E0F2FE" fillOpacity="0.92" stroke="#0284C7" strokeWidth="1.5" />
        <path d="M12.5 21.5l8-8M13.5 27.8l10-10" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M12.5 21.5l8-8" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
        <path d="M30.5 23.5l5.2 2v4c0 3.3-2.2 5.9-5.2 7.1-3-1.2-5.2-3.8-5.2-7.1v-4l5.2-2z" fill="#10B981" stroke="#065F46" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M28.3 29.8l1.6 1.6 3.1-3.2" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // 9. Accessories
  if (n.includes("accessor") || n.includes("audio") || n.includes("airpod") || n.includes("earbud") || n.includes("watch") || n.includes("gadget")) {
    return (
      <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="8" width="17" height="17.5" rx="6" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" />
        <path d="M6.5 15.5h16" stroke="#CBD5E1" strokeWidth="1.4" />
        <circle cx="14.5" cy="20" r="1.5" fill="#10B981" />
        <rect x="19" y="17.5" width="18.5" height="19.5" rx="4.2" fill="#B86B43" stroke="#7C3F21" strokeWidth="1.4" />
        <path d="M19.4 23.5h17.7" stroke="#7C3F21" strokeWidth="1.4" />
        <path d="M25.5 23.5a2.8 2.8 0 0 0 5.6 0" fill="#FDE68A" stroke="#7C3F21" strokeWidth="1.2" />
        <circle cx="28.3" cy="31" r="2.2" stroke="#FDE68A" strokeOpacity="0.85" strokeWidth="1.3" />
      </svg>
    );
  }

  // 10. Default / General iPhone Cases — Warm Desert Sand MagSafe Case + Triple-Lens Island
  return (
    <svg className={className} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="11" y="4.5" width="22" height="35" rx="5.8" fill="#D5B895" stroke="#8C6D46" strokeWidth="1.4" />
      <rect x="12.6" y="6.1" width="18.8" height="31.8" rx="4.5" fill="#E3CCA9" />
      <rect x="14.2" y="7.8" width="10.2" height="10.2" rx="2.8" fill="#2A3138" stroke="#8C6D46" strokeWidth="1.1" />
      <circle cx="17.4" cy="10.9" r="1.65" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.9" />
      <circle cx="17.4" cy="15.1" r="1.65" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.9" />
      <circle cx="21.6" cy="13" r="1.65" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.9" />
      <circle cx="21.7" cy="9.9" r="0.85" fill="#FDE68A" />
      <circle cx="22" cy="26.2" r="5.2" stroke="#FFFFFF" strokeWidth="2.1" fill="#D5B895" fillOpacity="0.3" />
      <path d="M22 32.8v2.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
