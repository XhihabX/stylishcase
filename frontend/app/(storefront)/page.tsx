"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo, useRef } from "react";
import {
  useStorefrontProducts,
  useStorefrontCategories,
  useStorefrontConfig,
} from "@/lib/hooks/useStorefront";
import ProductCard from "@/components/storefront/ProductCard";
import Reveal from "@/components/storefront/Reveal";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import {
  Truck,
  ShieldCheck,
  PhoneCall,
  RotateCcw,
  Smartphone,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Star,
  CheckCircle2,
  LayoutGrid,
  Tag,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Award,
  Zap,
  X,
} from "lucide-react";

const DEFAULT_HOME_CATEGORIES = [
  { id: "default-iphone", name: "iPhone Case", href: "/products?search=iPhone" },
  { id: "default-lens", name: "Lens Protector", href: "/products?search=Lens" },
  { id: "default-samsung", name: "Samsung Case", href: "/products?search=Samsung" },
  { id: "default-charger", name: "Charger", href: "/products?search=Charger" },
  { id: "default-glass", name: "Glass Protector", href: "/products?search=Glass" },
  { id: "default-accessories", name: "Accessories", href: "/products" },
];

const PASTEL_CIRCLE_CLASSES = [
  "bg-gradient-to-br from-[#E2F2EC] via-[#F2F9F6] to-[#CBE5DC] text-[#0E3A2F]",
  "bg-gradient-to-br from-[#FCEAE6] via-[#FFF6F4] to-[#F5D4CC] text-[#7D2E28]",
  "bg-gradient-to-br from-[#FBF0DA] via-[#FFF9EE] to-[#F2DFB8] text-[#6E4D1F]",
  "bg-gradient-to-br from-[#E4F0FA] via-[#F3F9FF] to-[#CBE0F4] text-[#1E456B]",
  "bg-gradient-to-br from-[#F4E7F8] via-[#FBF5FD] to-[#E5CEF0] text-[#5B2E73]",
  "bg-gradient-to-br from-[#F9EDE0] via-[#FFF7EF] to-[#F0D7BC] text-[#7A441D]",
];

const PROMO_THEME_STYLES: Record<
  string,
  { bg: string; border: string; fadeFrom: string; kickerColor: string }
> = {
  sage: {
    bg: "bg-[#E4ECDC]",
    border: "border-[#D7E3CC]",
    fadeFrom: "from-[#E4ECDC]",
    kickerColor: "text-[#3B5B4A]",
  },
  sand: {
    bg: "bg-[#EFE8DC]",
    border: "border-[#E4DACA]",
    fadeFrom: "from-[#EFE8DC]",
    kickerColor: "text-[#6E5634]",
  },
  mist: {
    bg: "bg-[#DDEAF0]",
    border: "border-[#CCE0E9]",
    fadeFrom: "from-[#DDEAF0]",
    kickerColor: "text-[#2C556B]",
  },
  mint: {
    bg: "bg-[#E6F1ED]",
    border: "border-[#D3E5DF]",
    fadeFrom: "from-[#E6F1ED]",
    kickerColor: "text-[#0E3A2F]",
  },
  blush: {
    bg: "bg-[#F8EAE8]",
    border: "border-[#EDD6D3]",
    fadeFrom: "from-[#F8EAE8]",
    kickerColor: "text-[#7D2E28]",
  },
};

const DEFAULT_MODEL_CHIPS = [
  "iPhone 16 Pro",
  "Samsung S24",
  "MagSafe",
  "Lens Protector",
  "GaN Charger",
];

const DEFAULT_REVIEWS = [
  {
    id: 1,
    name: "Tanvir Ahmed",
    location: "Dhaka",
    rating: 5,
    comment:
      "The phone case quality is top-notch! Fits my iPhone snugly, buttons feel clicky, and the raised camera bezel protects the lenses perfectly.",
    verified: true,
  },
  {
    id: 2,
    name: "Mahmudul Hasan",
    location: "Chittagong",
    rating: 5,
    comment:
      "Received delivery within 24 hours in Chittagong via Cash on Delivery! Packaging and MagSafe grip exceeded expectations.",
    verified: true,
  },
  {
    id: 3,
    name: "Sabbir Hossain",
    location: "Sylhet",
    rating: 5,
    comment:
      "Ordered a shockproof case and 9H lens protector together. Exact model fit and genuine finish. Will definitely order again!",
    verified: true,
  },
  {
    id: 4,
    name: "Ariful Islam",
    location: "Rajshahi",
    rating: 5,
    comment:
      "Very responsive support and hassle-free COD checkout with doorstep inspection. The case looks even better in hand than photos.",
    verified: true,
  },
];

function resolveLocalOrStorageImg(src: string | undefined | null, fallback: string): string {
  const s = (src || "").trim();
  if (!s) return fallback;
  if (s.startsWith("/") && !s.startsWith("/storage")) return s;
  return getImageUrl(s);
}

function TrustIcon({ icon }: { icon: string }) {
  const cls = "h-[18px] w-[18px] lg:h-5 lg:w-5 stroke-[1.75]";
  switch (icon) {
    case "rotate":
      return <RotateCcw className={cls} />;
    case "shield":
      return <ShieldCheck className={cls} />;
    case "phone":
      return <PhoneCall className={cls} />;
    case "sparkles":
      return <Sparkles className={cls} />;
    case "award":
      return <Award className={cls} />;
    default:
      return <Truck className={cls} />;
  }
}

