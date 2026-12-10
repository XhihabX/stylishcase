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
  "bg-[#E6F1ED] text-[#0E3A2F]",
  "bg-[#F8EAE8] text-[#7D2E28]",
  "bg-[#F6EFE2] text-[#6E4D1F]",
  "bg-[#F6E6EB] text-[#7A2B46]",
  "bg-[#E6EEF6] text-[#1E456B]",
  "bg-[#F7ECE2] text-[#7A441D]",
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

  if (n.includes("lens") || n.includes("camera")) {
    return (
      <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="30" height="30" rx="8" />
        <circle cx="18.5" cy="18.5" r="4.5" />
        <circle cx="18.5" cy="29.5" r="4.5" />
        <circle cx="29.5" cy="24" r="4.5" />
      </svg>
    );
  }

  if (n.includes("samsung") || n.includes("android") || n.includes("galaxy") || n.includes("oneplus") || n.includes("pixel")) {
    return (
      <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="14" y="6" width="20" height="36" rx="4.5" />
        <rect x="17.5" y="10" width="4.5" height="10" rx="2.2" />
        <circle cx="25.5" cy="13" r="1.4" fill="currentColor" />
      </svg>
    );
  }

  if (n.includes("charger") || n.includes("cable") || n.includes("adapter") || n.includes("power") || n.includes("gan")) {
    return (
      <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 7v6M28 7v6" />
        <rect x="19" y="13" width="12" height="14" rx="2.5" />
        <path d="M25 17l-2 3.5h2.5l-1.5 3.5" />
        <path d="M25 27v6c0 4-3 6-6 6s-6-2-6-6V16" />
      </svg>
    );
  }

  if (n.includes("glass") || n.includes("screen") || n.includes("protector") || n.includes("tempered")) {
    return (
      <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="21" y="6" width="15" height="29" rx="3" />
        <rect x="12" y="12" width="16" height="30" rx="3" fill="white" fillOpacity="0.5" />
        <line x1="16" y1="22" x2="23" y2="15" />
        <line x1="16" y1="30" x2="24" y2="22" />
      </svg>
    );
  }

  if (n.includes("accessor") || n.includes("audio") || n.includes("airpod") || n.includes("earbud") || n.includes("watch") || n.includes("gadget")) {
    return (
      <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
        <rect x="10" y="9" width="10" height="13" rx="3" />
        <circle cx="32" cy="15" r="5.5" />
        <rect x="12" y="27" width="8" height="12" rx="2" />
        <rect x="26" y="25" width="12" height="14" rx="3" />
      </svg>
    );
  }

  return (
    <svg className="w-7 h-7" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <rect x="12" y="7" width="24" height="34" rx="5" />
      <rect x="16" y="11" width="9" height="9" rx="2.2" />
      <circle cx="19" cy="14" r="1.2" fill="currentColor" />
      <circle cx="22.2" cy="17.2" r="1.2" fill="currentColor" />
      <line x1="19" y1="35" x2="29" y2="35" />
    </svg>
  );
}

