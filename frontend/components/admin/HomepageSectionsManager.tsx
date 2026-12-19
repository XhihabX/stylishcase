"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  UploadCloud,
  Loader2,
  Eye,
  EyeOff,
  Sparkles,
  Image as ImageIcon,
  LayoutGrid,
  Star,
  Smartphone,
  ShieldCheck,
  Layers,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Check,
  RotateCcw,
  Pencil,
} from "lucide-react";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { useStorefrontCategories, useStorefrontProducts } from "@/lib/hooks/useStorefront";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { useAdminLang } from "@/lib/context/AdminLanguageContext";

export interface HeroSlideItem {
  id: string;
  ribbon_top: string;
  ribbon_main: string;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_url: string;
  secondary_cta_text: string;
  secondary_cta_url: string;
  image: string;
}

export interface PromoCardItem {
  id: string;
  kicker: string;
  title: string;
  button_text: string;
  link_url: string;
  category_id: string;
  theme: "sage" | "sand" | "mist" | "mint" | "blush";
  image: string;
}

export interface TrustBarItem {
  icon: "truck" | "rotate" | "shield" | "phone" | "sparkles" | "award";
  title: string;
  subtitle: string;
  href: string;
}

export interface HomepageReviewItem {
  id: number;
  name: string;
  location: string;
  avatar_url: string;
  rating: number;
  comment: string;
  verified: boolean;
}

export interface HomepageConfigState {
  show_hero: boolean;
  hero_slides: HeroSlideItem[];
  hero_badges: string[];
  show_categories: boolean;
  categories_limit: number;
  show_cover_spotlight: boolean;
  cover_spotlight_title: string;
  cover_spotlight_subtitle: string;
  cover_spotlight_product_ids: number[];
  cover_spotlight_images: Record<string, string>;
  show_top_picks: boolean;
  top_picks_title: string;
  top_picks_cta_text: string;
  top_picks_cta_url: string;
  top_picks_sort: "featured" | "newest" | "deals";
  top_picks_limit: number;
  show_promo_cards: boolean;
  promo_cards: PromoCardItem[];
  show_category_shelves: boolean;
  category_shelves_limit: number;
  category_shelves_per_row: number;
  show_reviews: boolean;
  reviews_title: string;
  reviews_subtitle: string;
  show_model_finder: boolean;
  model_finder_eyebrow: string;
  model_finder_title: string;
  model_finder_subtitle: string;
  model_finder_placeholder: string;
  model_finder_button_text: string;
  model_finder_chips: string[];
  show_trust_bar: boolean;
  trust_bar_items: TrustBarItem[];
}

export const DEFAULT_HOMEPAGE_STATE: HomepageConfigState = {
  show_hero: true,
  hero_slides: [
    {
      id: "slide-1",
      ribbon_top: "NEW COLLECTION",
      ribbon_main: "COD READY",
      title: "Elevate Your Everyday Carry",
      subtitle:
        "Discover precision-fit smartphone cases, MagSafe covers & mobile accessories — crafted for style and drop protection.",
      cta_text: "Shop Now",
      cta_url: "/products",
      secondary_cta_text: "New Arrivals",
      secondary_cta_url: "/products?sort=newest",
      image: "/hero-cases.jpg",
    },
    {
      id: "slide-2",
      ribbon_top: "BESTSELLERS",
      ribbon_main: "MAGSAFE",
      title: "Designed for Every Flagship",
      subtitle:
        "Shockproof bumpers, non-yellowing clear acrylics, and 9H camera lens shields with nationwide Cash on Delivery.",
      cta_text: "Explore Cases",
      cta_url: "/products?sort=newest",
      secondary_cta_text: "Best Deals",
      secondary_cta_url: "/products?sort=deals",
      image: "/hero-cases.jpg",
    },
  ],
  hero_badges: ["Premium Quality", "Best Prices", "Nationwide COD"],
  show_categories: true,
  categories_limit: 7,
  show_cover_spotlight: true,
  cover_spotlight_title: "Covers in Focus",
  cover_spotlight_subtitle: "Handpicked magnetic cases & everyday essentials",
  cover_spotlight_product_ids: [],
  cover_spotlight_images: {},
  show_top_picks: true,
  top_picks_title: "Top Picks For You",
  top_picks_cta_text: "See All Deals",
  top_picks_cta_url: "/products?sort=deals",
  top_picks_sort: "featured",
  top_picks_limit: 10,
  show_promo_cards: true,
  promo_cards: [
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
  ],
  show_category_shelves: true,
  category_shelves_limit: 3,
  category_shelves_per_row: 5,
  show_reviews: true,
  reviews_title: "Loved By Thousands",
  reviews_subtitle: "Verified feedback from smartphone owners across Bangladesh",
  show_model_finder: true,
  model_finder_eyebrow: "Exact Fit Guarantee",
  model_finder_title: "Find Your Exact Phone Model",
  model_finder_subtitle:
    "Search by smartphone model, MagSafe series, lens shield, or charger — delivered nationwide with doorstep inspection.",
  model_finder_placeholder: "Type phone model (e.g. iPhone 16 Pro, S24 Ultra)...",
  model_finder_button_text: "Search",
  model_finder_chips: [],
  show_trust_bar: true,
  trust_bar_items: [
    { icon: "truck", title: "Fast Delivery", subtitle: "Dhaka ৳70 · Outside ৳130", href: "" },
    { icon: "rotate", title: "7-Day Exchange", subtitle: "Easy model replacement", href: "/terms" },
    { icon: "shield", title: "Cash on Delivery", subtitle: "Inspect before paying", href: "" },
    { icon: "phone", title: "Dedicated Support", subtitle: "Sat–Thu · Order & fit help", href: "/contact" },
  ],
};

interface Props {
  homepage: HomepageConfigState;
  setHomepage: React.Dispatch<React.SetStateAction<HomepageConfigState>>;
  reviews: HomepageReviewItem[];
  setReviews: React.Dispatch<React.SetStateAction<HomepageReviewItem[]>>;
  fc: string;
}