function CategoryLineIcon({ name }: { name: string }) {
  const n = (name || "").toLowerCase();
  const cls = "w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_2px_4px_rgba(14,58,47,0.12)]";

  // 1. Camera Lens Protectors — Rose-Gold & Gunmetal 9H Sapphire 3-Ring Cluster with Optical Glare
  if (n.includes("lens") || n.includes("camera")) {
    return (
      <svg className={cls} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6.5" y="6.5" width="31" height="31" rx="9" fill="#2A3138" stroke="#181D22" strokeWidth="1.4" />
        <rect x="8.5" y="8.5" width="27" height="27" rx="7.2" fill="#3B454F" />
        {/* Top-left sapphire lens */}
        <circle cx="16.5" cy="16.5" r="5.1" fill="#D9A384" stroke="#B67B5B" strokeWidth="1" />
        <circle cx="16.5" cy="16.5" r="3.4" fill="#1C2B3A" />
        <circle cx="15.4" cy="15.3" r="1.2" fill="#7DD3FC" fillOpacity="0.9" />
        {/* Bottom-left sapphire lens */}
        <circle cx="16.5" cy="27.5" r="5.1" fill="#D9A384" stroke="#B67B5B" strokeWidth="1" />
        <circle cx="16.5" cy="27.5" r="3.4" fill="#1C2B3A" />
        <circle cx="15.4" cy="26.3" r="1.2" fill="#7DD3FC" fillOpacity="0.9" />
        {/* Right-center sapphire lens */}
        <circle cx="27.8" cy="22" r="5.1" fill="#D9A384" stroke="#B67B5B" strokeWidth="1" />
        <circle cx="27.8" cy="22" r="3.4" fill="#1C2B3A" />
        <circle cx="26.7" cy="20.8" r="1.2" fill="#7DD3FC" fillOpacity="0.9" />
        {/* Golden Sparkle */}
        <path d="M32.5 9.5l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1 1-2.4z" fill="#FBBF24" />
      </svg>
    );
  }

  // 2. Samsung Galaxy Cases — Deep Forest Pine & Titanium Galaxy Ultra with Vertical 4-Lens + MagSafe
  if (n.includes("samsung") || n.includes("galaxy") || n.includes("android") || n.includes("oneplus") || n.includes("pixel")) {
    return (
      <svg className={cls} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="11.5" y="4.5" width="21" height="35" rx="5" fill="#0E3A2F" stroke="#08251E" strokeWidth="1.4" />
        <rect x="13" y="6" width="18" height="32" rx="3.8" fill="#145041" />
        {/* Metallic side buttons */}
        <path d="M33.2 13.5v4.5M33.2 20v3" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
        {/* Vertical 3 Galaxy Ultra Lenses */}
        <circle cx="17" cy="10.2" r="2.1" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.1" />
        <circle cx="16.5" cy="9.8" r="0.7" fill="#38BDF8" />
        <circle cx="17" cy="15.4" r="2.1" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.1" />
        <circle cx="16.5" cy="15" r="0.7" fill="#38BDF8" />
        <circle cx="17" cy="20.6" r="2.1" fill="#1E293B" stroke="#CBD5E1" strokeWidth="1.1" />
        <circle cx="16.5" cy="20.2" r="0.7" fill="#38BDF8" />
        {/* Flash + Laser AF */}
        <circle cx="21.8" cy="12.8" r="1.2" fill="#FDE68A" />
        <circle cx="21.8" cy="17.8" r="1.2" fill="#94A3B8" />
        {/* Champagne Gold MagSafe Ring */}
        <circle cx="22" cy="28" r="5" stroke="#E8D5B5" strokeWidth="1.9" fill="#0E3A2F" fillOpacity="0.4" />
        <path d="M22 34.4v2" stroke="#E8D5B5" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // 3. Fast Chargers & Cables — Pearl White GaN Adapter + Glowing Amber Bolt + Pine Braided Cable
  if (n.includes("charger") || n.includes("cable") || n.includes("adapter") || n.includes("power") || n.includes("gan")) {
    return (
      <svg className={cls} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Metallic Plug Prongs */}
        <rect x="17" y="5" width="2.6" height="6.5" rx="1" fill="#94A3B8" stroke="#64748B" strokeWidth="0.9" />
        <rect x="24.4" y="5" width="2.6" height="6.5" rx="1" fill="#94A3B8" stroke="#64748B" strokeWidth="0.9" />
        {/* Pearl White GaN Brick */}
        <rect x="12.5" y="11" width="19" height="17" rx="4.5" fill="#FFFFFF" stroke="#0E3A2F" strokeWidth="1.5" />
        <rect x="14.5" y="13" width="15" height="13" rx="3" fill="#F4F3EF" />
        {/* Glowing Amber Lightning Bolt */}
        <path d="M23.5 14.5l-4.8 6h3.4l-1.5 5 5-6.2h-3.4l1.3-4.8z" fill="#F59E0B" stroke="#B45309" strokeWidth="0.8" strokeLinejoin="round" />
        {/* Forest Pine Braided Cable */}
        <path d="M22 28v4.5c0 3.2-2.5 5.4-5.7 5.4-3.2 0-5.5-2.1-5.5-5.3v-8" stroke="#0E3A2F" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="9" y="20.5" width="3.6" height="4.8" rx="1.2" fill="#E6F1ED" stroke="#0E3A2F" strokeWidth="1.4" />
      </svg>
    );
  }

  // 4. Tempered Glass Screen Protectors — Sky-Blue Crystal Shield over Midnight Phone + Emerald 9H Check
  if (n.includes("glass") || n.includes("screen") || n.includes("protector") || n.includes("tempered")) {
    return (
      <svg className={cls} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Midnight Phone Underlayer */}
        <rect x="16.5" y="5.5" width="19" height="30.5" rx="4.2" fill="#1E293B" stroke="#0F172A" strokeWidth="1.3" />
        <rect x="23" y="8.2" width="6" height="1.5" rx="0.75" fill="#475569" />
        {/* Crystal Sky-Blue Tempered Glass Layer */}
        <rect x="8.5" y="10" width="19.5" height="29" rx="4.2" fill="#E0F2FE" fillOpacity="0.92" stroke="#0284C7" strokeWidth="1.5" />
        {/* Specular White Glass Glare */}
        <path d="M12.5 21.5l8-8M13.5 27.8l10-10" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M12.5 21.5l8-8" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
        {/* Emerald 9H Protection Shield */}
        <path d="M30.5 23.5l5.2 2v4c0 3.3-2.2 5.9-5.2 7.1-3-1.2-5.2-3.8-5.2-7.1v-4l5.2-2z" fill="#10B981" stroke="#065F46" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M28.3 29.8l1.6 1.6 3.1-3.2" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // 5. Accessories — Cream Wireless Earbuds Case + Warm Cognac Leather MagSafe Wallet
  if (n.includes("accessor") || n.includes("audio") || n.includes("airpod") || n.includes("earbud") || n.includes("watch") || n.includes("gadget")) {
    return (
      <svg className={cls} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Cream Wireless Earbuds Case */}
        <rect x="6" y="8" width="17" height="17.5" rx="6" fill="#FFFFFF" stroke="#475569" strokeWidth="1.4" />
        <path d="M6.5 15.5h16" stroke="#CBD5E1" strokeWidth="1.4" />
        <circle cx="14.5" cy="20" r="1.5" fill="#10B981" />
        {/* Warm Cognac Leather MagSafe Wallet */}
        <rect x="19" y="17.5" width="18.5" height="19.5" rx="4.2" fill="#B86B43" stroke="#7C3F21" strokeWidth="1.4" />
        <path d="M19.4 23.5h17.7" stroke="#7C3F21" strokeWidth="1.4" />
        <path d="M25.5 23.5a2.8 2.8 0 0 0 5.6 0" fill="#FDE68A" stroke="#7C3F21" strokeWidth="1.2" />
        <circle cx="28.3" cy="31" r="2.2" stroke="#FDE68A" strokeOpacity="0.85" strokeWidth="1.3" />
      </svg>
    );
  }

  // 6. Default / iPhone Cases — Warm Desert Sand MagSafe Case + Glossy Triple-Lens Island
  return (
    <svg className={cls} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="11" y="4.5" width="22" height="35" rx="5.8" fill="#D5B895" stroke="#8C6D46" strokeWidth="1.4" />
      <rect x="12.6" y="6.1" width="18.8" height="31.8" rx="4.5" fill="#E3CCA9" />
      {/* Square Triple-Camera Island */}
      <rect x="14.2" y="7.8" width="10.2" height="10.2" rx="2.8" fill="#2A3138" stroke="#8C6D46" strokeWidth="1.1" />
      <circle cx="17.4" cy="10.9" r="1.65" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.9" />
      <circle cx="17.4" cy="15.1" r="1.65" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.9" />
      <circle cx="21.6" cy="13" r="1.65" fill="#0F172A" stroke="#CBD5E1" strokeWidth="0.9" />
      <circle cx="21.7" cy="9.9" r="0.85" fill="#FDE68A" />
      {/* Pearl White MagSafe Ring */}
      <circle cx="22" cy="26.2" r="5.2" stroke="#FFFFFF" strokeWidth="2.1" fill="#D5B895" fillOpacity="0.3" />
      <path d="M22 32.8v2.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function StorefrontHomePage() {
  const router = useRouter();
  const { data: sfData, isLoading } = useStorefrontProducts();
  const { data: sfCategories } = useStorefrontCategories();
  const { data: sfConfig } = useStorefrontConfig();

  const [activeSlide, setActiveSlide] = useState(0);
  const [showcaseIndex, setShowcaseIndex] = useState(0);
  const [showcasePaused, setShowcasePaused] = useState(false);
  const [finderQuery, setFinderQuery] = useState("");
  const [finderFocused, setFinderFocused] = useState(false);
  const [reviewOffset, setReviewOffset] = useState(0);
  const mobileReviewsRef = useRef<HTMLDivElement | null>(null);
  const categoriesStripRef = useRef<HTMLDivElement | null>(null);
  const trustBarRef = useRef<HTMLElement | null>(null);
  const categoryPeekCancelledRef = useRef(false);
  const trustPeekCancelledRef = useRef(false);

  // One-time gentle mobile scroll-peek on Category Icons (then 100% free customer scroll)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.innerWidth >= 640) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let returnTimer: number | undefined;
    const startTimer = window.setTimeout(() => {
      const el = categoriesStripRef.current;
      if (!el || categoryPeekCancelledRef.current) return;
      if (el.scrollWidth <= el.clientWidth + 16) return;
      el.scrollTo({ left: 96, behavior: "smooth" });
      returnTimer = window.setTimeout(() => {
        if (!categoryPeekCancelledRef.current && categoriesStripRef.current) {
          categoriesStripRef.current.scrollTo({ left: 0, behavior: "smooth" });
        }
      }, 540);
    }, 680);

    return () => {
      window.clearTimeout(startTimer);
      if (returnTimer) window.clearTimeout(returnTimer);
    };
  }, []);

  // One-time mobile scroll-peek on Trust Bar when scrolled into view (never loops)
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.innerWidth >= 1024) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const el = trustBarRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    let peekDone = false;
    let t1: number | undefined;
    let t2: number | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || peekDone || trustPeekCancelledRef.current) return;
        peekDone = true;
        observer.disconnect();
        if (el.scrollWidth <= el.clientWidth + 16) return;
        t1 = window.setTimeout(() => {
          if (trustPeekCancelledRef.current) return;
          el.scrollTo({ left: 150, behavior: "smooth" });
          t2 = window.setTimeout(() => {
            if (!trustPeekCancelledRef.current) {
              el.scrollTo({ left: 0, behavior: "smooth" });
            }
          }, 560);
        }, 260);
      },
      { threshold: 0.45 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (t1) window.clearTimeout(t1);
      if (t2) window.clearTimeout(t2);
    };
  }, []);

  const allProducts: any[] = Array.isArray(sfData) ? sfData : sfData?.data || [];
  const allCategories: any[] = Array.isArray(sfCategories) ? sfCategories : [];
  const parentCategories: any[] = allCategories.filter((c: any) => !c.parent_id);

  const general = sfConfig?.general || (sfConfig as any)?.data?.general || {};
  const hp = sfConfig?.homepage || (sfConfig as any)?.data?.homepage || {};

  const supportPhone = (general.support_phone || "").trim();
  const rawWhatsapp = (general.whatsapp_number || supportPhone || "").replace(/[^0-9]/g, "");
  const whatsappNumber = rawWhatsapp.startsWith("01") ? `88${rawWhatsapp}` : rawWhatsapp;

  // ── 1. Dynamic Hero Slides (from Admin Settings -> Homepage Builder) ──
  const heroSlides = useMemo(() => {
    const rawSlides = Array.isArray(hp.hero_slides) && hp.hero_slides.length > 0 ? hp.hero_slides : null;
    if (rawSlides) {
      return rawSlides.map((s: any, idx: number) => ({
        id: s.id || `slide-${idx}`,
        ribbonTop: s.ribbon_top || "FEATURED",
        ribbonMain: s.ribbon_main || "COD READY",
        title: s.title || "Elevate Your Everyday Carry",
        subtitle: s.subtitle || "Precision-fit phone cases, MagSafe covers & camera shields crafted for daily life.",
        ctaText: s.cta_text || "Shop Now",
        ctaHref: s.cta_url || "/products",
        secondaryCtaText: s.secondary_cta_text ?? "New Arrivals",
        secondaryCtaHref: s.secondary_cta_url || "/products?sort=newest",
        image: resolveLocalOrStorageImg(s.image, "/hero-cases.jpg"),
      }));
    }

    return [
      {
        id: "samsung-1",
        ribbonTop: "SAMSUNG GALAXY SERIES",
        ribbonMain: "FULL LENS ARMOR",
        title: "Slim Magnetic Covers for Samsung Galaxy",
        subtitle:
          "Precision-fit MagSafe cases with built-in 9H camera lens shields for S25 Ultra, S24 Ultra & S23 Ultra — Cash on Delivery nationwide.",
        ctaText: "Shop Samsung",
        ctaHref: "/products?search=Samsung",
        secondaryCtaText: "New Arrivals",
        secondaryCtaHref: "/products?sort=newest",
        image: "/hero-samsung.jpg",
      },
      {
        id: "studio-1",
        ribbonTop: "NEW COLLECTION",
        ribbonMain: "COD READY",
        title: "Elevate Your Everyday Carry",
        subtitle:
          "Discover precision-fit smartphone cases, MagSafe covers & mobile accessories — crafted for style and drop protection.",
        ctaText: "Shop Now",
        ctaHref: "/products",
        secondaryCtaText: "Best Deals",
        secondaryCtaHref: "/products?sort=deals",
        image: "/hero-cases.jpg",
      },
    ];
  }, [hp.hero_slides]);

  const heroBadges: string[] = useMemo(() => {
    if (Array.isArray(hp.hero_badges) && hp.hero_badges.length > 0) {
      return hp.hero_badges.filter(Boolean).slice(0, 3);
    }
    return ["Premium Quality", "Best Prices", "Nationwide COD"];
  }, [hp.hero_badges]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const currentHero = heroSlides[activeSlide % heroSlides.length] || heroSlides[0];

  // ── 2. Dynamic Category Medallions ──
  const categoriesLimit = Number(hp.categories_limit) || 7;
  const categoryTiles =
    parentCategories.length > 0
      ? parentCategories.slice(0, categoriesLimit).map((cat: any) => ({
          id: String(cat.id),
          name: cat.name,
          href: `/products?category_id=${cat.id}`,
          image: cat.image_url ? getImageUrl(cat.image_url) : null,
        }))
      : DEFAULT_HOME_CATEGORIES.map((c) => ({ ...c, image: null }));

  // ── 2B. Dynamic Highlighted Products Spotlight (Admin-selected or Smart Auto-Pick) ──
  const showCoverSpotlight = hp.show_cover_spotlight !== false;
  const coverSpotlightTitle = (hp.cover_spotlight_title || "Covers in Focus").trim();
  const coverSpotlightSubtitle = (
    hp.cover_spotlight_subtitle || "Handpicked magnetic cases & everyday essentials"
  ).trim();

  const showcaseReelItems = useMemo(() => {
    const pinnedIds: number[] = Array.isArray(hp.cover_spotlight_product_ids)
      ? hp.cover_spotlight_product_ids.map((n: any) => Number(n)).filter((n: number) => n > 0)
      : [];
    const customPngMap: Record<string, string> =
      hp.cover_spotlight_images && typeof hp.cover_spotlight_images === "object"
        ? hp.cover_spotlight_images
        : {};
    const defaultFloatingPngs = [
      "/showcase/phone-1.webp",
      "/showcase/phone-2.webp",
      "/showcase/phone-3.webp",
      "/showcase/phone-4.webp",
      "/showcase/phone-5.webp",
    ];

    const toSpotlightCard = (p: any, idx: number) => {
      const customPng = customPngMap[String(p.id)];
      const rawUrl = p.images?.[0]?.url || p.images?.[0]?.image_url;
      const resolvedImage = customPng
        ? resolveLocalOrStorageImg(customPng, defaultFloatingPngs[idx % defaultFloatingPngs.length])
        : typeof rawUrl === "string" && rawUrl.toLowerCase().endsWith(".png")
        ? getImageUrl(rawUrl)
        : defaultFloatingPngs[idx % defaultFloatingPngs.length];

      const variants: any[] = Array.isArray(p.variants) ? p.variants : [];
      const defaultVariant = variants.find((v) => v.is_active !== false) || variants[0] || null;
      const vBase = Number(defaultVariant?.price || 0);
      const vDisc = Number(defaultVariant?.discount_price || 0);
      const pBase = Number(p.base_price || 0);
      const pDisc = Number(p.discount_price || 0);
      const basePrice = vBase > 0 ? vBase : pBase;
      const discPrice = vDisc > 0 ? vDisc : pDisc;
      const hasDiscount = discPrice > 0 && discPrice < basePrice;
      const effectivePrice = hasDiscount ? discPrice : basePrice;
      const discountPct = hasDiscount && basePrice > 0 ? Math.round(((basePrice - discPrice) / basePrice) * 100) : 0;

      const models = Array.from(new Set(variants.map((v) => v.size).filter(Boolean))).slice(0, 3) as string[];
      const colors = Array.from(new Set(variants.map((v) => v.color).filter(Boolean))).slice(0, 3) as string[];
      const badgeLabel = models[0] || p.category?.name || "Featured";
      const firstLineDesc = String(p.description || "")
        .split(/\r?\n/)
        .map((s) => s.replace(/^[•\-\s]+/, "").trim())
        .find((s) => s.length > 10) || "Precision-fit MagSafe protection with raised camera lens armor & silky matte grip.";

      return {
        id: `prod-${p.id}`,
        title: p.name,
        categoryName: p.category?.name || "Signature Cover",
        badge: badgeLabel,
        price: effectivePrice > 0 ? effectivePrice : null,
        basePrice: hasDiscount ? basePrice : null,
        discountPct,
        models,
        colors,
        shortDesc: firstLineDesc,
        image: resolvedImage,
        href: `/products/${p.slug || p.id}`,
        productRef: p,
        defaultVariant,
      };
    };

    // 1. If Admin pinned specific products, highlight those exact products in Admin order
    if (pinnedIds.length > 0 && allProducts.length > 0) {
      const byId = new Map<number, any>(allProducts.map((p: any) => [Number(p.id), p]));
      const pinnedCards = pinnedIds
        .map((id) => byId.get(id))
        .filter(Boolean)
        .map((p, idx) => toSpotlightCard(p, idx));
      if (pinnedCards.length > 0) {
        return pinnedCards;
      }
    }

    // 2. Smart Automatic Selection: prioritize phone-case / cover products
    if (allProducts.length > 0) {
      const autoSorted = [...allProducts].sort((a, b) => {
        const aCase = /case|cover|galaxy|iphone|magsafe/i.test(`${a.name || ""} ${a.category?.name || ""}`) ? 2 : 0;
        const bCase = /case|cover|galaxy|iphone|magsafe/i.test(`${b.name || ""} ${b.category?.name || ""}`) ? 2 : 0;
        const aFeat = a.is_featured ? 1 : 0;
        const bFeat = b.is_featured ? 1 : 0;
        return (bCase + bFeat) - (aCase + aFeat);
      });
      return autoSorted.slice(0, 5).map((p, idx) => toSpotlightCard(p, idx));
    }

    // 3. Fallback demo floating phone-back PNGs if catalog is empty
    return [
      { id: "demo-1", title: "Samsung Galaxy S25 Ultra — Forest Pine MagSafe", categoryName: "Samsung Cases", badge: "Galaxy S25 Ultra", price: 890, basePrice: 1150, discountPct: 23, models: ["Galaxy S25 Ultra", "Galaxy S24 Ultra"], colors: ["Forest Pine", "Matte Black"], shortDesc: "Strong N52 magnetic ring with built-in 9H individual camera lens armor.", image: "/showcase/phone-1.webp", href: "/products?search=Samsung", productRef: null, defaultVariant: null },
      { id: "demo-2", title: "Galaxy S24 Ultra — Frosted Titanium Armor", categoryName: "Samsung Cases", badge: "Galaxy S24 Ultra", price: 790, basePrice: 990, discountPct: 20, models: ["Galaxy S24 Ultra", "Galaxy S25 Ultra"], colors: ["Titanium Gray", "Midnight Navy"], shortDesc: "Translucent frosted armor backplate with tactile metallic buttons & lens shield.", image: "/showcase/phone-2.webp", href: "/products?search=Samsung", productRef: null, defaultVariant: null },
      { id: "demo-3", title: "Galaxy S24 Ultra — Obsidian Black Lens Shield", categoryName: "Samsung Cases", badge: "Galaxy S24 Ultra", price: 750, basePrice: 950, discountPct: 21, models: ["Galaxy S24 Ultra"], colors: ["Obsidian Black"], shortDesc: "Ultra-slim anti-fingerprint matte finish with shock-absorbing corner bumpers.", image: "/showcase/phone-3.webp", href: "/products?search=Samsung", productRef: null, defaultVariant: null },
      { id: "demo-4", title: "iPhone 16 Pro Max — Desert Sand MagSafe", categoryName: "iPhone Cases", badge: "iPhone 16 Pro Max", price: 850, basePrice: 1050, discountPct: 19, models: ["iPhone 16 Pro Max", "iPhone 16 Pro"], colors: ["Desert Sand"], shortDesc: "Silky matte warm-sand cover with tone-on-tone MagSafe alignment ring.", image: "/showcase/phone-4.webp", href: "/products?search=iPhone", productRef: null, defaultVariant: null },
      { id: "demo-5", title: "Galaxy S24+ — Midnight Navy Magnetic Cover", categoryName: "Samsung Cases", badge: "Galaxy S24+", price: 690, basePrice: 850, discountPct: 19, models: ["Galaxy S24+", "Galaxy S25"], colors: ["Midnight Navy"], shortDesc: "Featherlight daily grip cover with precision vertical 3-lens bezel shield.", image: "/showcase/phone-5.webp", href: "/products?search=Samsung", productRef: null, defaultVariant: null },
    ];
  }, [allProducts, hp.cover_spotlight_product_ids, hp.cover_spotlight_images]);

  const handleSpotlightQuickOrder = (item: any) => {
    if (item?.productRef && item?.defaultVariant) {
      try {
        sessionStorage.setItem(
          "stylishcase_direct_buy",
          JSON.stringify([
            {
              id: String(item.defaultVariant.id),
              product: item.productRef,
              variant: item.defaultVariant,
              quantity: 1,
            },
          ])
        );
        router.push("/checkout?mode=direct");
        return;
      } catch {
        // Fallback to PDP
      }
    }
    router.push(item?.href || "/products");
  };

  // Auto-advance Center-Focus Coverflow one by one (right -> left) every 3.2s
  useEffect(() => {
    if (showcaseReelItems.length <= 1 || showcasePaused) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const timer = setInterval(() => {
      setShowcaseIndex((prev) => (prev + 1) % showcaseReelItems.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [showcaseReelItems.length, showcasePaused]);

  // ── 3. Dynamic Top Picks Product Showcase ──
  const topPicks = useMemo(() => {
    const limit = Number(hp.top_picks_limit) || 10;
    const sortMode = hp.top_picks_sort || "featured";
    const list = [...allProducts];

    if (sortMode === "deals") {
      list.sort((a, b) => {
        const discA = a.discount_price && a.discount_price < a.base_price ? (a.base_price - a.discount_price) / a.base_price : 0;
        const discB = b.discount_price && b.discount_price < b.base_price ? (b.base_price - b.discount_price) / b.base_price : 0;
        return discB - discA;
      });
    } else if (sortMode === "newest") {
      list.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    }

    return list.slice(0, limit);
  }, [allProducts, hp.top_picks_limit, hp.top_picks_sort]);

  // ── 4. Dynamic 3-Card Pastel Editorial Promo Strip ──
  const promoCards = useMemo(() => {
    const fallbackImages = ["/promo-cases.jpg", "/promo-protectors.jpg", "/promo-chargers.jpg"];
    const defaultThemes = ["sage", "sand", "mist"];
    const configuredCards =
      Array.isArray(hp.promo_cards) && hp.promo_cards.length > 0
        ? hp.promo_cards
        : [
            {
              id: "promo-1",
              kicker: "New Arrivals",
              title: "Fresh Cases\nJust In",
              button_text: "Shop Now",
              link_url: "/products?sort=newest",
              category_id: "",
              theme: "sage",
              image: "/promo-cases.jpg",
            },
            {
              id: "promo-2",
              kicker: "Camera & Glass",
              title: "Protect Every\nAngle",
              button_text: "Shop Now",
              link_url: "/products?search=Protector",
              category_id: "",
              theme: "sand",
              image: "/promo-protectors.jpg",
            },
            {
              id: "promo-3",
              kicker: "Tech Essentials",
              title: "Upgrade Your\nDaily Setup",
              button_text: "Shop Now",
              link_url: "/products?search=Charger",
              category_id: "",
              theme: "mist",
              image: "/promo-chargers.jpg",
            },
          ];

    return configuredCards.map((card: any, idx: number) => {
      const themeKey = card.theme || defaultThemes[idx % defaultThemes.length];
      const theme = PROMO_THEME_STYLES[themeKey] || PROMO_THEME_STYLES.sage;
      const fallbackImg = fallbackImages[idx % fallbackImages.length];

      // Optional live category sync if category_id is explicitly linked in Admin
      const linkedCat = card.category_id
        ? parentCategories.find((c: any) => String(c.id) === String(card.category_id))
        : null;

      let resolvedImage = resolveLocalOrStorageImg(card.image, fallbackImg);
      let resolvedHref = card.link_url || "/products";
      let resolvedKicker = card.kicker || "Featured";

      if (linkedCat) {
        resolvedHref = `/products?category_id=${linkedCat.id}`;
        const childIds = (linkedCat.children || []).map((ch: any) => ch.id);
        const validIds = new Set([linkedCat.id, ...childIds]);
        const catProducts = allProducts.filter(
          (p: any) => validIds.has(p.category_id) || validIds.has(p.category?.id)
        );
        if (!card.kicker && catProducts.length > 0) {
          resolvedKicker = `${catProducts.length} ${catProducts.length === 1 ? "Product" : "Products"}`;
        }
        if (!card.image || card.image === fallbackImg) {
          const firstProdImg = catProducts[0]?.images?.[0] || catProducts[0]?.primary_image;
          if (linkedCat.image_url) {
            resolvedImage = getImageUrl(linkedCat.image_url);
          } else if (firstProdImg) {
            resolvedImage = getImageUrl(firstProdImg);
          }
        }
      }

      return {
        ...theme,
        id: card.id || `promo-${idx}`,
        kicker: resolvedKicker,
        title: card.title || linkedCat?.name || "Explore Collection",
        buttonText: card.button_text || "Shop Now",
        href: resolvedHref,
        image: resolvedImage,
        fallbackImage: fallbackImg,
      };
    });
  }, [hp.promo_cards, parentCategories, allProducts]);

  // ── 5. Dynamic Automatic Per-Category Product Shelves ──
  const categoryProductSections = useMemo(() => {
    const maxShelves = hp.category_shelves_limit !== undefined ? Number(hp.category_shelves_limit) : 3;
    const perRow = Number(hp.category_shelves_per_row) || 5;
    if (allProducts.length === 0 || parentCategories.length === 0 || maxShelves <= 0) return [];
    return parentCategories
      .map((cat: any) => {
        const childIds = (cat.children || []).map((ch: any) => ch.id);
        const validCatIds = new Set([cat.id, ...childIds]);
        const matched = allProducts.filter(
          (p: any) => validCatIds.has(p.category_id) || validCatIds.has(p.category?.id)
        );
        return { category: cat, products: matched.slice(0, perRow) };
      })
      .filter((sec) => sec.products.length > 0)
      .slice(0, maxShelves);
  }, [allProducts, parentCategories, hp.category_shelves_limit, hp.category_shelves_per_row]);

  // ── 6. Dynamic Reviews Carousel ──
  const allReviews = useMemo(() => {
    const raw = sfConfig?.homepage_reviews;
    if (Array.isArray(raw) && raw.length > 0) {
      return raw;
    }
    return DEFAULT_REVIEWS;
  }, [sfConfig]);

  const averageRating = useMemo(() => {
    if (allReviews.length === 0) return "5.0";
    const sum = allReviews.reduce((acc: number, r: any) => acc + (Number(r.rating) || 5), 0);
    return (sum / allReviews.length).toFixed(1);
  }, [allReviews]);

  const visibleReviews = useMemo(() => {
    if (allReviews.length <= 3) return allReviews;
    const out = [];
    for (let i = 0; i < 3; i++) {
      out.push(allReviews[(reviewOffset + i) % allReviews.length]);
    }
    return out;
  }, [allReviews, reviewOffset]);

  const scrollMobileReviewTo = (targetIndex: number) => {
    const container = mobileReviewsRef.current;
    if (!container) return;
    const card = container.children[targetIndex] as HTMLElement | undefined;
    if (card) {
      container.scrollTo({
        left: Math.max(0, card.offsetLeft - 8),
        behavior: "smooth",
      });
    }
  };

  const handlePrevReview = () => {
    const nextIdx = (reviewOffset - 1 + allReviews.length) % allReviews.length;
    setReviewOffset(nextIdx);
    scrollMobileReviewTo(nextIdx);
  };

  const handleNextReview = () => {
    const nextIdx = (reviewOffset + 1) % allReviews.length;
    setReviewOffset(nextIdx);
    scrollMobileReviewTo(nextIdx);
  };

  const handleMobileReviewsScroll = () => {
    const container = mobileReviewsRef.current;
    if (!container || container.children.length === 0) return;
    const firstCard = container.children[0] as HTMLElement;
    const cardStep = firstCard.offsetWidth + 12;
    if (cardStep <= 0) return;
    const idx = Math.round(container.scrollLeft / cardStep);
    const clamped = Math.max(0, Math.min(allReviews.length - 1, idx));
    if (clamped !== reviewOffset) {
      setReviewOffset(clamped);
    }
  };

  // ── 7. Dynamic Phone Model Finder Quick-Chips ──
  const modelQuickChips = useMemo(() => {
    if (Array.isArray(hp.model_finder_chips) && hp.model_finder_chips.length > 0) {
      return hp.model_finder_chips;
    }

    const chips: string[] = [];
    const seen = new Set<string>();

    for (const p of allProducts) {
      for (const v of p.variants || []) {
        const label = (v.size || "").trim();
        if (label && label.toLowerCase() !== "standard" && label.toLowerCase() !== "universal") {
          const key = label.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            chips.push(label);
            if (chips.length >= 5) return chips;
          }
        }
      }
    }

    for (const c of parentCategories) {
      const label = (c.name || "").trim();
      const key = label.toLowerCase();
      if (label && !seen.has(key)) {
        seen.add(key);
        chips.push(label);
        if (chips.length >= 5) return chips;
      }
    }

    return chips.length > 0 ? chips : DEFAULT_MODEL_CHIPS;
  }, [hp.model_finder_chips, allProducts, parentCategories]);

  const finderSuggestions = useMemo(() => {
    const q = finderQuery.trim().toLowerCase();
    if (q.length < 2 || allProducts.length === 0) return [];
    return allProducts
      .filter((p: any) => {
        const inName = (p.name || "").toLowerCase().includes(q);
        const inCat = (p.category?.name || "").toLowerCase().includes(q);
        const inBrand = (p.brand || "").toLowerCase().includes(q);
        const inVariant = (p.variants || []).some(
          (v: any) =>
            (v.size || "").toLowerCase().includes(q) ||
            (v.color || "").toLowerCase().includes(q)
        );
        return inName || inCat || inBrand || inVariant;
      })
      .slice(0, 4);
  }, [finderQuery, allProducts]);

  const handleModelFinderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = finderQuery.trim();
    setFinderFocused(false);
    if (q) {
      router.push(`/products?search=${encodeURIComponent(q)}`);
    } else {
      router.push("/products");
    }
  };

  // ── 8. Dynamic Trust Bar Items ──
  const insideDhakaFee = Number(sfConfig?.shipping?.inside_dhaka_fee ?? 70);
  const outsideDhakaFee = Number(sfConfig?.shipping?.outside_dhaka_fee ?? 130);
  const trustBarItems = useMemo(() => {
    if (Array.isArray(hp.trust_bar_items) && hp.trust_bar_items.length > 0) {
      return hp.trust_bar_items.slice(0, 4);
    }
    return [
      { icon: "truck", title: "Fast Delivery", subtitle: `Dhaka ৳${insideDhakaFee} · Outside ৳${outsideDhakaFee}`, href: "" },
      { icon: "rotate", title: "7-Day Exchange", subtitle: "Easy model replacement", href: "/terms" },
      { icon: "shield", title: "Cash on Delivery", subtitle: "Inspect before paying", href: "" },
      { icon: "phone", title: "Dedicated Support", subtitle: "Sat–Thu · Order & fit help", href: "/contact" },
    ];
  }, [hp.trust_bar_items, insideDhakaFee, outsideDhakaFee]);

  const showHero = hp.show_hero !== false;
  const showCategories = hp.show_categories !== false;
  const showTopPicks = hp.show_top_picks !== false;
  const showPromoCards = hp.show_promo_cards !== false;
  const showCategoryShelves = hp.show_category_shelves !== false;
  const showReviews = hp.show_reviews !== false;
  const showModelFinder = hp.show_model_finder !== false;
  const showTrustBar = hp.show_trust_bar !== false;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#12231E] pb-12 md:pb-16">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-5 lg:px-6 pt-3 sm:pt-4 space-y-4 sm:space-y-6">
        {/* ── 1. DYNAMIC EDITORIAL HERO BANNER (Locked Identical Height Across All Slides on Mobile & Desktop) ── */}
        {showHero && (
          <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#ECE1D1] shadow-[0_10px_32px_rgba(14,58,47,0.07)] h-[236px] sm:h-[290px] lg:h-[380px] xl:h-[410px] flex items-center">
            {/* Single Seamless Full-Bleed Studio Photo (Phones Clearly Visible on the Right) */}
            <img
              key={`hero-img-${currentHero.id}`}
              src={currentHero.image}
              alt={currentHero.title}
              fetchPriority="high"
              decoding="async"
              className="hero-img-fade absolute inset-0 w-full h-full object-cover object-[78%_center] sm:object-right"
            />

            {/* Left Editorial Copy (Cleanly Positioned on the Left Negative-Space Zone, Locked Vertical Rhythm So Buttons Stay Fixed Across Slides) */}
            <div
              key={`hero-copy-${currentHero.id}`}
              className="hero-slide-enter relative z-10 w-[58%] sm:w-[53%] lg:w-[47%] pl-3.5 pr-1 py-3 sm:pl-6 sm:pr-2 sm:py-6 lg:pl-8 lg:pr-4 lg:py-7 xl:pl-10 flex flex-col items-start text-left"
            >
              <div className="h-[16px] sm:h-[18px] mb-1 sm:mb-2 flex items-center max-w-full overflow-hidden">
                {(currentHero.ribbonTop || currentHero.ribbonMain) && (
                  <p className="inline-flex items-center gap-1.5 text-[9px] sm:text-[10.5px] font-bold tracking-[0.14em] sm:tracking-[0.2em] uppercase text-[#0E3A2F]/85 whitespace-nowrap truncate">
                    {currentHero.ribbonTop && <span>{currentHero.ribbonTop}</span>}
                    {currentHero.ribbonTop && currentHero.ribbonMain && (
                      <span className="w-1 h-1 rounded-full bg-[#0E3A2F]/40 shrink-0" />
                    )}
                    {currentHero.ribbonMain && <span>{currentHero.ribbonMain}</span>}
                  </p>
                )}
              </div>

              <div className="min-h-[46px] sm:min-h-[64px] lg:min-h-[86px] xl:min-h-[96px] flex items-center">
                <h1 className="font-serif text-[20px] sm:text-[28px] lg:text-[38px] xl:text-[42px] font-bold text-[#12231E] leading-[1.13] tracking-[-0.02em] line-clamp-2">
                  {currentHero.title}
                </h1>
              </div>

              <div className="min-h-[35px] sm:min-h-[42px] lg:min-h-[46px] mt-1.5 sm:mt-2 lg:mt-2.5 flex items-start">
                <p className="text-[12px] sm:text-[13.5px] lg:text-[14.5px] text-[#465952] leading-[1.45] sm:leading-[1.55] line-clamp-2 max-w-[38ch]">
                  {currentHero.subtitle}
                </p>
              </div>

              <div className="mt-3 sm:mt-4 lg:mt-5 flex flex-wrap items-center gap-2">
                <Link
                  href={currentHero.ctaHref}
                  className="inline-flex items-center justify-center gap-1.5 min-w-[116px] sm:min-w-[152px] px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-[11.5px] sm:text-sm font-semibold tracking-wide whitespace-nowrap shadow-[0_6px_18px_rgba(14,58,47,0.22)] transition-all active:scale-[0.98]"
                >
                  <span>{currentHero.ctaText}</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </Link>
                {currentHero.secondaryCtaText && (
                  <Link
                    href={currentHero.secondaryCtaHref}
                    className="inline-flex items-center justify-center min-w-[96px] sm:min-w-[136px] px-3 sm:px-4 py-2 sm:py-2.5 rounded-full bg-white/90 hover:bg-white text-[#0E3A2F] text-[11.5px] sm:text-sm font-semibold whitespace-nowrap shadow-sm transition-all"
                  >
                    {currentHero.secondaryCtaText}
                  </Link>
                )}
              </div>

              {/* Desktop Trust Badges (No Separating Line) */}
              {heroBadges.length > 0 && (
                <div className="hidden lg:flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-4 text-xs font-medium text-[#374C45]">
                  {heroBadges.map((badge, bIdx) => {
                    const BadgeIcon = bIdx === 0 ? ShieldCheck : bIdx === 1 ? Tag : Users;
                    return (
                      <span key={bIdx} className="inline-flex items-center gap-1.5">
                        <BadgeIcon className="w-4 h-4 text-[#0E3A2F] shrink-0" />
                        <span>{badge}</span>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Frosted Slide Controls Pill */}
            {heroSlides.length > 1 && (
              <div className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 lg:bottom-5 lg:right-6 flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 py-1.5 lg:px-3.5 lg:py-2 rounded-full bg-white/80 backdrop-blur-md shadow-sm z-20">
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                  }
                  aria-label="Previous slide"
                  className="hidden lg:inline-flex items-center justify-center w-6 h-6 rounded-full text-[#0E3A2F] hover:bg-[#0E3A2F]/10 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <div className="flex items-center gap-1.5">
                  {heroSlides.map((s: any, idx: number) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1.5 lg:h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeSlide
                          ? "w-5 lg:w-6 bg-[#0E3A2F]"
                          : "w-1.5 lg:w-2 bg-[#0E3A2F]/30 hover:bg-[#0E3A2F]/60"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
                  aria-label="Next slide"
                  className="hidden lg:inline-flex items-center justify-center w-6 h-6 rounded-full text-[#0E3A2F] hover:bg-[#0E3A2F]/10 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* ── 2. DYNAMIC DOUBLE-RING CIRCULAR PASTEL CATEGORY MEDALLIONS (One-Time Mobile Peek, Then Free Scroll) ── */}
        {showCategories && (
          <section className="py-1">
            <div
              ref={categoriesStripRef}
              onTouchStart={() => {
                categoryPeekCancelledRef.current = true;
              }}
              onPointerDown={() => {
                categoryPeekCancelledRef.current = true;
              }}
              className="stagger-grid flex items-start justify-start sm:justify-between gap-4 sm:gap-5 overflow-x-auto scroll-smooth pt-2 pb-2.5 [scrollbar-width:none]"
            >
              {categoryTiles.map((cat, idx) => {
                const pastelClass = PASTEL_CIRCLE_CLASSES[idx % PASTEL_CIRCLE_CLASSES.length];
                return (
                  <Link
                    key={cat.id}
                    href={cat.href}
                    className="flex flex-col items-center gap-2.5 shrink-0 w-[80px] sm:w-[94px] group text-center active:scale-95 transition-transform"
                  >
                    <div className="category-medallion-ring w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full bg-white p-1.5 shadow-[0_3px_12px_rgba(14,58,47,0.06)] ring-1 ring-[#EAE8E2] group-hover:ring-[#0E3A2F]/45">
                      <div
                        className={`w-full h-full rounded-full ${pastelClass} flex items-center justify-center overflow-hidden`}
                      >
                        {cat.image ? (
                          <img src={cat.image} alt={cat.name} className="w-full h-full object-cover editorial-img-zoom" />
                        ) : (
                          <span className="category-medallion-icon inline-flex items-center justify-center">
                            <CategoryLineIcon name={cat.name} />
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-[11.5px] sm:text-xs font-medium text-[#12231E] group-hover:text-[#0E3A2F] leading-tight line-clamp-2 transition-colors">
                      {cat.name}
                    </span>
                  </Link>
                );
              })}

              <Link
                href="/products"
                className="flex flex-col items-center gap-2.5 shrink-0 w-[80px] sm:w-[94px] group text-center active:scale-95 transition-transform"
              >
                <div className="category-medallion-ring w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full bg-white p-1.5 shadow-[0_3px_12px_rgba(14,58,47,0.06)] ring-1 ring-[#EAE8E2] group-hover:ring-[#0E3A2F]">
                  <div className="w-full h-full rounded-full bg-[#F8F7F4] text-[#0E3A2F] group-hover:bg-[#0E3A2F] group-hover:text-white flex items-center justify-center transition-colors duration-300">
                    <LayoutGrid className="category-viewall-icon w-6 h-6 stroke-[1.75]" />
                  </div>
                </div>
                <span className="text-[11.5px] sm:text-xs font-medium text-[#12231E] group-hover:text-[#0E3A2F] leading-tight">
                  View All
                </span>
              </Link>
            </div>
          </section>
        )}

        {/* ── 2B. FLAGSHIP FRAMELESS FLOATING PHONE-BACK PNG SHOWCASE (Mobile-Compact + Desktop Editorial) ── */}
        {showCoverSpotlight && showcaseReelItems.length > 0 && (() => {
          const total = showcaseReelItems.length;
          const activeIdx = showcaseIndex % total;
          const activeItem = showcaseReelItems[activeIdx];
          const counterText = `${String(activeIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

          return (
            <section
              aria-label="Floating Phone Covers Spotlight"
              onMouseEnter={() => setShowcasePaused(true)}
              onMouseLeave={() => setShowcasePaused(false)}
              onTouchStart={() => setShowcasePaused(true)}
              onTouchEnd={() => setShowcasePaused(false)}
              className="relative overflow-hidden rounded-3xl sm:rounded-[28px] bg-gradient-to-b from-[#EFECE4]/75 via-[#F8F7F4] to-[#EFECE4]/55 border border-[#E7E3D9] px-3 sm:px-8 pt-3.5 sm:pt-7 pb-3.5 sm:pb-7"
            >
              {/* Sculpted Architectural Studio Light Beam & Soft Floor Glow (Zero Plain Circles) */}
              {/* Clean Brand-Matched Deep-Pine Emerald Studio Aura (Zero Yellow/Boxes) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-[44%] sm:top-[46%] -translate-x-1/2 -translate-y-1/2 w-[260px] sm:w-[390px] h-[190px] sm:h-[270px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(14,58,47,0.18)_0%,rgba(29,122,87,0.11)_40%,transparent_72%)] blur-2xl"
              />

              {/* Editorial Header Row (Compact Single-Line on Mobile) */}
              <div className="relative z-10 flex items-center sm:items-end justify-between gap-2 mb-1 sm:mb-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 sm:mb-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0E3A2F]/10 text-[#0E3A2F] text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.14em]">
                      <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                      Spotlight
                    </span>
                    <span className="text-[10.5px] sm:text-[11px] font-mono font-bold text-[#5A6B65]">
                      {counterText}
                    </span>
                  </div>
                  <h2 className="font-serif text-base sm:text-2xl font-bold text-[#12231E] tracking-tight leading-snug truncate mt-0.5 sm:mt-0">
                    {coverSpotlightTitle}
                  </h2>
                  {coverSpotlightSubtitle && (
                    <p className="text-xs text-[#5A6B65] mt-0.5 hidden sm:block">
                      {coverSpotlightSubtitle}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {total > 1 && (
                    <div className="hidden sm:flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setShowcaseIndex((prev) => (prev - 1 + total) % total)}
                        aria-label="Previous phone cover"
                        className="h-9 w-9 rounded-full border border-[#DFDBD1] bg-white/90 hover:bg-[#0E3A2F] hover:text-white hover:border-[#0E3A2F] text-[#0E3A2F] flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowcaseIndex((prev) => (prev + 1) % total)}
                        aria-label="Next phone cover"
                        className="h-9 w-9 rounded-full border border-[#DFDBD1] bg-white/90 hover:bg-[#0E3A2F] hover:text-white hover:border-[#0E3A2F] text-[#0E3A2F] flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-1 text-[11.5px] sm:text-sm font-semibold text-[#0E3A2F] hover:text-[#0A2B23] transition-colors"
                  >
                    <span>All Covers</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Frameless Floating Phones Stage */}
              <div className="relative z-10 py-1 sm:py-3">
                {/* Mobile Side Arrows */}
                {total > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowcaseIndex((prev) => (prev - 1 + total) % total)}
                      aria-label="Previous cover"
                      className="sm:hidden absolute left-0 top-1/2 -translate-y-1/2 z-40 h-7 w-7 rounded-full bg-white/90 border border-[#E5E2DA] text-[#0E3A2F] shadow-sm flex items-center justify-center active:scale-95 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowcaseIndex((prev) => (prev + 1) % total)}
                      aria-label="Next cover"
                      className="sm:hidden absolute right-0 top-1/2 -translate-y-1/2 z-40 h-7 w-7 rounded-full bg-white/90 border border-[#E5E2DA] text-[#0E3A2F] shadow-sm flex items-center justify-center active:scale-95 cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}

                <div className="relative h-[208px] sm:h-[296px] lg:h-[338px] w-full">
                  {showcaseReelItems.map((item, idx) => {
                    let offset = idx - activeIdx;
                    if (offset > total / 2) offset -= total;
                    if (offset < -total / 2) offset += total;

                    const absOffset = Math.abs(offset);
                    const isCenter = offset === 0;
                    const isVisible = total <= 1 ? isCenter : absOffset <= 2;

                    const translatePercent =
                      offset === 0
                        ? 0
                        : offset === -1
                        ? -118
                        : offset === 1
                        ? 118
                        : offset === -2
                        ? -220
                        : offset === 2
                        ? 220
                        : offset < 0
                        ? -270
                        : 270;

                    const scale = isCenter ? 1.18 : absOffset === 1 ? 0.66 : 0.48;
                    const liftY = isCenter ? -52 : -48;
                    const tiltDeg = offset === 0 ? 0 : offset < 0 ? -6 : 6;
                    const opacity = !isVisible ? 0 : isCenter ? 1 : absOffset === 1 ? 0.44 : 0.22;
                    const zIndex = isCenter ? 30 : absOffset === 1 ? 20 : absOffset === 2 ? 10 : 0;

                    return (
                      <div
                        key={item.id}
                        style={{
                          transform: `translate3d(calc(-50% + ${translatePercent}%), ${liftY}%, 0) scale(${scale}) rotate(${tiltDeg}deg)`,
                          opacity,
                          zIndex,
                          pointerEvents: isVisible ? "auto" : "none",
                        }}
                        className={`coverflow-card absolute left-1/2 top-1/2 w-[118px] sm:w-[178px] lg:w-[202px] ${
                          absOffset === 2 ? "hidden md:block" : ""
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (isCenter) {
                              router.push(item.href);
                            } else {
                              setShowcaseIndex(idx);
                            }
                          }}
                          aria-label={isCenter ? `Shop ${item.title}` : `Focus ${item.title}`}
                          className="group relative flex flex-col items-center justify-center w-full bg-transparent border-0 p-0 focus:outline-none cursor-pointer"
                        >
                          <div className={`relative ${isCenter ? "floating-phone-active" : ""}`}>
                            {isCenter && (
                              <>
                                {/* Crisp Frosted White + Soft Mint Rim Backlight Strictly Behind Active Phone */}
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute -inset-x-6 -inset-y-4 sm:-inset-x-8 sm:-inset-y-5 -z-10 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.98)_0%,rgba(230,241,237,0.75)_45%,transparent_75%)] blur-lg"
                                />
                                <span
                                  className={`absolute -top-1 -right-2 sm:-top-1.5 sm:-right-4 z-20 px-2 sm:px-2.5 py-0.5 rounded-full text-[8.5px] sm:text-[9.5px] font-extrabold tracking-wider uppercase shadow-[0_6px_16px_rgba(14,58,47,0.25)] ring-2 ring-white/95 whitespace-nowrap ${
                                    item.discountPct > 0
                                      ? "bg-[#D9534F] text-white"
                                      : "bg-[#0E3A2F] text-white"
                                  }`}
                                >
                                  {item.discountPct > 0 ? `-${item.discountPct}% OFF` : "Featured"}
                                </span>
                              </>
                            )}
                            <img
                              src={item.image}
                              alt={item.title}
                              loading={absOffset <= 1 ? "eager" : "lazy"}
                              decoding="async"
                              className={`h-[172px] sm:h-[258px] lg:h-[292px] w-auto max-w-full object-contain select-none transition-transform duration-300 ${
                                isCenter
                                  ? "brightness-[1.03] contrast-[1.04] drop-shadow-[0_24px_28px_rgba(14,58,47,0.34)] group-hover:scale-[1.03]"
                                  : "saturate-75 brightness-95 drop-shadow-[0_10px_12px_rgba(14,58,47,0.12)] group-hover:scale-[1.05]"
                              }`}
                              onError={(e) => {
                                const target = e.currentTarget as HTMLImageElement;
                                target.onerror = null;
                                target.src = "/showcase/phone-1.webp";
                              }}
                            />
                          </div>

                          {/* Clean Grounded Pine Contact Shadow */}
                          <span
                            aria-hidden="true"
                            className={`mt-1 sm:mt-1.5 rounded-full blur-[8px] transition-all duration-500 ${
                              isCenter
                                ? "w-24 sm:w-36 h-2.5 sm:h-3 bg-[#0E3A2F]/30 opacity-90"
                                : "w-12 sm:w-18 h-1.5 bg-[#0E3A2F]/20 opacity-30"
                            }`}
                          />

                          {/* Subtle Hover Label on Flanking Phones (Desktop) */}
                          {!isCenter && absOffset === 1 && item.price !== null && (
                            <span className="hidden lg:inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full bg-white/90 border border-[#E5E2DA] text-[10px] font-bold text-[#12231E] opacity-0 group-hover:opacity-100 transition-opacity shadow-sm whitespace-nowrap">
                              <span>{item.badge}</span>
                              <span className="text-[#C94A3D]">{formatCurrency(item.price)}</span>
                            </span>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Compact Mobile / Rich Desktop Product Details Dock */}
              <div
                key={activeItem.id}
                className="hero-slide-enter relative z-10 mt-1.5 sm:mt-2 bg-white/95 backdrop-blur-md rounded-2xl border border-[#E6E2D8] shadow-[0_6px_20px_rgba(14,58,47,0.06)] p-3 sm:p-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-4">
                  {/* Left: Mobile-Compact Title + Price / Desktop Full Specs */}
                  <div className="space-y-1.5 sm:space-y-2 min-w-0 flex-1">
                    {/* Desktop-only top badges row */}
                    <div className="hidden sm:flex flex-wrap items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E6F1ED] text-[#0E3A2F] text-[10px] font-bold uppercase tracking-wider">
                        {activeItem.categoryName}
                      </span>
                      {activeItem.discountPct > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#D9534F] text-white text-[10px] font-extrabold">
                          -{activeItem.discountPct}% OFF
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F8F7F4] border border-[#EAE8E2] text-[10px] font-semibold text-[#1D7A57]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1D7A57]" />
                        In Stock · COD Ready
                      </span>
                    </div>

                    {/* Title + Inline Mobile Price Row */}
                    <div className="flex items-start justify-between gap-2.5">
                      <Link
                        href={activeItem.href}
                        className="font-serif text-[13.5px] sm:text-lg font-bold text-[#12231E] hover:text-[#0E3A2F] transition-colors line-clamp-1 sm:line-clamp-1 flex-1 min-w-0"
                      >
                        {activeItem.title}
                      </Link>
                      {/* Mobile Compact Price (Right-aligned on same row as title) */}
                      <div className="flex sm:hidden items-baseline gap-1 shrink-0">
                        {activeItem.price !== null && (
                          <span className="text-[15px] font-extrabold text-[#C94A3D] tracking-tight">
                            {formatCurrency(activeItem.price)}
                          </span>
                        )}
                        {activeItem.basePrice !== null && (
                          <span className="text-[10.5px] text-[#9CA3AF] line-through">
                            {formatCurrency(activeItem.basePrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Desktop-only description paragraph */}
                    <p className="hidden sm:block text-xs text-[#5A6B65] leading-relaxed line-clamp-2 max-w-2xl">
                      {activeItem.shortDesc}
                    </p>

                    {/* Compact Model Chips + Mobile In-Stock Indicator */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex sm:hidden items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6F1ED] text-[9.5px] font-bold text-[#1D7A57]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1D7A57]" />
                        In Stock
                      </span>
                      {activeItem.models.slice(0, 2).map((m) => (
                        <span
                          key={m}
                          className="px-2 sm:px-2.5 py-0.5 rounded-full bg-[#F4F2EC] border border-[#E5E1D8] text-[9.5px] sm:text-[10.5px] font-semibold text-[#12231E]"
                        >
                          {m}
                        </span>
                      ))}
                      {activeItem.colors.map((c) => (
                        <span
                          key={c}
                          className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full bg-white border border-[#E5E1D8] text-[10.5px] font-medium text-[#5A6B65]"
                        >
                          {c}
                        </span>
                      ))}
                      <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E6F1ED]/60 text-[10.5px] font-semibold text-[#0E3A2F]">
                        <ShieldCheck className="w-3 h-3" />
                        Doorstep Inspection
                      </span>
                    </div>
                  </div>

                  {/* Right: Desktop Price + Unified Dual CTAs + Dots */}
                  <div className="flex flex-col items-center lg:items-end justify-center gap-2 shrink-0 lg:border-l lg:border-[#ECE8DF] lg:pl-6">
                    <div className="hidden sm:flex items-baseline gap-2">
                      {activeItem.price !== null && (
                        <span className="text-xl sm:text-2xl font-extrabold text-[#C94A3D] tracking-tight">
                          {formatCurrency(activeItem.price)}
                        </span>
                      )}
                      {activeItem.basePrice !== null && (
                        <span className="text-xs sm:text-sm text-[#9CA3AF] line-through font-medium">
                          {formatCurrency(activeItem.basePrice)}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                      <button
                        type="button"
                        onClick={() => handleSpotlightQuickOrder(activeItem)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 h-9 sm:h-10 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-[11.5px] sm:text-xs font-bold tracking-wide shadow-[0_5px_14px_rgba(14,58,47,0.2)] transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        <span>Order Now (COD)</span>
                      </button>
                      <Link
                        href={activeItem.href}
                        className="inline-flex items-center justify-center gap-1 px-3.5 sm:px-4 h-9 sm:h-10 rounded-full border border-[#0E3A2F]/30 bg-white hover:bg-[#E6F1ED] text-[#0E3A2F] text-[11.5px] sm:text-xs font-bold transition-colors whitespace-nowrap"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {total > 1 && (
                      <div className="flex items-center gap-1.5 pt-0.5">
                        {showcaseReelItems.map((it, idx) => (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => setShowcaseIndex(idx)}
                            aria-label={`Show phone ${idx + 1}`}
                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                              idx === activeIdx
                                ? "w-5 sm:w-6 bg-[#0E3A2F]"
                                : "w-1.5 bg-[#0E3A2F]/25 hover:bg-[#0E3A2F]/55"
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        })()}

        {/* ── 3. DYNAMIC TOP PICKS WHITE ELEVATED PRODUCT SHOWCASE ── */}
        {showTopPicks && (
          <Reveal>
          <section className="bg-white rounded-3xl p-4 sm:p-7 border border-[#EAE8E2] shadow-[0_2px_14px_rgba(14,58,47,0.04)]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#12231E] flex items-center gap-2">
                <span>{hp.top_picks_title || "Top Picks For You"}</span>
                <Sparkles className="w-5 h-5 text-[#E8A317]" />
              </h2>
              <Link
                href={hp.top_picks_cta_url || "/products?sort=deals"}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0E3A2F] hover:text-[#0A2B23] transition-colors"
              >
                <span>{hp.top_picks_cta_text || "See All Deals"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="aspect-[3/4] bg-[#F3F2EE] animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : topPicks.length === 0 ? (
              <div className="text-center py-12 px-6 bg-[#F8F7F4] rounded-2xl border border-[#ECEAE4] space-y-2.5">
                <div className="w-12 h-12 rounded-full bg-[#E6F1ED] text-[#0E3A2F] flex items-center justify-center mx-auto">
                  <Smartphone className="h-6 w-6" />
                </div>
                <p className="font-serif text-base sm:text-lg font-bold text-[#12231E]">
                  New Mobile Accessories Coming Soon
                </p>
                <p className="text-xs sm:text-sm text-[#5A6B65] max-w-md mx-auto">
                  Add categories and products from your Stylish Case BD Admin Portal and they will appear right here automatically.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {topPicks.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </section>
          </Reveal>
        )}

        {/* ── 4. DYNAMIC LUXURY EDITORIAL PROMO CARDS (100% Admin Configurable) ── */}
        {showPromoCards && promoCards.length > 0 && (
          <Reveal>
          <section className="stagger-grid flex md:grid md:grid-cols-3 gap-3.5 md:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-1 [scrollbar-width:none]">
            {promoCards.map((card: any, cIdx: number) => {
              const scrimPalette =
                cIdx % 3 === 0
                  ? "from-[#0A261F]/90 via-[#0E3A2F]/60 to-[#0E3A2F]/10"
                  : cIdx % 3 === 1
                  ? "from-[#1F1C18]/90 via-[#2E2821]/60 to-[#2E2821]/10"
                  : "from-[#122634]/90 via-[#1B394D]/60 to-[#1B394D]/10";

              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className="group relative overflow-hidden rounded-3xl w-[82vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-start h-[190px] sm:h-[215px] md:h-[235px] flex flex-col justify-between p-5 sm:p-6 shadow-[0_8px_26px_rgba(14,58,47,0.09)] hover:shadow-[0_18px_38px_rgba(14,58,47,0.16)] border border-black/5 transition-all duration-300 md:hover:-translate-y-1"
                >
                  {/* Full-Bleed Editorial Background Visual */}
                  <img
                    src={card.image}
                    alt={card.title.replace("\n", " ")}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.src = card.fallbackImage;
                    }}
                  />

                  {/* Sculpted Directional Gradient Scrim (WCAG AA Contrast on Any Admin Photo) */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 bg-gradient-to-tr ${scrimPalette}`}
                  />

                  {/* Top Row: Frosted Kicker Pill + Corner Arrow */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                      {card.kicker}
                    </span>
                    <span className="h-8 w-8 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center group-hover:bg-white group-hover:text-[#0E3A2F] transition-all duration-300">
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </span>
                  </div>

                  {/* Bottom Row: Editorial Serif Headline + Crisp White Pill CTA */}
                  <div className="relative z-10 space-y-3">
                    <h3 className="font-serif text-[20px] sm:text-[22px] md:text-[24px] font-bold text-white leading-[1.18] whitespace-pre-line line-clamp-2 drop-shadow-sm">
                      {card.title}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#0E3A2F] group-hover:bg-[#E6F1ED] text-[11.5px] font-bold tracking-wide shadow-sm transition-colors">
                      <span>{card.buttonText}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </section>
          </Reveal>
        )}

        {/* ── 5. DYNAMIC PER-CATEGORY PRODUCT SHELVES ── */}
        {showCategoryShelves &&
          categoryProductSections.map(({ category, products }) => (
            <section
              key={category.id}
              className="bg-white rounded-3xl p-4 sm:p-7 border border-[#EAE8E2] shadow-[0_2px_14px_rgba(14,58,47,0.04)]"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#12231E]">
                  {category.name}
                </h2>
                <Link
                  href={`/products?category_id=${category.id}`}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0E3A2F] hover:text-[#0A2B23] transition-colors"
                >
                  <span>View All</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                {products.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))}

        {/* ── 6. DYNAMIC INTERACTIVE REVIEWS CAROUSEL ── */}
        {showReviews && allReviews.length > 0 && (
          <Reveal>
          <section className="bg-white rounded-3xl p-5 sm:p-8 border border-[#EAE8E2] shadow-[0_2px_14px_rgba(14,58,47,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#12231E]">
                  {hp.reviews_title || "Loved By Thousands"}
                </h2>
                <p className="text-xs text-[#5A6B65] mt-0.5">
                  {hp.reviews_subtitle ||
                    "Verified feedback from smartphone owners across Bangladesh"}
                </p>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-auto">
                <div className="inline-flex items-center gap-2 bg-[#F8F7F4] border border-[#EAE8E2] px-3.5 py-1.5 rounded-full">
                  <span className="text-xs font-bold text-[#12231E]">{averageRating}/5</span>
                  <div className="flex items-center gap-0.5 text-[#F4B400]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#F4B400] text-[#F4B400]" />
                    ))}
                  </div>
                  <span className="text-[11px] text-[#5A6B65] font-medium">
                    ({allReviews.length} Reviews)
                  </span>
                </div>

                {allReviews.length > 3 && (
                  <div className="hidden sm:flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrevReview}
                      aria-label="Previous reviews"
                      className="w-8 h-8 rounded-full border border-[#E7E5DF] bg-white hover:bg-[#0E3A2F] hover:text-white hover:border-[#0E3A2F] text-[#12231E] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextReview}
                      aria-label="Next reviews"
                      className="w-8 h-8 rounded-full border border-[#E7E5DF] bg-white hover:bg-[#0E3A2F] hover:text-white hover:border-[#0E3A2F] text-[#12231E] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Horizontal Touch-Swipe Carousel */}
            <div
              ref={mobileReviewsRef}
              onScroll={handleMobileReviewsScroll}
              className="md:hidden flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 [scrollbar-width:none]"
            >
              {allReviews.map((rev: any, idx: number) => {
                const initial = (rev.name || "C").charAt(0).toUpperCase();
                const rating = Math.min(5, Math.max(1, Number(rev.rating) || 5));
                return (
                  <article
                    key={`m-${rev.id || idx}`}
                    className="w-[85%] max-w-[330px] shrink-0 snap-center bg-[#F8F7F4] rounded-2xl p-5 border border-[#ECEAE4] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#E6F1ED] text-[#0E3A2F] font-serif font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden ring-2 ring-white shadow-sm">
                          {rev.avatar_url ? (
                            <img
                              src={getImageUrl(rev.avatar_url)}
                              alt={rev.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            initial
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-sm text-[#12231E] truncate">
                              {rev.name}
                            </span>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1D7A57] shrink-0" />
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <div className="flex items-center gap-0.5 text-[#F4B400]">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < rating ? "fill-[#F4B400] text-[#F4B400]" : "text-[#D8D4C9]"
                                  }`}
                                />
                              ))}
                            </div>
                            {rev.location && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] text-[#5A6B65] truncate">
                                <MapPin className="w-2.5 h-2.5 shrink-0" />
                                <span className="truncate">{rev.location}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="text-[13px] text-[#465952] leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#EAE8E2] flex items-center justify-between text-[11px] text-[#5A6B65]">
                      <span className="font-medium text-[#1D7A57]">Verified Purchase</span>
                      <span>Cash on Delivery</span>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop 3-Column Carousel Cards */}
            <div className="hidden md:grid md:grid-cols-3 gap-5">
              {visibleReviews.map((rev: any, idx: number) => {
                const initial = (rev.name || "C").charAt(0).toUpperCase();
                const rating = Math.min(5, Math.max(1, Number(rev.rating) || 5));
                return (
                  <article
                    key={`${rev.id || idx}-${reviewOffset}`}
                    className="bg-[#F8F7F4] rounded-2xl p-6 border border-[#ECEAE4] flex flex-col justify-between gap-4 transition-all hover:border-[#D7E3CC]"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-[#E6F1ED] text-[#0E3A2F] font-serif font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden ring-2 ring-white shadow-sm">
                          {rev.avatar_url ? (
                            <img
                              src={getImageUrl(rev.avatar_url)}
                              alt={rev.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            initial
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-sm text-[#12231E] truncate">
                              {rev.name}
                            </span>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1D7A57] shrink-0" />
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <div className="flex items-center gap-0.5 text-[#F4B400]">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${
                                    i < rating ? "fill-[#F4B400] text-[#F4B400]" : "text-[#D8D4C9]"
                                  }`}
                                />
                              ))}
                            </div>
                            {rev.location && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] text-[#5A6B65] truncate">
                                <MapPin className="w-2.5 h-2.5 shrink-0" />
                                <span className="truncate">{rev.location}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="text-[13px] text-[#465952] leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#EAE8E2] flex items-center justify-between text-[11px] text-[#5A6B65]">
                      <span className="font-medium text-[#1D7A57]">Verified Purchase</span>
                      <span>Cash on Delivery</span>
                    </div>
                  </article>
                );
              })}
            </div>

            {allReviews.length > 1 && (
              <div className="flex items-center justify-center gap-3 mt-4 md:mt-5">
                <button
                  type="button"
                  onClick={handlePrevReview}
                  aria-label="Previous review"
                  className="md:hidden w-8 h-8 rounded-full border border-[#E7E5DF] bg-white active:bg-[#0E3A2F] active:text-white text-[#12231E] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {allReviews.map((_: any, i: number) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setReviewOffset(i);
                        scrollMobileReviewTo(i);
                      }}
                      aria-label={`Review ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        i === reviewOffset ? "w-5 bg-[#0E3A2F]" : "w-1.5 bg-[#D8D4C9]"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleNextReview}
                  aria-label="Next review"
                  className="md:hidden w-8 h-8 rounded-full border border-[#E7E5DF] bg-white active:bg-[#0E3A2F] active:text-white text-[#12231E] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
          </Reveal>
        )}

        {/* ── 6B. "LOOK AT THIS ALSO" DISCOVERY PRODUCT GRID (Below Customer Reviews) ── */}
        {allProducts.length > 0 && (() => {
          // Rotate products so buyers discover fresh items right after reading reviews
          const rotated =
            allProducts.length > 2
              ? [...allProducts.slice(2), ...allProducts.slice(0, 2)]
              : allProducts;
          const lookAtProducts = rotated.slice(0, 10);

          return (
            <Reveal>
              <section className="bg-white rounded-3xl p-4 sm:p-7 border border-[#EAE8E2] shadow-[0_2px_14px_rgba(14,58,47,0.04)]">
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#12231E]">
                      Look at This Also
                    </h2>
                    <p className="text-xs text-[#5A6B65] mt-0.5">
                      More signature covers &amp; accessories picked for you
                    </p>
                  </div>
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0E3A2F] hover:text-[#0A2B23] transition-colors shrink-0"
                  >
                    <span>Explore All</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                  {lookAtProducts.map((product: any) => (
                    <ProductCard key={`also-${product.id}`} product={product} />
                  ))}
                </div>
              </section>
            </Reveal>
          );
        })()}

        {/* ── 7. DYNAMIC LUXURY DEVICE MODEL FINDER STUDIO CARD ── */}
        {showModelFinder && (
          <Reveal>
            <section className="relative overflow-visible rounded-3xl bg-gradient-to-br from-[#FBFBF9] via-white to-[#F2F5EE] border border-[#E4E7E0] px-5 py-6 sm:px-8 sm:py-9 lg:px-10 lg:py-10 shadow-[0_8px_28px_rgba(14,58,47,0.05)]">
              {/* Quiet architectural accent frame (clipped independently so autocomplete dropdown stays visible) */}
              <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
                <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0E3A2F] via-[#2C5E4F] to-transparent opacity-85" />
                <div className="absolute -top-24 -right-20 w-72 h-72 rounded-full bg-[#DCE6D0]/35 blur-3xl" />
                <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-[#0E3A2F]/[0.04] blur-3xl" />
              </div>

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-5 sm:gap-6 lg:gap-10">
                {/* Left Editorial Copy */}
                <div className="lg:col-span-5 space-y-2.5">
                  {hp.model_finder_eyebrow && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EDF2E8] border border-[#DCE5D3] text-[10px] font-bold uppercase tracking-[0.16em] text-[#0E3A2F]">
                      <Smartphone className="w-3 h-3 stroke-[2.2]" />
                      <span>{hp.model_finder_eyebrow}</span>
                    </span>
                  )}
                  <h2 className="font-serif text-xl sm:text-2xl lg:text-[27px] font-bold tracking-tight leading-snug text-[#12231E]">
                    {hp.model_finder_title || "Find Your Exact Phone Model"}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5A6B65] leading-relaxed max-w-md">
                    {hp.model_finder_subtitle ||
                      "Search by smartphone model, MagSafe series, lens shield, or charger — delivered nationwide with doorstep inspection."}
                  </p>
                </div>

                {/* Right Interactive Search Dock & Popular Chips */}
                <div className="lg:col-span-7 space-y-3">
                  <form onSubmit={handleModelFinderSubmit} className="relative">
                    <div className="flex items-center bg-white rounded-2xl border border-[#D9DDD4] focus-within:border-[#0E3A2F] focus-within:ring-4 focus-within:ring-[#0E3A2F]/10 p-1.5 pl-3.5 sm:pl-4 shadow-[0_4px_16px_rgba(14,58,47,0.06)] transition-all">
                      <Search className="w-4 h-4 text-[#5A6B65] shrink-0 mr-2.5" />
                      <input
                        type="text"
                        value={finderQuery}
                        onFocus={() => setFinderFocused(true)}
                        onBlur={() => setTimeout(() => setFinderFocused(false), 180)}
                        onChange={(e) => setFinderQuery(e.target.value)}
                        placeholder={
                          hp.model_finder_placeholder ||
                          "Type phone model (e.g. iPhone 16 Pro, S24 Ultra)..."
                        }
                        className="flex-1 bg-transparent text-xs sm:text-sm text-[#12231E] placeholder-[#7B8B85] focus:outline-none py-2 min-w-0"
                      />
                      {finderQuery && (
                        <button
                          type="button"
                          onClick={() => setFinderQuery("")}
                          aria-label="Clear search"
                          className="p-1.5 mr-1 rounded-full text-[#7B8B85] hover:text-[#12231E] hover:bg-[#F3F2EE] transition-colors cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="submit"
                        className="px-4 sm:px-6 py-2.5 rounded-xl bg-[#0E3A2F] hover:bg-[#0A2B23] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold tracking-wide transition-all cursor-pointer shrink-0 shadow-sm"
                      >
                        {hp.model_finder_button_text || "Search"}
                      </button>
                    </div>

                    {finderFocused && finderSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-2 bg-white text-[#12231E] rounded-2xl shadow-[0_16px_40px_rgba(14,58,47,0.14)] border border-[#E4E7E0] overflow-hidden z-30">
                        {finderSuggestions.map((item: any) => {
                          const img = getImageUrl(
                            item.images?.[0]?.url || item.images?.[0] || item.primary_image
                          );
                          const v0 = Array.isArray(item.variants) ? item.variants[0] : null;
                          const fBase = Number(v0?.price || 0) || Number(item.base_price || 0);
                          const fDisc = Number(v0?.discount_price || 0) || Number(item.discount_price || 0);
                          const price = fDisc > 0 && fDisc < fBase ? fDisc : fBase;
                          return (
                            <Link
                              key={item.id}
                              href={`/products/${item.slug}`}
                              className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F8F7F4] border-b border-[#F3F2EE] last:border-b-0 transition-colors"
                            >
                              <img
                                src={img}
                                alt={item.name}
                                className="w-10 h-10 rounded-lg object-cover bg-[#F4F3EF] border border-[#EAE8E2] shrink-0"
                                onError={(e) => {
                                  const t = e.currentTarget;
                                  t.onerror = null;
                                  t.src = PLACEHOLDER_PRODUCT_SVG;
                                }}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold text-[#12231E] truncate">
                                  {item.name}
                                </p>
                                {item.category?.name && (
                                  <p className="text-[11px] text-[#5A6B65] truncate">
                                    {item.category.name}
                                  </p>
                                )}
                              </div>
                              <span className="text-xs font-bold text-[#0E3A2F] shrink-0">
                                {formatCurrency(price)}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </form>

                  {modelQuickChips.length > 0 && (
                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5A6B65] shrink-0">
                        Popular
                      </span>
                      <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto sm:overflow-visible [scrollbar-width:none] pb-0.5 sm:pb-0">
                        {modelQuickChips.map((chip: string) => (
                          <button
                            key={chip}
                            type="button"
                            onClick={() =>
                              router.push(`/products?search=${encodeURIComponent(chip)}`)
                            }
                            className="shrink-0 px-3 py-1.5 rounded-full bg-white hover:bg-[#0E3A2F] text-[#12231E] hover:text-white border border-[#E2E6DD] hover:border-[#0E3A2F] text-[11px] font-medium transition-colors cursor-pointer shadow-[0_1px_2px_rgba(14,58,47,0.03)]"
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </Reveal>
        )}

        {/* ── 8. DYNAMIC TRUST BAR (One-Time Scroll-Peek on Mobile When Scrolled Into View, Then Free Swipe) ── */}
        {showTrustBar && trustBarItems.length > 0 && (
          <Reveal>
          <section
            ref={trustBarRef}
            onTouchStart={() => {
              trustPeekCancelledRef.current = true;
            }}
            onPointerDown={() => {
              trustPeekCancelledRef.current = true;
            }}
            className="flex flex-nowrap overflow-x-auto scroll-smooth snap-x snap-mandatory gap-2 pb-1 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:gap-3 lg:overflow-visible lg:pb-0"
          >
            {trustBarItems.map((item: any, idx: number) => {
              const isSupportPhone = item.icon === "phone" && whatsappNumber.length >= 10;
              const isInteractive = isSupportPhone || Boolean(item.href);
              const resolvedSubtitle =
                isSupportPhone && supportPhone ? supportPhone : item.subtitle;

              const inner = (
                <>
                  <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-[#E6F1ED] text-[#0E3A2F] flex items-center justify-center shrink-0 group-hover:bg-[#0E3A2F] group-hover:text-white transition-colors duration-200">
                    <TrustIcon icon={item.icon || "truck"} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <h5 className="font-semibold text-[12.5px] lg:text-sm text-[#12231E] group-hover:text-[#0E3A2F] leading-snug truncate transition-colors">
                        {item.title}
                      </h5>
                      {isInteractive && (
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#8B9A94] group-hover:text-[#0E3A2F] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] lg:text-xs text-[#5A6B65] mt-0.5 leading-snug">
                      {resolvedSubtitle}
                    </p>
                  </div>
                </>
              );

              const cardClass =
                "group min-w-[185px] sm:min-w-[205px] lg:min-w-0 shrink-0 snap-start bg-white rounded-2xl border border-[#EAE8E2] hover:border-[#0E3A2F]/35 px-3 py-2.5 lg:px-4 lg:py-3 shadow-[0_2px_10px_rgba(14,58,47,0.03)] hover:shadow-[0_6px_18px_rgba(14,58,47,0.08)] hover:-translate-y-0.5 flex items-center gap-2.5 lg:gap-3 text-left transition-all duration-200";

              if (isSupportPhone) {
                return (
                  <a
                    key={idx}
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${cardClass} cursor-pointer`}
                  >
                    {inner}
                  </a>
                );
              }

              if (item.href) {
                return (
                  <Link
                    key={idx}
                    href={item.href}
                    className={`${cardClass} cursor-pointer`}
                  >
                    {inner}
                  </Link>
                );
              }

              return (
                <div key={idx} className={cardClass}>
                  {inner}
                </div>
              );
            })}
          </section>
          </Reveal>
        )}
      </div>
    </div>
  );
}