export default function StorefrontHomePage() {
  const router = useRouter();
  const { data: sfData, isLoading } = useStorefrontProducts();
  const { data: sfCategories } = useStorefrontCategories();
  const { data: sfConfig } = useStorefrontConfig();

  const [activeSlide, setActiveSlide] = useState(0);
  const [finderQuery, setFinderQuery] = useState("");
  const [finderFocused, setFinderFocused] = useState(false);
  const [reviewOffset, setReviewOffset] = useState(0);
  const mobileReviewsRef = useRef<HTMLDivElement | null>(null);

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
        id: "studio-1",
        ribbonTop: "NEW COLLECTION",
        ribbonMain: "COD READY",
        title: "Elevate Your Everyday Carry",
        subtitle:
          "Discover precision-fit smartphone cases, MagSafe covers & mobile accessories — crafted for style and drop protection.",
        ctaText: "Shop Now",
        ctaHref: "/products",
        secondaryCtaText: "New Arrivals",
        secondaryCtaHref: "/products?sort=newest",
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
        {/* ── 1. DYNAMIC EDITORIAL HERO BANNER (Seamless Full-Bleed Background on Desktop & Mobile — Zero Lines or Seams) ── */}
        {showHero && (
          <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#ECE1D1] shadow-[0_10px_32px_rgba(14,58,47,0.07)] min-h-[210px] sm:min-h-[275px] lg:min-h-[360px] xl:min-h-[395px] flex items-center">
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
              className="hero-slide-enter relative z-10 w-[58%] sm:w-[53%] lg:w-[47%] pl-3.5 pr-1 py-4 sm:pl-6 sm:pr-2 sm:py-6 lg:pl-8 lg:pr-4 lg:py-7 xl:pl-10 flex flex-col items-start text-left"
            >
              <div className="min-h-[16px] sm:min-h-[18px] mb-1 sm:mb-2 flex items-center">
                {(currentHero.ribbonTop || currentHero.ribbonMain) && (
                  <p className="inline-flex flex-wrap items-center gap-1.5 text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.16em] sm:tracking-[0.2em] uppercase text-[#0E3A2F]/80">
                    {currentHero.ribbonTop && <span>{currentHero.ribbonTop}</span>}
                    {currentHero.ribbonTop && currentHero.ribbonMain && (
                      <span className="w-1 h-1 rounded-full bg-[#0E3A2F]/40" />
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

        {/* ── 2. DYNAMIC DOUBLE-RING CIRCULAR PASTEL CATEGORY MEDALLIONS ── */}
        {showCategories && (
          <section className="py-1">
            <div className="stagger-grid flex items-start justify-start sm:justify-between gap-4 sm:gap-5 overflow-x-auto pt-2 pb-2.5 [scrollbar-width:none]">
              {categoryTiles.map((cat, idx) => {
                const pastelClass = PASTEL_CIRCLE_CLASSES[idx % PASTEL_CIRCLE_CLASSES.length];
                return (
                  <Link
                    key={cat.id}
                    href={cat.href}
                    className="flex flex-col items-center gap-2.5 shrink-0 w-[80px] sm:w-[96px] group text-center active:scale-95 transition-transform"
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
                className="flex flex-col items-center gap-2.5 shrink-0 w-[80px] sm:w-[96px] group text-center active:scale-95 transition-transform"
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

        {/* ── 4. DYNAMIC PASTEL EDITORIAL PROMO CARDS ── */}
        {showPromoCards && promoCards.length > 0 && (
          <Reveal>
          <section className="stagger-grid flex md:grid md:grid-cols-3 gap-3 md:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-1 [scrollbar-width:none]">
            {promoCards.map((card: any) => (
              <Link
                key={card.id}
                href={card.href}
                className={`group relative overflow-hidden rounded-3xl ${card.bg} border ${card.border} w-[82vw] max-w-[320px] md:w-auto md:max-w-none shrink-0 snap-start min-h-[154px] md:min-h-[204px] flex items-stretch justify-between shadow-[0_2px_14px_rgba(14,58,47,0.04)] hover:shadow-[0_10px_28px_rgba(14,58,47,0.09)] transition-all duration-300 md:hover:-translate-y-0.5`}
              >
                <div className="w-[55%] p-5 md:p-7 flex flex-col justify-between z-10">
                  <div className="space-y-1">
                    <span className={`block text-[10.5px] md:text-[11px] font-semibold uppercase tracking-wider ${card.kickerColor}`}>
                      {card.kicker}
                    </span>
                    <h3 className="font-serif text-[18px] md:text-[22px] font-bold text-[#12231E] leading-[1.2] whitespace-pre-line line-clamp-2">
                      {card.title}
                    </h3>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0E3A2F] pt-3 group-hover:translate-x-1 transition-transform">
                    <span>{card.buttonText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="w-[45%] relative overflow-hidden shrink-0">
                  <img
                    src={card.image}
                    alt={card.title.replace("\n", " ")}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.src = card.fallbackImage;
                    }}
                  />
                  <div
                    className={`absolute inset-y-0 left-0 w-8 md:w-10 bg-gradient-to-r ${card.fadeFrom} to-transparent pointer-events-none`}
                  />
                </div>
              </Link>
            ))}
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

        {/* ── 7. DYNAMIC DEEP FOREST PINE PHONE MODEL FINDER BANNER ── */}
        {showModelFinder && (
          <Reveal>
          <section className="rounded-3xl bg-[#0E3A2F] text-white px-6 py-8 sm:px-10 sm:py-10 shadow-[0_12px_34px_rgba(14,58,47,0.18)] relative overflow-visible">
            <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
              <div className="absolute -top-24 -left-16 w-72 h-72 rounded-full bg-[#1C5A4A]/45 blur-2xl" />
              <div className="absolute -bottom-24 right-10 w-80 h-80 rounded-full bg-[#D6E2C5]/[0.07] blur-3xl" />
              <svg
                className="absolute right-4 top-1/2 -translate-y-1/2 w-64 h-64 text-white/[0.04]"
                viewBox="0 0 200 200"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="100" cy="100" r="85" />
                <circle cx="100" cy="100" r="58" />
                <path d="M100 15 C140 60, 140 140, 100 185 C60 140, 60 60, 100 15 Z" />
              </svg>
            </div>

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10">
              <div className="lg:col-span-6 flex items-start sm:items-center gap-4 sm:gap-5">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white text-[#0E3A2F] flex items-center justify-center shrink-0 shadow-lg">
                  <Smartphone className="w-7 h-7 stroke-[1.8]" />
                </div>
                <div className="space-y-1.5">
                  {hp.model_finder_eyebrow && (
                    <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-[#D6E2C5]">
                      {hp.model_finder_eyebrow}
                    </span>
                  )}
                  <h2 className="font-serif text-xl sm:text-2xl lg:text-[26px] font-bold tracking-tight leading-snug">
                    {hp.model_finder_title || "Find Your Exact Phone Model"}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#E4ECDC]/80 max-w-md leading-relaxed">
                    {hp.model_finder_subtitle ||
                      "Search by smartphone model, MagSafe series, lens shield, or charger — delivered nationwide with doorstep inspection."}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <form onSubmit={handleModelFinderSubmit} className="relative">
                  <div className="flex items-center bg-white rounded-full p-1.5 pl-4 shadow-md">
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
                    <button
                      type="submit"
                      className="px-5 sm:px-6 py-2.5 rounded-full bg-[#D6E2C5] hover:bg-[#C6D6B1] text-[#0E3A2F] text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
                    >
                      {hp.model_finder_button_text || "Search"}
                    </button>
                  </div>

                  {finderFocused && finderSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-2 bg-white text-[#12231E] rounded-2xl shadow-2xl border border-[#EAE8E2] overflow-hidden z-30">
                      {finderSuggestions.map((item: any) => {
                        const img = getImageUrl(item.images?.[0] || item.primary_image);
                        const price = item.discount_price || item.base_price || 0;
                        return (
                          <Link
                            key={item.id}
                            href={`/products/${item.slug}`}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F8F7F4] border-b border-[#F3F2EE] last:border-b-0 transition-colors"
                          >
                            <img
                              src={img}
                              alt={item.name}
                              className="w-10 h-10 rounded-lg object-cover bg-[#F4F3EF] shrink-0"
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
                              <p className="text-[11px] text-[#5A6B65] truncate">
                                {item.category?.name || "Accessory"}
                              </p>
                            </div>
                            <span className="text-xs font-bold text-[#C94A3D] shrink-0">
                              {formatCurrency(price)}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </form>

                {modelQuickChips.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pl-1">
                    <span className="text-[11px] text-[#D6E2C5]/80 font-medium mr-1">Popular:</span>
                    {modelQuickChips.map((chip: string) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => router.push(`/products?search=${encodeURIComponent(chip)}`)}
                        className="px-3 py-1 rounded-full bg-white/10 hover:bg-[#D6E2C5] text-[#E4ECDC] hover:text-[#0E3A2F] border border-white/15 text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
          </Reveal>
        )}

        {/* ── 8. DYNAMIC TRUST BAR (Single Horizontal Row on Mobile & Desktop + Uniform Hover on All 4 Cards) ── */}
        {showTrustBar && trustBarItems.length > 0 && (
          <Reveal>
          <section className="flex flex-nowrap overflow-x-auto snap-x snap-mandatory gap-2 pb-1 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:gap-3 lg:overflow-visible lg:pb-0">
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