export default function HomepageSectionsManager({
  homepage,
  setHomepage,
  reviews,
  setReviews,
  fc,
}: Props) {
  const { data: categories } = useStorefrontCategories();
  const { data: productsRes } = useStorefrontProducts({ per_page: 100 });
  const { toast } = useAdminFeedback();
  const { t } = useAdminLang();
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [spotlightSearch, setSpotlightSearch] = useState("");
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const allCatalogProducts: any[] = Array.isArray(productsRes)
    ? productsRes
    : productsRes?.data || [];

  const selectedSpotlightIds: number[] = Array.isArray(homepage.cover_spotlight_product_ids)
    ? homepage.cover_spotlight_product_ids
    : [];

  const toggleSpotlightProduct = (productId: number) => {
    const exists = selectedSpotlightIds.includes(productId);
    const next = exists
      ? selectedSpotlightIds.filter((id) => id !== productId)
      : [...selectedSpotlightIds, productId];
    setHomepage({ ...homepage, cover_spotlight_product_ids: next });
  };

  const moveSpotlightProduct = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= selectedSpotlightIds.length) return;
    const next = [...selectedSpotlightIds];
    [next[index], next[target]] = [next[target], next[index]];
    setHomepage({ ...homepage, cover_spotlight_product_ids: next });
  };

  const filteredCatalogForSpotlight = allCatalogProducts.filter((p: any) => {
    const q = spotlightSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      String(p.name || "").toLowerCase().includes(q) ||
      String(p.sku_prefix || "").toLowerCase().includes(q) ||
      String(p.category?.name || "").toLowerCase().includes(q)
    );
  });

  const parentCategories = (Array.isArray(categories) ? categories : []).filter(
    (c: any) => !c.parent_id
  );

  const uploadImage = async (file: File, key: string, onSuccess: (url: string) => void) => {
    setUploadingKey(key);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const { adminClient } = await import("@/lib/api/adminClient");
      const res = await adminClient.post("/settings/upload-image", formData);
      if (res.data?.image_url) {
        onSuccess(res.data.image_url);
        toast.success("Image uploaded successfully.");
      }
    } catch (err: any) {
      toast.error("Upload failed: " + (err.response?.data?.message || err.message));
    } finally {
      setUploadingKey(null);
    }
  };

  const ToggleButton = ({
    checked,
    onChange,
  }: {
    checked: boolean;
    onChange: (next: boolean) => void;
  }) => (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
        checked
          ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/30"
          : "bg-slate-500/15 text-slate-400 border-slate-500/30"
      }`}
    >
      {checked ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
      <span>{checked ? t("Visible", "দেখাবে") : t("Hidden", "লুকানো")}</span>
    </button>
  );

  const moveSlide = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= homepage.hero_slides.length) return;
    const next = [...homepage.hero_slides];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setHomepage({ ...homepage, hero_slides: next });
  };

  const HOMEPAGE_LIST = [
    {
      id: "hero",
      title: t("1. Hero Banner Slider", "১. হিরো ব্যানার স্লাইডার"),
      subtitle: t(
        "Main homepage slides, 16:9 banners, headlines, ribbons & CTA buttons",
        "হোমপেজের মেইন ব্যানার স্লাইড, হেডলাইন, রিবন ও বাটন এডিট করুন"
      ),
      summary: t(
        `${homepage.hero_slides.length} slide${homepage.hero_slides.length !== 1 ? "s" : ""}`,
        `${homepage.hero_slides.length}টি স্লাইড`
      ),
      icon: ImageIcon,
      color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
      visible: homepage.show_hero,
      onToggle: (v: boolean) => setHomepage({ ...homepage, show_hero: v }),
    },
    {
      id: "spotlight",
      title: t("2. Spotlight Highlighted Products", "২. স্পটলাইট হাইলাইট প্রোডাক্টস"),
      subtitle: t(
        "Sliding showcase carousel right under Categories with custom showcase photos",
        "ক্যাটাগরির নিচে স্লাইডিং শোকেস প্রোডাক্ট ও কাস্টম ছবি সিলেক্ট করুন"
      ),
      summary:
        selectedSpotlightIds.length > 0
          ? t(`${selectedSpotlightIds.length} picked`, `${selectedSpotlightIds.length}টি সিলেক্টেড`)
          : t("Auto featured", "অটো ফিচার্ড"),
      icon: Sparkles,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      visible: homepage.show_cover_spotlight,
      onToggle: (v: boolean) => setHomepage({ ...homepage, show_cover_spotlight: v }),
    },
    {
      id: "catalog_rows",
      title: t("3. Categories Strip, Top Picks & Category Shelves", "৩. ক্যাটাগরি, টপ পিকস ও ক্যাটাগরি শেল্ফ"),
      subtitle: t(
        "Category medallions limit, Top Picks title/sort/count, and per-category product rows",
        "ক্যাটাগরি আইকন সংখ্যা, টপ পিকস টাইটেল/সর্টিং ও প্রতি ক্যাটাগরির প্রোডাক্ট রো কন্ট্রোল করুন"
      ),
      summary: t(
        `Top ${homepage.top_picks_limit} · ${homepage.category_shelves_limit} shelves`,
        `টপ ${homepage.top_picks_limit} · ${homepage.category_shelves_limit} শেল্ফ`
      ),
      icon: LayoutGrid,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      visible: homepage.show_categories || homepage.show_top_picks || homepage.show_category_shelves,
      onToggle: null as null | ((v: boolean) => void),
    },
    {
      id: "promo_cards",
      title: t("4. Editorial Promo Cards (3-Card Strip)", "৪. প্রোমো কার্ড সেকশন (৩টি কার্ড)"),
      subtitle: t(
        "3 pastel promotional cards with custom themes, links, and studio photos",
        "৩টি প্রোমো কার্ডের টাইটেল, কালার থিম, লিংক ও ছবি এডিট করুন"
      ),
      summary: t(`${homepage.promo_cards.length} cards`, `${homepage.promo_cards.length}টি কার্ড`),
      icon: Layers,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
      visible: homepage.show_promo_cards,
      onToggle: (v: boolean) => setHomepage({ ...homepage, show_promo_cards: v }),
    },
    {
      id: "reviews",
      title: t("5. Customer Reviews Carousel", "৫. কাস্টমার রিভিউ"),
      subtitle: t(
        "Verified customer testimonials, ratings, cities, and reviewer avatars",
        "কাস্টমারদের রিভিউ, রেটিং, শহর ও প্রোফাইল ছবি যোগ বা এডিট করুন"
      ),
      summary: t(
        `${reviews.length} review${reviews.length !== 1 ? "s" : ""}`,
        `${reviews.length}টি রিভিউ`
      ),
      icon: Star,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      visible: homepage.show_reviews,
      onToggle: (v: boolean) => setHomepage({ ...homepage, show_reviews: v }),
    },
    {
      id: "model_finder",
      title: t("6. Phone Model Finder Banner", "৬. ফোন মডেল ফাইন্ডার ব্যানার"),
      subtitle: t(
        "Exact Fit Guarantee search box, headline, placeholder, and quick model chips",
        "ফোন মডেল সার্চ বক্স, হেডলাইন ও কুইক মডেল চিপস এডিট করুন"
      ),
      summary:
        homepage.model_finder_chips.length > 0
          ? t(`${homepage.model_finder_chips.length} chips`, `${homepage.model_finder_chips.length}টি চিপ`)
          : t("Auto chips", "অটো চিপস"),
      icon: Smartphone,
      color: "text-teal-400 bg-teal-500/10 border-teal-500/20",
      visible: homepage.show_model_finder,
      onToggle: (v: boolean) => setHomepage({ ...homepage, show_model_finder: v }),
    },
    {
      id: "trust_bar",
      title: t("7. Bottom Trust Bar (4 Service Cards)", "৭. নিচের ট্রাস্ট বার (৪টি সার্ভিস কার্ড)"),
      subtitle: t(
        "Delivery rates, 7-day exchange, COD inspection, and support badges above footer",
        "ফুটারের উপরে ডেলিভারি, এক্সচেঞ্জ, ক্যাশ অন ডেলিভারি ও সাপোর্ট কার্ড এডিট করুন"
      ),
      summary: t(`${homepage.trust_bar_items.length} badges`, `${homepage.trust_bar_items.length}টি কার্ড`),
      icon: ShieldCheck,
      color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      visible: homepage.show_trust_bar,
      onToggle: (v: boolean) => setHomepage({ ...homepage, show_trust_bar: v }),
    },
  ];

  const activeMeta = HOMEPAGE_LIST.find((s) => s.id === activeSection) || null;

  return (
    <div className="space-y-6 animate-fade-in w-full min-w-0">
      {!activeSection ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/50 pb-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-400" />
                {t("Homepage Sections List", "হোমপেজ সেকশন লিস্ট")}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {t(
                  "Click any section below to edit its banners, text, products, or visibility.",
                  "নিচের যেকোনো সেকশনে ক্লিক করে ব্যানার, লেখা, প্রোডাক্ট বা ভিজিবিলিটি এডিট করুন।"
                )}
              </p>
            </div>
            <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 self-start sm:self-auto">
              {t(`${HOMEPAGE_LIST.length} Editable Sections`, `${HOMEPAGE_LIST.length}টি সেকশন`)}
            </span>
          </div>

          <div className="divide-y divide-border/60 rounded-2xl border border-border/80 bg-card/60 overflow-hidden shadow-sm">
            {HOMEPAGE_LIST.map((sec) => {
              const Icon = sec.icon;
              return (
                <div
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveSection(sec.id);
                    }
                  }}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:px-5 hover:bg-accent/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${sec.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                          {sec.title}
                        </h3>
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-accent text-muted-foreground">
                          {sec.summary}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {sec.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 shrink-0 pl-13 sm:pl-0">
                    {sec.onToggle && (
                      <div onClick={(e) => e.stopPropagation()}>
                        <ToggleButton checked={sec.visible} onChange={sec.onToggle} />
                      </div>
                    )}
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20 text-xs font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <Pencil className="h-3 w-3" />
                      {t("Edit", "এডিট")}
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/50">
          <button
            type="button"
            onClick={() => setActiveSection(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent/70 hover:bg-accent border border-border text-xs font-bold text-foreground transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("Back to Homepage Sections", "সব সেকশনে ফিরে যান")}
          </button>
          {activeMeta && (
            <span className="text-xs font-bold text-primary">
              {t("Editing:", "এডিট করছেন:")} {activeMeta.title}
            </span>
          )}
        </div>
      )}

      {/* ── SECTION 1: HERO BANNER SLIDER ── */}
      {activeSection === "hero" && (
      <div className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="h-4 w-4 text-indigo-400" />
            <div>
              <h3 className="text-sm font-bold text-foreground">1. Hero Banner Slider</h3>
              <p className="text-[11px] text-muted-foreground">
                Add unlimited slides, upload 16:9 banners, edit headlines, ribbons, and CTA buttons.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setHomepage({
                  ...homepage,
                  hero_slides: [
                    ...homepage.hero_slides,
                    {
                      id: `slide-${Date.now()}`,
                      ribbon_top: "FEATURED",
                      ribbon_main: "NEW DROP",
                      title: "New Mobile Accessories",
                      subtitle: "Precision-fit protection delivered nationwide with COD.",
                      cta_text: "Shop Now",
                      cta_url: "/products",
                      secondary_cta_text: "New Arrivals",
                      secondary_cta_url: "/products?sort=newest",
                      image: "/hero-cases.jpg",
                    },
                  ],
                })
              }
              className="admin-btn-primary text-xs py-1.5 px-3"
            >
              <Plus className="h-3.5 w-3.5" /> Add Slide
            </button>
            <ToggleButton
              checked={homepage.show_hero}
              onChange={(v) => setHomepage({ ...homepage, show_hero: v })}
            />
          </div>
        </div>

        <div className="space-y-4">
          {homepage.hero_slides.map((slide, idx) => (
            <div
              key={slide.id || idx}
              className="p-4 rounded-xl bg-accent/20 border border-border/70 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  Slide #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveSlide(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 rounded hover:bg-accent disabled:opacity-30 cursor-pointer"
                    title="Move Up"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSlide(idx, 1)}
                    disabled={idx === homepage.hero_slides.length - 1}
                    className="p-1 rounded hover:bg-accent disabled:opacity-30 cursor-pointer"
                    title="Move Down"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                  {homepage.hero_slides.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setHomepage({
                          ...homepage,
                          hero_slides: homepage.hero_slides.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      title="Delete Slide"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">Headline</label>
                  <input
                    className={fc}
                    value={slide.title}
                    onChange={(e) => {
                      const next = [...homepage.hero_slides];
                      next[idx] = { ...slide, title: e.target.value };
                      setHomepage({ ...homepage, hero_slides: next });
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground">Ribbon Top</label>
                    <input
                      className={fc}
                      placeholder="NEW COLLECTION"
                      value={slide.ribbon_top}
                      onChange={(e) => {
                        const next = [...homepage.hero_slides];
                        next[idx] = { ...slide, ribbon_top: e.target.value };
                        setHomepage({ ...homepage, hero_slides: next });
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground">Ribbon Main</label>
                    <input
                      className={fc}
                      placeholder="COD READY"
                      value={slide.ribbon_main}
                      onChange={(e) => {
                        const next = [...homepage.hero_slides];
                        next[idx] = { ...slide, ribbon_main: e.target.value };
                        setHomepage({ ...homepage, hero_slides: next });
                      }}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[11px] font-semibold text-muted-foreground">Subtitle</label>
                  <textarea
                    className={`${fc} h-16 resize-none`}
                    value={slide.subtitle}
                    onChange={(e) => {
                      const next = [...homepage.hero_slides];
                      next[idx] = { ...slide, subtitle: e.target.value };
                      setHomepage({ ...homepage, hero_slides: next });
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground">Primary Button</label>
                    <input
                      className={fc}
                      value={slide.cta_text}
                      onChange={(e) => {
                        const next = [...homepage.hero_slides];
                        next[idx] = { ...slide, cta_text: e.target.value };
                        setHomepage({ ...homepage, hero_slides: next });
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground">Primary URL</label>
                    <input
                      className={fc}
                      value={slide.cta_url}
                      onChange={(e) => {
                        const next = [...homepage.hero_slides];
                        next[idx] = { ...slide, cta_url: e.target.value };
                        setHomepage({ ...homepage, hero_slides: next });
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground">Secondary Button</label>
                    <input
                      className={fc}
                      placeholder="Optional"
                      value={slide.secondary_cta_text}
                      onChange={(e) => {
                        const next = [...homepage.hero_slides];
                        next[idx] = { ...slide, secondary_cta_text: e.target.value };
                        setHomepage({ ...homepage, hero_slides: next });
                      }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground">Secondary URL</label>
                    <input
                      className={fc}
                      value={slide.secondary_cta_url}
                      onChange={(e) => {
                        const next = [...homepage.hero_slides];
                        next[idx] = { ...slide, secondary_cta_url: e.target.value };
                        setHomepage({ ...homepage, hero_slides: next });
                      }}
                    />
                  </div>
                </div>

                {/* Banner Image Upload */}
                <div className="sm:col-span-2 flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-1">
                  {slide.image && (
                    <img
                      src={slide.image.startsWith("/") && !slide.image.startsWith("/storage") ? slide.image : getImageUrl(slide.image)}
                      alt={slide.title}
                      className="w-28 h-16 rounded-lg object-cover border border-border shrink-0"
                    />
                  )}
                  <div className="flex-1 w-full space-y-1.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        id={`hero-slide-upload-${idx}`}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          uploadImage(file, `hero_${idx}`, (url) => {
                            const next = [...homepage.hero_slides];
                            next[idx] = { ...slide, image: url };
                            setHomepage({ ...homepage, hero_slides: next });
                          });
                        }}
                      />
                      <label
                        htmlFor={`hero-slide-upload-${idx}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
                      >
                        {uploadingKey === `hero_${idx}` ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <UploadCloud className="h-3.5 w-3.5" />
                        )}
                        <span>Upload 16:9 Banner</span>
                      </label>
                      <span className="text-[10px] text-muted-foreground">Recommended: 1600×900px JPG/WEBP</span>
                    </div>
                    <input
                      className={fc}
                      placeholder="/hero-cases.jpg or uploaded image path"
                      value={slide.image}
                      onChange={(e) => {
                        const next = [...homepage.hero_slides];
                        next[idx] = { ...slide, image: e.target.value };
                        setHomepage({ ...homepage, hero_slides: next });
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 3 Hero Inline Trust Badges */}
        <div className="space-y-1.5 pt-1">
          <label className="text-xs font-semibold text-foreground">Hero Inline Trust Badges (3 short items)</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {[0, 1, 2].map((bIdx) => (
              <input
                key={bIdx}
                className={fc}
                value={homepage.hero_badges[bIdx] || ""}
                onChange={(e) => {
                  const next = [...homepage.hero_badges];
                  next[bIdx] = e.target.value;
                  setHomepage({ ...homepage, hero_badges: next });
                }}
              />
            ))}
          </div>
        </div>
      </div>
      )}

      {/* ── SECTION 2B: SPOTLIGHT HIGHLIGHTED PRODUCTS CAROUSEL ── */}
      {activeSection === "spotlight" && (
      <div className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <div>
              <h3 className="text-sm font-bold text-foreground">
                2B. Spotlight Products Showcase (Sliding Highlight Carousel)
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Pick specific products to highlight right under Categories — or leave empty to auto-select featured covers.
              </p>
            </div>
          </div>
          <ToggleButton
            checked={homepage.show_cover_spotlight}
            onChange={(v) => setHomepage({ ...homepage, show_cover_spotlight: v })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Section Title</label>
            <input
              className={fc}
              value={homepage.cover_spotlight_title}
              onChange={(e) => setHomepage({ ...homepage, cover_spotlight_title: e.target.value })}
              placeholder="Covers in Focus"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Section Subtitle</label>
            <input
              className={fc}
              value={homepage.cover_spotlight_subtitle}
              onChange={(e) => setHomepage({ ...homepage, cover_spotlight_subtitle: e.target.value })}
              placeholder="Handpicked magnetic cases & everyday essentials"
            />
          </div>
        </div>

        {/* Recommended Showcase Image Ratio & Size Guide */}
        <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 px-3.5 py-2.5 text-[11px] text-foreground space-y-1">
          <p className="font-bold text-cyan-400">
            Recommended Showcase Image Ratio (শোকেস ইমেজের আদর্শ সাইজ ও রেশিও):
          </p>
          <p className="text-muted-foreground leading-relaxed">
            • <strong className="text-foreground">Best:</strong> <span className="font-mono text-foreground">3:4</span> or <span className="font-mono text-foreground">4:5</span> Portrait (<span className="font-mono">800×1000 px</span> / <span className="font-mono">900×1200 px</span>), <strong className="text-foreground">Transparent PNG / WebP</strong> — ব্যাকগ্রাউন্ড ছাড়া পোর্ট্রেট ছবি দিলে 3D ভাসমান ইফেক্ট সবচেয়ে বড় ও সুন্দর দেখায়।
          </p>
          <p className="text-muted-foreground leading-relaxed">
            • <strong className="text-foreground">Alternative:</strong> <span className="font-mono text-foreground">1:1 Square</span> (<span className="font-mono">1000×1000 px</span>, PNG/JPG/WebP) দিলেও সুন্দরভাবে বড় হয়ে দেখাবে।
          </p>
        </div>

        {/* Selected Highlighted Products (Ordered) */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-foreground">
              Highlighted Products ({selectedSpotlightIds.length === 0 ? "Automatic Mode" : `${selectedSpotlightIds.length} Selected`})
            </span>
            {selectedSpotlightIds.length > 0 && (
              <button
                type="button"
                onClick={() => setHomepage({ ...homepage, cover_spotlight_product_ids: [] })}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Reset to Automatic
              </button>
            )}
          </div>

          {selectedSpotlightIds.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/80 bg-accent/15 px-4 py-3 text-xs text-muted-foreground">
              <strong>Automatic Selection Active:</strong> The storefront automatically highlights your top featured phone covers. Select products below to pin your own custom lineup.
            </div>
          ) : (
            <div className="space-y-1.5">
              {selectedSpotlightIds.map((pid, idx) => {
                const prod = allCatalogProducts.find((p: any) => Number(p.id) === Number(pid));
                const customShowcaseImg = homepage.cover_spotlight_images?.[String(pid)];
                const rawImg = customShowcaseImg || prod?.images?.[0]?.url || prod?.images?.[0]?.image_url;
                const imgSrc = rawImg ? getImageUrl(rawImg) : PLACEHOLDER_PRODUCT_SVG;
                return (
                  <div
                    key={pid}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-accent/25 border border-border/70"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[11px] font-mono font-bold text-muted-foreground w-5 text-center shrink-0">
                        #{idx + 1}
                      </span>
                      <img
                        src={imgSrc}
                        alt={prod?.name || `Product #${pid}`}
                        className="h-10 w-10 rounded-lg object-contain p-0.5 border border-border shrink-0 bg-muted"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-foreground truncate">
                          {prod?.name || `Product #${pid}`}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {prod?.category?.name || "Catalog"} · {prod ? formatCurrency(Number(prod.discount_price || prod.base_price || 0)) : ""}
                          {customShowcaseImg && <span className="ml-1.5 text-cyan-400 font-semibold">• Custom Image</span>}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <label
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-border hover:bg-accent text-[10px] font-bold text-foreground cursor-pointer"
                        title="Upload custom showcase image (3:4 or 4:5 Portrait PNG/WebP recommended, 800×1000 px)"
                      >
                        {uploadingKey === `spotlight-${pid}` ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <UploadCloud className="h-3 w-3 text-primary" />
                        )}
                        <span className="hidden sm:inline">
                          {customShowcaseImg ? "Change Image" : "Custom Image"}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/webp,image/jpeg"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            uploadImage(file, `spotlight-${pid}`, (url) => {
                              setHomepage({
                                ...homepage,
                                cover_spotlight_images: {
                                  ...(homepage.cover_spotlight_images || {}),
                                  [String(pid)]: url,
                                },
                              });
                            });
                            e.target.value = "";
                          }}
                        />
                      </label>
                      {customShowcaseImg && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextImgs = { ...(homepage.cover_spotlight_images || {}) };
                            delete nextImgs[String(pid)];
                            setHomepage({ ...homepage, cover_spotlight_images: nextImgs });
                          }}
                          className="p-1.5 rounded-lg border border-border hover:bg-rose-500/15 hover:text-rose-400 text-muted-foreground cursor-pointer"
                          title="Remove custom image (use default product photo)"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => moveSpotlightProduct(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg border border-border hover:bg-accent disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSpotlightProduct(idx, 1)}
                        disabled={idx === selectedSpotlightIds.length - 1}
                        className="p-1.5 rounded-lg border border-border hover:bg-accent disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSpotlightProduct(pid)}
                        className="p-1.5 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        title="Remove from highlight"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Search & Pick Products from Live Catalog */}
        <div className="space-y-2 pt-1 border-t border-border/60">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={spotlightSearch}
              onChange={(e) => setSpotlightSearch(e.target.value)}
              placeholder="Search products to highlight (name, category, SKU)..."
              className={`${fc} pl-8`}
            />
          </div>

          <div className="max-h-56 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 pr-1">
            {filteredCatalogForSpotlight.length === 0 ? (
              <p className="col-span-full text-center text-xs text-muted-foreground py-4">
                No active products found.
              </p>
            ) : (
              filteredCatalogForSpotlight.map((prod: any) => {
                const isSelected = selectedSpotlightIds.includes(Number(prod.id));
                const rawImg = prod.images?.[0]?.url || prod.images?.[0]?.image_url;
                const imgSrc = rawImg ? getImageUrl(rawImg) : PLACEHOLDER_PRODUCT_SVG;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => toggleSpotlightProduct(Number(prod.id))}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-primary/10 border-primary/50"
                        : "bg-accent/15 border-border/60 hover:bg-accent/35"
                    }`}
                  >
                    <div
                      className={`h-4 w-4 rounded flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-border bg-background"
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                    <img
                      src={imgSrc}
                      alt={prod.name}
                      className="h-8 w-8 rounded-lg object-cover border border-border shrink-0 bg-muted"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-foreground truncate">{prod.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {prod.category?.name || "Accessory"} · {formatCurrency(Number(prod.discount_price || prod.base_price || 0))}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
      )}

      {/* ── SECTION 2 & 3 & 5: CATEGORIES, TOP PICKS & CATEGORY SHELVES ── */}
      {activeSection === "catalog_rows" && (
      <div className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-5">
        <div className="flex items-center gap-2.5 border-b border-border/60 pb-3">
          <LayoutGrid className="h-4 w-4 text-emerald-400" />
          <div>
            <h3 className="text-sm font-bold text-foreground">
              2. Categories Row, Top Picks Showcase &amp; Category Shelves
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Control category medallions, Top Picks title/sort/limit, and automatic per-category product rows.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Categories Medallions */}
          <div className="p-4 rounded-xl bg-accent/20 border border-border/70 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">Category Medallions Row</span>
              <ToggleButton
                checked={homepage.show_categories}
                onChange={(v) => setHomepage({ ...homepage, show_categories: v })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-muted-foreground font-semibold">Max Categories Displayed</label>
              <input
                type="number"
                min={3}
                max={12}
                className={fc}
                value={homepage.categories_limit}
                onChange={(e) =>
                  setHomepage({ ...homepage, categories_limit: Number(e.target.value) || 7 })
                }
              />
            </div>
          </div>

          {/* Category Product Shelves */}
          <div className="p-4 rounded-xl bg-accent/20 border border-border/70 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground">Per-Category Product Shelves</span>
              <ToggleButton
                checked={homepage.show_category_shelves}
                onChange={(v) => setHomepage({ ...homepage, show_category_shelves: v })}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] text-muted-foreground font-semibold">Max Rows</label>
                <input
                  type="number"
                  min={0}
                  max={8}
                  className={fc}
                  value={homepage.category_shelves_limit}
                  onChange={(e) =>
                    setHomepage({ ...homepage, category_shelves_limit: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-muted-foreground font-semibold">Products / Row</label>
                <input
                  type="number"
                  min={2}
                  max={10}
                  className={fc}
                  value={homepage.category_shelves_per_row}
                  onChange={(e) =>
                    setHomepage({ ...homepage, category_shelves_per_row: Number(e.target.value) || 5 })
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* Top Picks Settings */}
        <div className="p-4 rounded-xl bg-accent/20 border border-border/70 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground">Top Picks Product Showcase</span>
            <ToggleButton
              checked={homepage.show_top_picks}
              onChange={(v) => setHomepage({ ...homepage, show_top_picks: v })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2 space-y-1">
              <label className="text-[11px] text-muted-foreground font-semibold">Section Heading</label>
              <input
                className={fc}
                value={homepage.top_picks_title}
                onChange={(e) => setHomepage({ ...homepage, top_picks_title: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-muted-foreground font-semibold">Sort Mode</label>
              <select
                className={fc}
                value={homepage.top_picks_sort}
                onChange={(e) =>
                  setHomepage({ ...homepage, top_picks_sort: e.target.value as any })
                }
              >
                <option value="featured">Featured First</option>
                <option value="newest">Newest Arrivals</option>
                <option value="deals">Best Discounts</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-muted-foreground font-semibold">Max Products</label>
              <input
                type="number"
                min={2}
                max={20}
                className={fc}
                value={homepage.top_picks_limit}
                onChange={(e) =>
                  setHomepage({ ...homepage, top_picks_limit: Number(e.target.value) || 10 })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-muted-foreground font-semibold">CTA Label</label>
              <input
                className={fc}
                value={homepage.top_picks_cta_text}
                onChange={(e) => setHomepage({ ...homepage, top_picks_cta_text: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>
      )}

      {/* ── SECTION 4: 3-CARD PASTEL PROMO STRIP ── */}
      {activeSection === "promo_cards" && (
      <div className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-purple-400" />
            <div>
              <h3 className="text-sm font-bold text-foreground">3. Pastel Editorial Promo Cards (3-Card Strip)</h3>
              <p className="text-[11px] text-muted-foreground">
                Edit each card&apos;s title, pastel color theme, linked category or URL, and studio image.
              </p>
            </div>
          </div>
          <ToggleButton
            checked={homepage.show_promo_cards}
            onChange={(v) => setHomepage({ ...homepage, show_promo_cards: v })}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {homepage.promo_cards.map((card, idx) => (
            <div
              key={card.id || idx}
              className="p-4 rounded-xl bg-accent/20 border border-border/70 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-purple-400 uppercase">Card #{idx + 1}</span>
                <select
                  className="text-[11px] rounded-lg border border-border bg-input px-2 py-1 font-semibold"
                  value={card.theme}
                  onChange={(e) => {
                    const next = [...homepage.promo_cards];
                    next[idx] = { ...card, theme: e.target.value as any };
                    setHomepage({ ...homepage, promo_cards: next });
                  }}
                >
                  <option value="sage">Soft Sage</option>
                  <option value="sand">Warm Sand</option>
                  <option value="mist">Mist Blue</option>
                  <option value="mint">Soft Mint</option>
                  <option value="blush">Soft Blush</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-muted-foreground font-semibold">Kicker Label</label>
                <input
                  className={fc}
                  value={card.kicker}
                  onChange={(e) => {
                    const next = [...homepage.promo_cards];
                    next[idx] = { ...card, kicker: e.target.value };
                    setHomepage({ ...homepage, promo_cards: next });
                  }}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-muted-foreground font-semibold">Title (line break supported)</label>
                <textarea
                  className={`${fc} h-14 resize-none`}
                  value={card.title}
                  onChange={(e) => {
                    const next = [...homepage.promo_cards];
                    next[idx] = { ...card, title: e.target.value };
                    setHomepage({ ...homepage, promo_cards: next });
                  }}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] text-muted-foreground font-semibold">Link to Category (Optional)</label>
                <select
                  className={fc}
                  value={card.category_id || ""}
                  onChange={(e) => {
                    const next = [...homepage.promo_cards];
                    const val = e.target.value;
                    next[idx] = {
                      ...card,
                      category_id: val,
                      link_url: val ? `/products?category_id=${val}` : card.link_url,
                    };
                    setHomepage({ ...homepage, promo_cards: next });
                  }}
                >
                  <option value="">Custom Link URL</option>
                  {parentCategories.map((cat: any) => (
                    <option key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground font-semibold">Button Text</label>
                  <input
                    className={fc}
                    value={card.button_text}
                    onChange={(e) => {
                      const next = [...homepage.promo_cards];
                      next[idx] = { ...card, button_text: e.target.value };
                      setHomepage({ ...homepage, promo_cards: next });
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-muted-foreground font-semibold">Link URL</label>
                  <input
                    className={fc}
                    value={card.link_url}
                    onChange={(e) => {
                      const next = [...homepage.promo_cards];
                      next[idx] = { ...card, link_url: e.target.value };
                      setHomepage({ ...homepage, promo_cards: next });
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  {card.image && (
                    <img
                      src={card.image.startsWith("/") && !card.image.startsWith("/storage") ? card.image : getImageUrl(card.image)}
                      alt={card.title}
                      className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    id={`promo-card-upload-${idx}`}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      uploadImage(file, `promo_${idx}`, (url) => {
                        const next = [...homepage.promo_cards];
                        next[idx] = { ...card, image: url };
                        setHomepage({ ...homepage, promo_cards: next });
                      });
                    }}
                  />
                  <label
                    htmlFor={`promo-card-upload-${idx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer"
                  >
                    {uploadingKey === `promo_${idx}` ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <UploadCloud className="h-3.5 w-3.5" />
                    )}
                    <span>Upload Photo</span>
                  </label>
                </div>
                <input
                  className={fc}
                  value={card.image}
                  onChange={(e) => {
                    const next = [...homepage.promo_cards];
                    next[idx] = { ...card, image: e.target.value };
                    setHomepage({ ...homepage, promo_cards: next });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      )}

      {/* ── SECTION 5: CUSTOMER REVIEWS CAROUSEL ── */}
      {activeSection === "reviews" && (
      <div className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5">
            <Star className="h-4 w-4 text-amber-400" />
            <div>
              <h3 className="text-sm font-bold text-foreground">4. Customer Reviews Carousel</h3>
              <p className="text-[11px] text-muted-foreground">
                Approved customer product reviews display automatically; fallback reviews below are fully editable.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setReviews([
                  ...reviews,
                  {
                    id: Date.now(),
                    name: "New Customer",
                    location: "Dhaka",
                    avatar_url: "",
                    rating: 5,
                    comment: "Great phone case fit and fast Cash on Delivery!",
                    verified: true,
                  },
                ])
              }
              className="admin-btn-primary text-xs py-1.5 px-3"
            >
              <Plus className="h-3.5 w-3.5" /> Add Review
            </button>
            <ToggleButton
              checked={homepage.show_reviews}
              onChange={(v) => setHomepage({ ...homepage, show_reviews: v })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Section Heading</label>
            <input
              className={fc}
              value={homepage.reviews_title}
              onChange={(e) => setHomepage({ ...homepage, reviews_title: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Section Subtitle</label>
            <input
              className={fc}
              value={homepage.reviews_subtitle}
              onChange={(e) => setHomepage({ ...homepage, reviews_subtitle: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-3">
          {reviews.map((rev, index) => (
            <div
              key={rev.id || index}
              className="p-4 rounded-xl bg-accent/20 border border-border/70 space-y-3 relative"
            >
              <button
                type="button"
                onClick={() => setReviews(reviews.filter((_, i) => i !== index))}
                className="absolute top-3 right-3 text-muted-foreground hover:text-rose-500 p-1 cursor-pointer"
                title="Delete Review"
              >
                <Trash2 className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pr-7">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground">Customer Name</label>
                  <input
                    className={fc}
                    value={rev.name}
                    onChange={(e) => {
                      const updated = [...reviews];
                      updated[index] = { ...rev, name: e.target.value };
                      setReviews(updated);
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground">City / Location</label>
                  <input
                    className={fc}
                    value={rev.location}
                    onChange={(e) => {
                      const updated = [...reviews];
                      updated[index] = { ...rev, location: e.target.value };
                      setReviews(updated);
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground">Rating</label>
                  <select
                    className={fc}
                    value={rev.rating}
                    onChange={(e) => {
                      const updated = [...reviews];
                      updated[index] = { ...rev, rating: Number(e.target.value) };
                      setReviews(updated);
                    }}
                  >
                    <option value={5}>★★★★★ (5 Stars)</option>
                    <option value={4}>★★★★☆ (4 Stars)</option>
                    <option value={3}>★★★☆☆ (3 Stars)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  id={`rev-avatar-${index}`}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    uploadImage(file, `rev_${index}`, (url) => {
                      const updated = [...reviews];
                      updated[index] = { ...rev, avatar_url: url };
                      setReviews(updated);
                    });
                  }}
                />
                <label
                  htmlFor={`rev-avatar-${index}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer shrink-0"
                >
                  {uploadingKey === `rev_${index}` ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <UploadCloud className="h-3 w-3" />
                  )}
                  <span>Upload Avatar (Optional)</span>
                </label>
                <input
                  className={fc}
                  placeholder="Optional avatar URL (leave blank for clean initial badge)"
                  value={rev.avatar_url || ""}
                  onChange={(e) => {
                    const updated = [...reviews];
                    updated[index] = { ...rev, avatar_url: e.target.value };
                    setReviews(updated);
                  }}
                />
              </div>

              <textarea
                className={`${fc} h-16 resize-none`}
                value={rev.comment}
                onChange={(e) => {
                  const updated = [...reviews];
                  updated[index] = { ...rev, comment: e.target.value };
                  setReviews(updated);
                }}
              />
            </div>
          ))}
        </div>
      </div>
      )}

      {/* ── SECTION 6: PHONE MODEL FINDER BANNER ── */}
      {activeSection === "model_finder" && (
      <div className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5">
            <Smartphone className="h-4 w-4 text-teal-400" />
            <div>
              <h3 className="text-sm font-bold text-foreground">5. Phone Model Finder Dark Banner</h3>
              <p className="text-[11px] text-muted-foreground">
                Customize the headline, search prompt, and quick-filter chips (leave chips blank to auto-pull from live products).
              </p>
            </div>
          </div>
          <ToggleButton
            checked={homepage.show_model_finder}
            onChange={(v) => setHomepage({ ...homepage, show_model_finder: v })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Eyebrow Label</label>
            <input
              className={fc}
              value={homepage.model_finder_eyebrow}
              onChange={(e) => setHomepage({ ...homepage, model_finder_eyebrow: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Banner Title</label>
            <input
              className={fc}
              value={homepage.model_finder_title}
              onChange={(e) => setHomepage({ ...homepage, model_finder_title: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Subtitle</label>
            <input
              className={fc}
              value={homepage.model_finder_subtitle}
              onChange={(e) => setHomepage({ ...homepage, model_finder_subtitle: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Search Placeholder</label>
            <input
              className={fc}
              value={homepage.model_finder_placeholder}
              onChange={(e) =>
                setHomepage({ ...homepage, model_finder_placeholder: e.target.value })
              }
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Button Text</label>
            <input
              className={fc}
              value={homepage.model_finder_button_text}
              onChange={(e) =>
                setHomepage({ ...homepage, model_finder_button_text: e.target.value })
              }
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">
              Quick-Select Chips (comma-separated, leave blank for automatic product models)
            </label>
            <input
              className={fc}
              placeholder="iPhone 16 Pro, Samsung S24, MagSafe, Lens Protector, GaN Charger"
              value={homepage.model_finder_chips.join(", ")}
              onChange={(e) =>
                setHomepage({
                  ...homepage,
                  model_finder_chips: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
        </div>
      </div>
      )}

      {/* ── SECTION 7: 4-COLUMN TRUST BAR ── */}
      {activeSection === "trust_bar" && (
      <div className="p-5 sm:p-6 rounded-2xl bg-card border border-border space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <div>
              <h3 className="text-sm font-bold text-foreground">6. Bottom Trust Bar (4 Service Badges)</h3>
              <p className="text-[11px] text-muted-foreground">
                Edit icons, titles, delivery rates, and optional links shown above the footer.
              </p>
            </div>
          </div>
          <ToggleButton
            checked={homepage.show_trust_bar}
            onChange={(v) => setHomepage({ ...homepage, show_trust_bar: v })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {homepage.trust_bar_items.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-accent/20 border border-border/70 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-muted-foreground">Badge #{idx + 1}</span>
                <select
                  className="text-[11px] rounded-lg border border-border bg-input px-2 py-0.5 font-semibold"
                  value={item.icon}
                  onChange={(e) => {
                    const next = [...homepage.trust_bar_items];
                    next[idx] = { ...item, icon: e.target.value as any };
                    setHomepage({ ...homepage, trust_bar_items: next });
                  }}
                >
                  <option value="truck">Truck (Delivery)</option>
                  <option value="rotate">Return / Exchange</option>
                  <option value="shield">Shield (COD)</option>
                  <option value="phone">Phone (Support)</option>
                  <option value="sparkles">Sparkles (Quality)</option>
                  <option value="award">Award (Warranty)</option>
                </select>
              </div>
              <input
                className={fc}
                placeholder="Title"
                value={item.title}
                onChange={(e) => {
                  const next = [...homepage.trust_bar_items];
                  next[idx] = { ...item, title: e.target.value };
                  setHomepage({ ...homepage, trust_bar_items: next });
                }}
              />
              <input
                className={fc}
                placeholder="Short subtitle"
                value={item.subtitle}
                onChange={(e) => {
                  const next = [...homepage.trust_bar_items];
                  next[idx] = { ...item, subtitle: e.target.value };
                  setHomepage({ ...homepage, trust_bar_items: next });
                }}
              />
              <input
                className={fc}
                placeholder="Optional link (e.g. /contact)"
                value={item.href || ""}
                onChange={(e) => {
                  const next = [...homepage.trust_bar_items];
                  next[idx] = { ...item, href: e.target.value };
                  setHomepage({ ...homepage, trust_bar_items: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}
