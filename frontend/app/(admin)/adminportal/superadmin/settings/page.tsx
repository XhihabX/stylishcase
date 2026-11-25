"use client";

import { useAllSettings, useUpdateSettingsGroup } from "@/lib/hooks/useSettings";
import { settingsApi } from "@/lib/api/settings";
import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { 
  Settings2, 
  BarChart, 
  Search, 
  Lock, 
  Loader2, 
  Check, 
  Ruler, 
  Plus, 
  Trash2, 
  X, 
  FileText, 
  Pencil, 
  HeartHandshake, 
  Share2, 
  Globe, 
  MessageSquare, 
  BadgeCheck, 
  ExternalLink, 
  Facebook,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  Users,
  AlertCircle
} from "lucide-react";
import { useAuth } from "@/lib/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminClient } from "@/lib/api/client";
import { getImageUrl } from "@/lib/utils";

const TABS = [
  { id: "general", label: "Store Info", icon: Settings2 },
  { id: "homepage", label: "Homepage & Banners", icon: Share2 },
  { id: "pages", label: "Page & Footer", icon: FileText },
  { id: "storefront_texts", label: "Thank You Page", icon: MessageSquare },
  { id: "marketing", label: "Marketing Analytics", icon: BarChart },
  { id: "seo", label: "SEO Settings", icon: Search },
  { id: "auth", label: "Authentication", icon: Lock },
  { id: "couriers", label: "Courier Integration", icon: Globe },
  { id: "sizeguide", label: "Default Size Grid", icon: Ruler },
];

function SettingsFormContent() {
  const searchParams = useSearchParams();
  const queryTab = searchParams.get("tab");
  const qc = useQueryClient();

  const { data: allSettings, isLoading } = useAllSettings();
  const updateSettings = useUpdateSettingsGroup();
  const { hasPermission } = useAuth();
  
  const [tab, setTab] = useState<"general" | "homepage" | "marketing" | "seo" | "auth" | "couriers" | "sizeguide" | "pages" | "storefront_texts">("general");

  // Horizontal tabs scroll ref
  const tabsContainerRef = useRef<HTMLDivElement>(null);

  const scrollTabsLeft = () => {
    if (tabsContainerRef.current) {
      tabsContainerRef.current.scrollBy({ left: -220, behavior: "smooth" });
    }
  };

  const scrollTabsRight = () => {
    if (tabsContainerRef.current) {
      tabsContainerRef.current.scrollBy({ left: 220, behavior: "smooth" });
    }
  };

  // Dynamic Logo State
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [uploadingImageKey, setUploadingImageKey] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    setLogoError(null);
    const formData = new FormData();
    formData.append("logo", file);
    try {
      const res = await adminClient.post("/settings/upload-logo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const newUrl = res.data.logo_url || URL.createObjectURL(file);
      setLogoUrl(newUrl);
      qc.invalidateQueries({ queryKey: ["settings"] });
      qc.invalidateQueries({ queryKey: ["storefront_config"] });
      alert("Website logo updated successfully!");
    } catch (err: any) {
      setLogoError(err.response?.data?.message || err.message || "Failed to upload logo.");
    } finally {
      setLogoUploading(false);
    }
  };

  useEffect(() => {
    if (queryTab && ["general", "marketing", "seo", "auth", "couriers", "sizeguide", "pages", "storefront_texts"].includes(queryTab)) {
      setTab(queryTab as any);
    }
  }, [queryTab]);

  // Pages State
  const { data: adminPages, isLoading: isPagesLoading } = useQuery({
    queryKey: ["admin-pages"],
    queryFn: async () => {
      const res = await adminClient.get("/admin/pages");
      return res.data.data as Array<any>;
    },
  });

  const [editingPage, setEditingPage] = useState<any | null>(null);
  const [showNewPageModal, setShowNewPageModal] = useState(false);
  const [pageForm, setPageForm] = useState({
    title: "",
    slug: "",
    content: "",
    footer_section: "Company",
    is_published: true,
    show_in_footer: true,
    sort_order: 0,
  });

  const createPageMutation = useMutation({
    mutationFn: (payload: any) => adminClient.post("/admin/pages", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-pages"] });
      qc.invalidateQueries({ queryKey: ["published-pages"] });
      setShowNewPageModal(false);
      setPageForm({ title: "", slug: "", content: "", footer_section: "Company", is_published: true, show_in_footer: true, sort_order: 0 });
    },
  });

  const updatePageMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) => adminClient.put(`/admin/pages/${id}`, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-pages"] });
      qc.invalidateQueries({ queryKey: ["published-pages"] });
      setEditingPage(null);
    },
  });

  const deletePageMutation = useMutation({
    mutationFn: (id: number) => adminClient.delete(`/admin/pages/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-pages"] });
      qc.invalidateQueries({ queryKey: ["published-pages"] });
    },
  });
  
  const [general, setGeneral] = useState({
    store_name: "Stylish Case",
    support_phone: "+880 1700-000000",
    support_email: "support@stylishcase.shop",
    currency_symbol: "৳",
    store_address: "Dhaka, Bangladesh",
    announcement_bar_text: "Free Delivery All Over Bangladesh · Cash on Delivery · 24/7 Support",
  });

  const [social, setSocial] = useState({
    facebook_url: "https://www.facebook.com/stylishcasebd",
    facebook_page_name: "Stylish Case",
    facebook_followers_text: "150K followers • 1 following",
    whatsapp_number: "+8801700000000",
    instagram_url: "",
    youtube_url: "",
    tiktok_url: "",
  });

  const [storefrontTexts, setStorefrontTexts] = useState({
    thank_you_title: "Thank You For Your Order!",
    thank_you_subtitle: "We have received your order and are preparing it for shipment.",
    thank_you_notice: "Estimated Delivery: 24 to 72 Hours via Steadfast Courier",
    thank_you_support_text: "Need urgent assistance? Call our customer service hotline or message us on WhatsApp.",
    thank_you_fb_group_label: "Join Our Official Facebook Group",
    thank_you_fb_group_url: "https://www.facebook.com/groups/stylishcase",
    terms_content: "",
    privacy_content: "",
    shipping_return_policy: "",
  });

  const [marketing, setMarketing] = useState({
    facebook_pixel_id: "",
    facebook_capi_token: "",
    facebook_test_event_code: "",
    ga4_measurement_id: "",
    gtm_container_id: "",
  });
  const [isTestCapiLoading, setIsTestCapiLoading] = useState(false);
  const [testCapiResult, setTestCapiResult] = useState<{ success: boolean; message: string } | null>(null);

  const [couriers, setCouriers] = useState({
    pathao_client_id: "",
    pathao_client_secret: "",
    steadfast_api_key: "",
    steadfast_secret_key: "",
    auto_deliver_orders: "true",
    stuck_shipment_days: "3",
  });

  const [seo, setSeo] = useState({
    default_meta_title_template: "",
    default_meta_description: "",
  });

  const [auth, setAuth] = useState({
    google_client_id: "",
    google_client_secret: "",
  });

  const [sizeGuideRows, setSizeGuideRows] = useState<Array<{ size: string; chest: string; length: string; shoulder: string }>>([
    { size: "S", chest: "38", length: "27", shoulder: "16.5" },
    { size: "M", chest: "40", length: "28", shoulder: "17.5" },
    { size: "L", chest: "42", length: "29", shoulder: "18.5" },
    { size: "XL", chest: "44", length: "30", shoulder: "19.5" },
  ]);
  const [sizeGuideNotes, setSizeGuideNotes] = useState<string>("All measurements are listed in inches.");

  const [promoBanner1, setPromoBanner1] = useState({
    title: "MIR FASHION",
    subtitle: "WHERE COMFORT MEETS CONFIDENCE.",
    body: "WE BELIEVE GREAT CLOTHING IS MORE THAN JUST STYLE—IT'S ABOUT COMFORT, QUALITY, AND CONFIDENCE. THAT'S WHY WE CAREFULLY CHOOSE QUALITY FABRICS, ELEGANT DESIGNS, AND COMFORTABLE FITS TO GIVE YOU THE BEST.",
    tagline: "YOUR STYLE. YOUR CONFIDENCE. OUR COMMITMENT.",
    left_image: "",
    right_image: "",
    left_button_text: "Explore Collection",
    left_button_url: "/products?category=iphone-case",
    right_button_text: "ORDER NOW",
    right_button_url: "/products?category=iphone-case",
  });

  const [promoBanner2, setPromoBanner2] = useState({
    title: "EXCLUSIVE ACCESSORIES",
    subtitle: "CRAFTED WITH PRECISION",
    body: "ELEVATE YOUR EVERYDAY ESSENTIALS WITH OUR PREMIUM HANDCRAFTED LEATHER WALLETS AND DEDICATED FASHION ACCESSORIES.",
    tagline: "GENUINE LEATHER. TIMELESS ELEGANCE.",
    left_image: "",
    right_image: "",
    left_button_text: "Shop Wallets",
    left_button_url: "/products?category=wallet",
    right_button_text: "BUY NOW",
    right_button_url: "/products?category=wallet",
  });

  const [homepageReviews, setHomepageReviews] = useState<Array<{
    id: number;
    name: string;
    location: string;
    avatar_url: string;
    rating: number;
    comment: string;
    verified: boolean;
  }>>([
    {
      id: 1,
      name: "Tanvir Ahmed",
      location: "Dhaka",
      avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      comment: "The phone case quality is absolutely world-class! The grip feels premium and fitting is 100% snug on my iPhone 16 Pro Max.",
      verified: true
    },
    {
      id: 2,
      name: "Mahmudul Hasan",
      location: "Chittagong",
      avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      comment: "Received delivery within 24 hours in Chittagong via Steadfast! Packaging and finish quality exceeded expectations.",
      verified: true
    },
    {
      id: 3,
      name: "Sabbir Hossain",
      location: "Sylhet",
      avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      comment: "Bought 2 MagSafe cases and a camera lens protector. The magnetic hold and luxury look are unmatched. Will order again!",
      verified: true
    },
    {
      id: 4,
      name: "Ariful Islam",
      location: "Rajshahi",
      avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      comment: "Very polite customer support and hassle-free COD checkout. Product looks even better in hand than photos.",
      verified: true
    },
  ]);

  const [savedTab, setSavedTab] = useState<string | null>(null);

  // Admin Password Change State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordChangeMessage, setPasswordChangeMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordChangeMessage({ type: "error", text: "New password and confirmation do not match." });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordChangeMessage({ type: "error", text: "New password must be at least 8 characters long." });
      return;
    }

    setIsChangingPassword(true);
    setPasswordChangeMessage(null);
    try {
      const { data } = await adminClient.post("/admin/auth/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });
      setPasswordChangeMessage({ type: "success", text: data.message || "Password changed successfully!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPasswordChangeMessage({
        type: "error",
        text: err?.response?.data?.message || err?.message || "Failed to update password.",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  useEffect(() => {
    if (allSettings) {
      // Site Logo
      if (allSettings.general?.site_logo) {
        const rawLogo = allSettings.general.site_logo as any;
        const logoVal = typeof rawLogo === "object" && rawLogo !== null ? rawLogo.value : String(rawLogo);
        if (logoVal && typeof logoVal === "string") {
          setLogoUrl(getImageUrl(logoVal));
        }
      }

      setGeneral({
        store_name: allSettings.general?.store_name || "Stylish Case",
        support_phone: allSettings.general?.support_phone || "+880 1700-000000",
        support_email: allSettings.general?.support_email || "support@stylishcase.shop",
        currency_symbol: allSettings.general?.currency_symbol || "৳",
        store_address: allSettings.general?.store_address || "Dhaka, Bangladesh",
        announcement_bar_text: allSettings.general?.announcement_bar_text || "Free Delivery All Over Bangladesh · Cash on Delivery · 24/7 Support",
      });
      setSocial({
        facebook_url: allSettings.general?.facebook_url || "https://www.facebook.com/stylishcasebd",
        facebook_page_name: allSettings.general?.facebook_page_name || "Stylish Case",
        facebook_followers_text: allSettings.general?.facebook_followers_text || "150K followers • 1 following",
        whatsapp_number: allSettings.general?.whatsapp_number || "+8801700000000",
        instagram_url: allSettings.general?.instagram_url || "",
        youtube_url: allSettings.general?.youtube_url || "",
        tiktok_url: allSettings.general?.tiktok_url || "",
      });
      setStorefrontTexts({
        thank_you_title: allSettings.general?.thank_you_title || "Thank You For Your Order!",
        thank_you_subtitle: allSettings.general?.thank_you_subtitle || "We have received your order and are preparing it for shipment.",
        thank_you_notice: allSettings.general?.thank_you_notice || "Estimated Delivery: 24 to 72 Hours via Steadfast Courier",
        thank_you_support_text: allSettings.general?.thank_you_support_text || "Need urgent assistance? Call our customer service hotline or message us on WhatsApp.",
        thank_you_fb_group_label: allSettings.general?.thank_you_fb_group_label || "Join Our Official Facebook Group",
        thank_you_fb_group_url: allSettings.general?.thank_you_fb_group_url || "https://www.facebook.com/groups/stylishcase",
        terms_content: allSettings.general?.terms_content || "",
        privacy_content: allSettings.general?.privacy_content || "",
        shipping_return_policy: allSettings.general?.shipping_return_policy || "",
      });
      setMarketing({
        facebook_pixel_id: allSettings.marketing?.facebook_pixel_id || allSettings.integrations?.facebook_pixel_id || "",
        facebook_capi_token: allSettings.marketing?.facebook_capi_token || allSettings.integrations?.facebook_capi_token || "",
        facebook_test_event_code: allSettings.marketing?.facebook_test_event_code || allSettings.integrations?.facebook_test_event_code || "",
        ga4_measurement_id: allSettings.marketing?.ga4_measurement_id || "",
        gtm_container_id: allSettings.marketing?.gtm_container_id || "",
      });
      setSeo({
        default_meta_title_template: allSettings.seo?.default_meta_title_template || "",
        default_meta_description: allSettings.seo?.default_meta_description || "",
      });
      setAuth({
        google_client_id: allSettings.auth?.google_client_id || "",
        google_client_secret: allSettings.auth?.google_client_secret || "",
      });
      setCouriers({
        pathao_client_id: allSettings.couriers?.pathao_client_id || "",
        pathao_client_secret: allSettings.couriers?.pathao_client_secret || "",
        steadfast_api_key: allSettings.couriers?.steadfast_api_key || "",
        steadfast_secret_key: allSettings.couriers?.steadfast_secret_key || "",
        auto_deliver_orders: allSettings.couriers?.auto_deliver_orders || "true",
        stuck_shipment_days: allSettings.couriers?.stuck_shipment_days || "3",
      });

      if (allSettings.promo_banner_1) {
        setPromoBanner1({
          title: allSettings.promo_banner_1.title || "MIR FASHION",
          subtitle: allSettings.promo_banner_1.subtitle || "WHERE COMFORT MEETS CONFIDENCE.",
          body: allSettings.promo_banner_1.body || "WE BELIEVE GREAT CLOTHING IS MORE THAN JUST STYLE—IT'S ABOUT COMFORT, QUALITY, AND CONFIDENCE. THAT'S WHY WE CAREFULLY CHOOSE QUALITY FABRICS, ELEGANT DESIGNS, AND COMFORTABLE FITS TO GIVE YOU THE BEST.",
          tagline: allSettings.promo_banner_1.tagline || "YOUR STYLE. YOUR CONFIDENCE. OUR COMMITMENT.",
          left_image: allSettings.promo_banner_1.left_image || "",
          right_image: allSettings.promo_banner_1.right_image || "",
          left_button_text: allSettings.promo_banner_1.left_button_text || "Explore Collection",
          left_button_url: allSettings.promo_banner_1.left_button_url || "/products?category=iphone-case",
          right_button_text: allSettings.promo_banner_1.right_button_text || "ORDER NOW",
          right_button_url: allSettings.promo_banner_1.right_button_url || "/products?category=iphone-case",
        });
      }

      if (allSettings.promo_banner_2) {
        setPromoBanner2({
          title: allSettings.promo_banner_2.title || "EXCLUSIVE ACCESSORIES",
          subtitle: allSettings.promo_banner_2.subtitle || "CRAFTED WITH PRECISION",
          body: allSettings.promo_banner_2.body || "ELEVATE YOUR EVERYDAY ESSENTIALS WITH OUR PREMIUM HANDCRAFTED LEATHER WALLETS AND DEDICATED FASHION ACCESSORIES.",
          tagline: allSettings.promo_banner_2.tagline || "GENUINE LEATHER. TIMELESS ELEGANCE.",
          left_image: allSettings.promo_banner_2.left_image || "",
          right_image: allSettings.promo_banner_2.right_image || "",
          left_button_text: allSettings.promo_banner_2.left_button_text || "Shop Wallets",
          left_button_url: allSettings.promo_banner_2.left_button_url || "/products?category=wallet",
          right_button_text: allSettings.promo_banner_2.right_button_text || "BUY NOW",
          right_button_url: allSettings.promo_banner_2.right_button_url || "/products?category=wallet",
        });
      }

      if (allSettings.general?.homepage_reviews) {
        try {
          const parsed = typeof allSettings.general.homepage_reviews === "string" 
            ? JSON.parse(allSettings.general.homepage_reviews) 
            : allSettings.general.homepage_reviews;
          if (Array.isArray(parsed)) {
            setHomepageReviews(parsed);
          }
        } catch (e) {
          console.error("Error parsing homepage_reviews:", e);
        }
      }

      if (allSettings.general?.default_size_guide) {
        try {
          const parsed = JSON.parse(allSettings.general.default_size_guide);
          if (parsed.rows && Array.isArray(parsed.rows)) {
            setSizeGuideRows(parsed.rows);
          }
          if (parsed.notes !== undefined) {
            setSizeGuideNotes(parsed.notes);
          }
        } catch (e) {
          console.error("Error parsing default_size_guide setting:", e);
        }
      }
    }
  }, [allSettings]);

  const handleSave = async () => {
    try {
      let payload: Record<string, { value: string; is_encrypted: boolean }> = {};
      let targetGroup = (tab === "sizeguide" || tab === "storefront_texts") ? "general" : tab;
      
      if (tab === "general") {
        Object.entries(general).forEach(([k, v]) => payload[k] = { value: String(v ?? ""), is_encrypted: false });
        Object.entries(social).forEach(([k, v]) => payload[k] = { value: String(v ?? ""), is_encrypted: false });
        if (logoUrl) {
          payload["site_logo"] = { value: logoUrl, is_encrypted: false };
        }
      } else if (tab === "homepage") {
        let p1Payload: Record<string, { value: string; is_encrypted: boolean }> = {};
        Object.entries(promoBanner1).forEach(([k, v]) => p1Payload[k] = { value: String(v ?? ""), is_encrypted: false });
        await updateSettings.mutateAsync({ group: "promo_banner_1", payload: { settings: p1Payload } });

        let p2Payload: Record<string, { value: string; is_encrypted: boolean }> = {};
        Object.entries(promoBanner2).forEach(([k, v]) => p2Payload[k] = { value: String(v ?? ""), is_encrypted: false });
        await updateSettings.mutateAsync({ group: "promo_banner_2", payload: { settings: p2Payload } });

        let revPayload: Record<string, { value: string; is_encrypted: boolean }> = {
          homepage_reviews: { value: JSON.stringify(homepageReviews), is_encrypted: false }
        };
        await updateSettings.mutateAsync({ group: "general", payload: { settings: revPayload } });
      } else if (tab === "storefront_texts") {
        Object.entries(storefrontTexts).forEach(([k, v]) => payload[k] = { value: String(v ?? ""), is_encrypted: false });
      } else if (tab === "marketing") {
        Object.entries(marketing).forEach(([k, v]) => payload[k] = { value: String(v ?? ""), is_encrypted: false });
      } else if (tab === "seo") {
        Object.entries(seo).forEach(([k, v]) => payload[k] = { value: String(v ?? ""), is_encrypted: false });
      } else if (tab === "auth") {
        // Managed via backend .env variables
      } else if (tab === "couriers") {
        payload["auto_deliver_orders"] = { value: String(couriers.auto_deliver_orders ?? "true"), is_encrypted: false };
        payload["stuck_shipment_days"] = { value: String(couriers.stuck_shipment_days ?? "3"), is_encrypted: false };
      } else if (tab === "sizeguide") {
        const guideObj = { rows: sizeGuideRows, notes: sizeGuideNotes };
        payload["default_size_guide"] = { value: JSON.stringify(guideObj), is_encrypted: false };
      }

      if (tab !== "homepage") {
        await updateSettings.mutateAsync({ group: targetGroup, payload: { settings: payload } });
      }
      qc.invalidateQueries({ queryKey: ["storefront_config"] });
      qc.invalidateQueries({ queryKey: ["settings"] });
      setSavedTab(tab);
      setTimeout(() => setSavedTab(null), 2500);
    } catch (e: any) {
      console.error(e);
      const msg = e?.response?.data?.message || e?.message || "Failed to save settings.";
      alert("Save Error: " + msg);
    }
  };

  const handleTestCapiConnection = async () => {
    setIsTestCapiLoading(true);
    setTestCapiResult(null);
    try {
      const { apiClient } = await import("@/lib/api/client");
      const res = await apiClient.post("/settings/test-meta-capi", {
        facebook_pixel_id: marketing.facebook_pixel_id,
        facebook_capi_token: marketing.facebook_capi_token,
        facebook_test_event_code: marketing.facebook_test_event_code,
      });
      setTestCapiResult({
        success: true,
        message: res.data.message || "Meta CAPI Test Event Sent Successfully!",
      });
    } catch (err: any) {
      setTestCapiResult({
        success: false,
        message: err.response?.data?.message || err.message || "Failed to send Meta CAPI Test Event.",
      });
    } finally {
      setIsTestCapiLoading(false);
    }
  };

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  const fc = "w-full max-w-full min-w-0 rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary box-border";

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Settings2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              System Settings & Integrations
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Manage store logo, branding, marketing pixels, SEO, CMS pages, and courier integrations</p>
          </div>
        </div>
      </div>

      {/* ── Horizontal Top Navigation Tab Bar with Smooth Scroll & Navigation Arrows ── */}
      <div className="flex items-center bg-card/80 backdrop-blur-xl border border-border/80 rounded-2xl p-1.5 shadow-sm w-full gap-2">
        <button
          type="button"
          onClick={scrollTabsLeft}
          className="h-9 w-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent/80 transition-colors shrink-0 cursor-pointer"
          title="Scroll Left"
          aria-label="Scroll Tabs Left"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div
          ref={tabsContainerRef}
          className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] scroll-smooth px-1 flex-1 min-w-0"
        >
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold shadow-md shadow-indigo-500/25 border border-indigo-400/30"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{t.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={scrollTabsRight}
          className="h-9 w-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent/80 transition-colors shrink-0 cursor-pointer"
          title="Scroll Right"
          aria-label="Scroll Tabs Right"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Form Content Card (Full Width) */}
      <div className="w-full min-w-0 admin-glass-card p-6 sm:p-8 lg:p-10 relative overflow-hidden">
        
        {tab === "general" && (
          <div className="space-y-6 animate-fade-in w-full min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-foreground border-b border-border/50 pb-3">General Store Information</h2>
            
            {/* ── Dynamic Logo Management Card ── */}
            <div className="p-5 rounded-2xl bg-card/60 border border-border/70 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <UploadCloud className="h-4 w-4 text-indigo-500" />
                    Website Logo Management
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Upload and update the primary website logo displayed across storefront and navigation bars.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20 w-fit">
                  PNG / SVG / WEBP (Max 5MB)
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
                {/* Current Logo Preview Box */}
                <div className="h-20 w-48 rounded-xl bg-slate-900/10 dark:bg-white/5 border border-border/80 flex items-center justify-center p-2 relative overflow-hidden shadow-inner shrink-0">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Site Logo"
                      className="max-h-full max-w-full object-contain"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "/logo.png";
                      }}
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground font-semibold">No Logo Uploaded</span>
                  )}
                </div>

                {/* File Uploader Input & Controls */}
                <div className="space-y-2 flex-1 w-full min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="file"
                      ref={logoInputRef}
                      onChange={handleLogoUpload}
                      accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                      className="hidden"
                      id="logo-file-input"
                    />
                    <label
                      htmlFor="logo-file-input"
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm ${
                        logoUploading
                          ? "bg-muted text-muted-foreground cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/25 active:scale-95"
                      }`}
                    >
                      {logoUploading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Uploading Logo...</span>
                        </>
                      ) : (
                        <>
                          <UploadCloud className="h-3.5 w-3.5" />
                          <span>Choose & Upload New Logo</span>
                        </>
                      )}
                    </label>

                    {logoUrl && (
                      <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                        <Check className="h-3.5 w-3.5" /> Active Logo Configured
                      </span>
                    )}
                  </div>

                  {logoError && (
                    <p className="text-xs text-rose-500 font-medium">{logoError}</p>
                  )}

                  <p className="text-[11px] text-muted-foreground">
                    Recommended size: 240×60px transparent PNG or vector SVG for optimal sharpness on retina screens.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 w-full min-w-0">
              <div className="space-y-1.5 w-full min-w-0">
                <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  Top Announcement Bar Text
                </label>
                <input
                  className={fc}
                  placeholder="Free Nationwide Delivery  ·  Premium Phone Cases  ·  Stylish Case"
                  value={general.announcement_bar_text}
                  onChange={e => setGeneral({...general, announcement_bar_text: e.target.value})}
                />
                <p className="text-[11px] text-muted-foreground">
                  Text displayed in the top banner across all pages on the storefront.
                </p>
              </div>

              <div className="space-y-1.5 w-full min-w-0">
                <label className="text-xs font-medium text-muted-foreground">Store Name</label>
                <input className={fc} placeholder="Stylish Case" value={general.store_name} onChange={e => setGeneral({...general, store_name: e.target.value})} />
              </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 w-full min-w-0">
                    <label className="text-xs font-medium text-muted-foreground">Support Phone</label>
                    <input className={fc} placeholder="+880..." value={general.support_phone} onChange={e => setGeneral({...general, support_phone: e.target.value})} />
                  </div>

                  <div className="space-y-1.5 w-full min-w-0">
                    <label className="text-xs font-medium text-muted-foreground">Support Email</label>
                    <input type="email" className={fc} placeholder="support@domain.com" value={general.support_email} onChange={e => setGeneral({...general, support_email: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-1.5 w-full min-w-0">
                  <label className="text-xs font-medium text-muted-foreground">Currency Symbol</label>
                  <input className={fc} placeholder="৳" value={general.currency_symbol} onChange={e => setGeneral({...general, currency_symbol: e.target.value})} />
                </div>

                <div className="space-y-1.5 w-full min-w-0">
                  <label className="text-xs font-medium text-muted-foreground">Store Address</label>
                  <textarea className={`${fc} h-20 resize-none`} placeholder="Dhaka, Bangladesh" value={general.store_address} onChange={e => setGeneral({...general, store_address: e.target.value})} />
                </div>

                {/* Social & Mobile Footer Section */}
                <div className="pt-4 border-t border-border/50 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <Share2 className="h-4 w-4 text-indigo-400" />
                      Social Media & Mobile Footer Facebook Widget
                    </h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Configure the Facebook card and social links that appear on the storefront mobile footer.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-indigo-500/5 border border-indigo-500/20 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                        Facebook Page Section Settings
                      </span>
                      <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-semibold">
                        Storefront Footer Widget
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">Facebook Page URL (Redirect Target)</label>
                      <input 
                        className={fc} 
                        placeholder="https://www.facebook.com/stylishcase" 
                        value={social.facebook_url} 
                        onChange={e => setSocial({...social, facebook_url: e.target.value})} 
                      />
                      <p className="text-[10px] text-muted-foreground">When visitors tap the Facebook widget or 'Follow' button on the mobile footer, this URL opens.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">Facebook Display Name</label>
                        <input 
                          className={fc} 
                          placeholder="Stylish Case" 
                          value={social.facebook_page_name} 
                          onChange={e => setSocial({...social, facebook_page_name: e.target.value})} 
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">Follower Count Text</label>
                        <input 
                          className={fc} 
                          placeholder="935K followers • 1 following" 
                          value={social.facebook_followers_text} 
                          onChange={e => setSocial({...social, facebook_followers_text: e.target.value})} 
                        />
                      </div>
                    </div>

                    {/* Live Storefront Footer Widget Preview */}
                    <div className="pt-3 border-t border-indigo-500/20 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-indigo-300">Live Mobile Footer Widget Preview:</span>
                        <span className="text-[10px] text-muted-foreground">Updates in real-time as you type</span>
                      </div>
                      <div className="bg-[#4a4a4a] p-3 rounded-xl">
                        <div className="bg-gradient-to-r from-white via-white to-blue-50/50 rounded-2xl p-3 text-slate-900 shadow-md border border-white/20 flex items-center justify-between gap-3 max-w-sm">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative shrink-0">
                              <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-[#1877F2] to-[#3b82f6] flex items-center justify-center shadow-md shadow-blue-500/30">
                                <Facebook className="h-5 w-5 text-white fill-white" />
                              </div>
                              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-black text-xs sm:text-sm text-slate-900 truncate">
                                  {social.facebook_page_name || general.store_name || "Stylish Case"}
                                </span>
                                <BadgeCheck className="h-3.5 w-3.5 text-[#1877F2] fill-[#1877F2] text-white shrink-0" />
                              </div>
                              <p className="text-[10px] text-slate-500 truncate font-medium">
                                {social.facebook_followers_text || "935K followers • 1 following"}
                              </p>
                            </div>
                          </div>
                          <span className="px-3 py-1.5 rounded-xl bg-[#1877F2] text-white text-[11px] font-black shrink-0 flex items-center gap-1 shadow-sm">
                            <span>Follow</span>
                            <ExternalLink className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">WhatsApp Helpline Number</label>
                      <input className={fc} placeholder="+8801700000000" value={social.whatsapp_number} onChange={e => setSocial({...social, whatsapp_number: e.target.value})} />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">Instagram Profile URL</label>
                      <input className={fc} placeholder="https://instagram.com/stylishcase" value={social.instagram_url} onChange={e => setSocial({...social, instagram_url: e.target.value})} />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">YouTube Channel URL</label>
                      <input className={fc} placeholder="https://youtube.com/@stylishcase" value={social.youtube_url} onChange={e => setSocial({...social, youtube_url: e.target.value})} />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground">TikTok Profile URL</label>
                      <input className={fc} placeholder="https://tiktok.com/@stylishcase" value={social.tiktok_url} onChange={e => setSocial({...social, tiktok_url: e.target.value})} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "homepage" && (
            <div className="space-y-8 animate-fade-in w-full min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/50 pb-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-foreground flex items-center gap-2">
                    <Share2 className="h-5 w-5 text-indigo-400" />
                    Storefront Homepage Banners & Circular Customer Reviews
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Customize the 3-column promo banners and circular avatar customer reviews displayed on your homepage.
                  </p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 self-start sm:self-auto">
                  Live Sync
                </span>
              </div>

              {/* ── 1. MID-PAGE PROMO SHOWCASE (BANNER 1: Between iPhone & Samsung Cases) ── */}
              <div className="p-5 sm:p-6 rounded-2xl bg-black/40 border border-indigo-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    Section 1: Mid-Page 3-Column Promo Banner (Between iPhone & Samsung Cases)
                  </h3>
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded font-mono font-semibold">
                    Homepage Mid-Section
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Center Header Title</label>
                    <input
                      className={fc}
                      placeholder="STYLISH CASE"
                      value={promoBanner1.title}
                      onChange={(e) => setPromoBanner1({ ...promoBanner1, title: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Center Subtitle</label>
                    <input
                      className={fc}
                      placeholder="WHERE COMFORT MEETS CONFIDENCE."
                      value={promoBanner1.subtitle}
                      onChange={(e) => setPromoBanner1({ ...promoBanner1, subtitle: e.target.value })}
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Center Body Paragraph</label>
                    <textarea
                      className={`${fc} h-20 resize-none`}
                      placeholder="WE BELIEVE GREAT CLOTHING IS MORE THAN JUST STYLE..."
                      value={promoBanner1.body}
                      onChange={(e) => setPromoBanner1({ ...promoBanner1, body: e.target.value })}
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Center Footer Tagline</label>
                    <input
                      className={fc}
                      placeholder="YOUR STYLE. YOUR CONFIDENCE. OUR COMMITMENT."
                      value={promoBanner1.tagline}
                      onChange={(e) => setPromoBanner1({ ...promoBanner1, tagline: e.target.value })}
                    />
                  </div>

                  {/* Left Column Settings */}
                  <div className="space-y-3 p-4 rounded-xl bg-white/5 border border-white/10">
                    <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center justify-between">
                      <span>Left Column Banner Image</span>
                      <span className="text-[10px] text-indigo-400 font-mono">800×1200px (2:3 Portrait) · Max 5MB</span>
                    </h4>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        {promoBanner1.left_image ? (
                          <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 shrink-0 relative">
                            <img src={getImageUrl(promoBanner1.left_image)} alt="Left Banner" className="w-full h-full object-cover" />
                          </div>
                        ) : null}
                        <div className="flex-1 space-y-1">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            id="p1-left-img"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setUploadingImageKey("p1_left");
                              try {
                                const formData = new FormData();
                                formData.append("image", file);
                                const { adminClient } = await import("@/lib/api/adminClient");
                                const res = await adminClient.post("/settings/upload-image", formData);
                                if (res.data?.image_url) setPromoBanner1((prev) => ({ ...prev, left_image: res.data.image_url }));
                              } catch (err: any) { alert("Upload failed: " + (err.response?.data?.message || err.message)); }
                              finally { setUploadingImageKey(null); }
                            }}
                          />
                          <label
                            htmlFor="p1-left-img"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer"
                          >
                            {uploadingImageKey === "p1_left" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
                            <span>Upload Image</span>
                          </label>
                          <p className="text-[10px] text-slate-400">Spec: 800×1200 px (Portrait 2:3 ratio), Max 5MB, JPG/PNG/WEBP.</p>
                        </div>
                      </div>
                      <input
                        className={fc}
                        placeholder="Image URL or uploaded path..."
                        value={promoBanner1.left_image}
                        onChange={(e) => setPromoBanner1({ ...promoBanner1, left_image: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-400">Button Text</label>
                        <input
                          className={fc}
                          value={promoBanner1.left_button_text}
                          onChange={(e) => setPromoBanner1({ ...promoBanner1, left_button_text: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-400">Button Link URL</label>
                        <input
                          className={fc}
                          value={promoBanner1.left_button_url}
                          onChange={(e) => setPromoBanner1({ ...promoBanner1, left_button_url: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column Settings */}
                  <div className="space-y-3 p-4 rounded-xl bg-white/5 border border-white/10">
                    <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center justify-between">
                      <span>Right Column Banner Image</span>
                      <span className="text-[10px] text-indigo-400 font-mono">800×1200px (2:3 Portrait) · Max 5MB</span>
                    </h4>

                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        {promoBanner1.right_image ? (
                          <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 shrink-0 relative">
                            <img src={getImageUrl(promoBanner1.right_image)} alt="Right Banner" className="w-full h-full object-cover" />
                          </div>
                        ) : null}
                        <div className="flex-1 space-y-1">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            id="p1-right-img"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setUploadingImageKey("p1_right");
                              try {
                                const formData = new FormData();
                                formData.append("image", file);
                                const { adminClient } = await import("@/lib/api/adminClient");
                                const res = await adminClient.post("/settings/upload-image", formData);
                                if (res.data?.image_url) setPromoBanner1((prev) => ({ ...prev, right_image: res.data.image_url }));
                              } catch (err: any) { alert("Upload failed: " + (err.response?.data?.message || err.message)); }
                              finally { setUploadingImageKey(null); }
                            }}
                          />
                          <label
                            htmlFor="p1-right-img"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer"
                          >
                            {uploadingImageKey === "p1_right" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
                            <span>Upload Image</span>
                          </label>
                          <p className="text-[10px] text-slate-400">Spec: 800×1200 px (Portrait 2:3 ratio), Max 5MB, JPG/PNG/WEBP.</p>
                        </div>
                      </div>
                      <input
                        className={fc}
                        placeholder="Image URL or uploaded path..."
                        value={promoBanner1.right_image}
                        onChange={(e) => setPromoBanner1({ ...promoBanner1, right_image: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-400">Button Text</label>
                        <input
                          className={fc}
                          value={promoBanner1.right_button_text}
                          onChange={(e) => setPromoBanner1({ ...promoBanner1, right_button_text: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-400">Button Link URL</label>
                        <input
                          className={fc}
                          value={promoBanner1.right_button_url}
                          onChange={(e) => setPromoBanner1({ ...promoBanner1, right_button_url: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── 2. LOWER PROMO SHOWCASE (BANNER 2: Under Wallet) ── */}
              <div className="p-5 sm:p-6 rounded-2xl bg-black/40 border border-purple-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-purple-300 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                    Section 2: Lower Promo Banner (Under Wallet)
                  </h3>
                  <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded font-mono font-semibold">
                    Homepage Lower Section
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Center Header Title</label>
                    <input
                      className={fc}
                      placeholder="EXCLUSIVE ACCESSORIES"
                      value={promoBanner2.title}
                      onChange={(e) => setPromoBanner2({ ...promoBanner2, title: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Center Subtitle</label>
                    <input
                      className={fc}
                      placeholder="CRAFTED WITH PRECISION"
                      value={promoBanner2.subtitle}
                      onChange={(e) => setPromoBanner2({ ...promoBanner2, subtitle: e.target.value })}
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Center Body Paragraph</label>
                    <textarea
                      className={`${fc} h-20 resize-none`}
                      placeholder="ELEVATE YOUR EVERYDAY ESSENTIALS..."
                      value={promoBanner2.body}
                      onChange={(e) => setPromoBanner2({ ...promoBanner2, body: e.target.value })}
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Center Footer Tagline</label>
                    <input
                      className={fc}
                      placeholder="GENUINE LEATHER. TIMELESS ELEGANCE."
                      value={promoBanner2.tagline}
                      onChange={(e) => setPromoBanner2({ ...promoBanner2, tagline: e.target.value })}
                    />
                  </div>

                  {/* Left Column Settings */}
                  <div className="space-y-3 p-4 rounded-xl bg-white/5 border border-white/10">
                    <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center justify-between">
                      <span>Left Column Banner Image</span>
                      <span className="text-[10px] text-purple-400 font-mono">800×1200px (2:3 Portrait) · Max 5MB</span>
                    </h4>

                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        {promoBanner2.left_image ? (
                          <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 shrink-0 relative">
                            <img src={getImageUrl(promoBanner2.left_image)} alt="Left Banner" className="w-full h-full object-cover" />
                          </div>
                        ) : null}
                        <div className="flex-1 space-y-1">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            id="p2-left-img"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setUploadingImageKey("p2_left");
                              try {
                                const formData = new FormData();
                                formData.append("image", file);
                                const { adminClient } = await import("@/lib/api/adminClient");
                                const res = await adminClient.post("/settings/upload-image", formData);
                                if (res.data?.image_url) setPromoBanner2((prev) => ({ ...prev, left_image: res.data.image_url }));
                              } catch (err: any) { alert("Upload failed: " + (err.response?.data?.message || err.message)); }
                              finally { setUploadingImageKey(null); }
                            }}
                          />
                          <label
                            htmlFor="p2-left-img"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all cursor-pointer"
                          >
                            {uploadingImageKey === "p2_left" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
                            <span>Upload Image</span>
                          </label>
                          <p className="text-[10px] text-slate-400">Spec: 800×1200 px (Portrait 2:3 ratio), Max 5MB, JPG/PNG/WEBP.</p>
                        </div>
                      </div>
                      <input
                        className={fc}
                        placeholder="Image URL or uploaded path..."
                        value={promoBanner2.left_image}
                        onChange={(e) => setPromoBanner2({ ...promoBanner2, left_image: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-400">Button Text</label>
                        <input
                          className={fc}
                          value={promoBanner2.left_button_text}
                          onChange={(e) => setPromoBanner2({ ...promoBanner2, left_button_text: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-400">Button Link URL</label>
                        <input
                          className={fc}
                          value={promoBanner2.left_button_url}
                          onChange={(e) => setPromoBanner2({ ...promoBanner2, left_button_url: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column Settings */}
                  <div className="space-y-3 p-4 rounded-xl bg-white/5 border border-white/10">
                    <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center justify-between">
                      <span>Right Column Banner Image</span>
                      <span className="text-[10px] text-purple-400 font-mono">800×1200px (2:3 Portrait) · Max 5MB</span>
                    </h4>

                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        {promoBanner2.right_image ? (
                          <div className="h-16 w-16 rounded-xl overflow-hidden bg-slate-900 border border-slate-700 shrink-0 relative">
                            <img src={getImageUrl(promoBanner2.right_image)} alt="Right Banner" className="w-full h-full object-cover" />
                          </div>
                        ) : null}
                        <div className="flex-1 space-y-1">
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            id="p2-right-img"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setUploadingImageKey("p2_right");
                              try {
                                const formData = new FormData();
                                formData.append("image", file);
                                const { adminClient } = await import("@/lib/api/adminClient");
                                const res = await adminClient.post("/settings/upload-image", formData);
                                if (res.data?.image_url) setPromoBanner2((prev) => ({ ...prev, right_image: res.data.image_url }));
                              } catch (err: any) { alert("Upload failed: " + (err.response?.data?.message || err.message)); }
                              finally { setUploadingImageKey(null); }
                            }}
                          />
                          <label
                            htmlFor="p2-right-img"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all cursor-pointer"
                          >
                            {uploadingImageKey === "p2_right" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />}
                            <span>Upload Image</span>
                          </label>
                          <p className="text-[10px] text-slate-400">Spec: 800×1200 px (Portrait 2:3 ratio), Max 5MB, JPG/PNG/WEBP.</p>
                        </div>
                      </div>
                      <input
                        className={fc}
                        placeholder="Image URL or uploaded path..."
                        value={promoBanner2.right_image}
                        onChange={(e) => setPromoBanner2({ ...promoBanner2, right_image: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-400">Button Text</label>
                        <input
                          className={fc}
                          value={promoBanner2.right_button_text}
                          onChange={(e) => setPromoBanner2({ ...promoBanner2, right_button_text: e.target.value })}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-400">Button Link URL</label>
                        <input
                          className={fc}
                          value={promoBanner2.right_button_url}
                          onChange={(e) => setPromoBanner2({ ...promoBanner2, right_button_url: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── 3. CIRCULAR AVATAR CUSTOMER REVIEWS MANAGER (Above Footer) ── */}
              <div className="p-5 sm:p-6 rounded-2xl bg-black/40 border border-amber-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      Section 3: Circular Customer Reviews Manager (Above Footer)
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Manage circular photo reviews displayed above your website footer.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHomepageReviews([
                        ...homepageReviews,
                        {
                          id: Date.now(),
                          name: "New Customer",
                          location: "Dhaka",
                          avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
                          rating: 5,
                          comment: "Great quality product and fast delivery!",
                          verified: true,
                        },
                      ]);
                    }}
                    className="admin-btn-primary text-xs py-1.5 px-3"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Customer Review
                  </button>
                </div>

                <div className="space-y-4 pt-2">
                  {homepageReviews.map((rev, index) => (
                    <div
                      key={rev.id || index}
                      className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-3 relative group"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setHomepageReviews(homepageReviews.filter((_, i) => i !== index));
                        }}
                        className="absolute top-3 right-3 text-slate-500 hover:text-red-400 p-1 transition-colors"
                        title="Delete Review"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400">Customer Name</label>
                          <input
                            className={fc}
                            value={rev.name}
                            onChange={(e) => {
                              const updated = [...homepageReviews];
                              updated[index].name = e.target.value;
                              setHomepageReviews(updated);
                            }}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400">City / Location</label>
                          <input
                            className={fc}
                            value={rev.location}
                            onChange={(e) => {
                              const updated = [...homepageReviews];
                              updated[index].location = e.target.value;
                              setHomepageReviews(updated);
                            }}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-400">Star Rating (1 - 5)</label>
                          <select
                            className={fc}
                            value={rev.rating}
                            onChange={(e) => {
                              const updated = [...homepageReviews];
                              updated[index].rating = Number(e.target.value);
                              setHomepageReviews(updated);
                            }}
                          >
                            <option value={5}>★★★★★ (5 Stars)</option>
                            <option value={4}>★★★★☆ (4 Stars)</option>
                            <option value={3}>★★★☆☆ (3 Stars)</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-bold text-slate-400">Circular Avatar Photo URL</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              id={`upload-rev-${index}`}
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingImageKey(`rev_${index}`);
                                try {
                                  const formData = new FormData();
                                  formData.append("image", file);
                                  const { adminClient } = await import("@/lib/api/adminClient");
                                  const res = await adminClient.post("/settings/upload-image", formData);
                                  if (res.data?.image_url) {
                                    const updated = [...homepageReviews];
                                    updated[index].avatar_url = res.data.image_url;
                                    setHomepageReviews(updated);
                                  }
                                } catch (err: any) { alert("Upload failed: " + (err.response?.data?.message || err.message)); }
                                finally { setUploadingImageKey(null); }
                              }}
                            />
                            <label
                              htmlFor={`upload-rev-${index}`}
                              className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold transition-all cursor-pointer"
                            >
                              {uploadingImageKey === `rev_${index}` ? <Loader2 className="h-3 w-3 animate-spin" /> : <UploadCloud className="h-3 w-3" />}
                              <span>Upload</span>
                            </label>
                          </div>
                        </div>
                        <input
                          className={fc}
                          placeholder="https://images.unsplash.com/... or relative storage path"
                          value={rev.avatar_url}
                          onChange={(e) => {
                            const updated = [...homepageReviews];
                            updated[index].avatar_url = e.target.value;
                            setHomepageReviews(updated);
                          }}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400">Review Feedback Text</label>
                        <textarea
                          className={`${fc} h-16 resize-none`}
                          value={rev.comment}
                          onChange={(e) => {
                            const updated = [...homepageReviews];
                            updated[index].comment = e.target.value;
                            setHomepageReviews(updated);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "storefront_texts" && (
            <div className="space-y-6 animate-fade-in w-full min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/50 pb-3">
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-foreground">Thank You Page & Storefront Policy Texts</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">Customize texts displayed on the post-checkout Thank You confirmation screen and legal pages.</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 self-start sm:self-auto">
                  Live Storefront Sync
                </span>
              </div>

              <div className="space-y-6 w-full min-w-0">
                {/* 1. Thank You Screen Customizer */}
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-border/50 space-y-4">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <HeartHandshake className="h-5 w-5" />
                    <h3 className="text-sm font-bold text-foreground">Post-Checkout Thank You Screen</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    These messages are shown to customers immediately after they place an order on the checkout page.
                  </p>

                  <div className="space-y-3 pt-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">Main Thank You Headline</label>
                      <input
                        className={fc}
                        placeholder="Thank You For Your Order!"
                        value={storefrontTexts.thank_you_title}
                        onChange={e => setStorefrontTexts({...storefrontTexts, thank_you_title: e.target.value})}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">Confirmation Subtitle / Message</label>
                      <textarea
                        className={`${fc} h-20 resize-none`}
                        placeholder="We have received your order and are preparing it for shipment."
                        value={storefrontTexts.thank_you_subtitle}
                        onChange={e => setStorefrontTexts({...storefrontTexts, thank_you_subtitle: e.target.value})}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">Estimated Delivery Badge Notice</label>
                        <input
                          className={fc}
                          placeholder="Estimated Delivery: 24 to 72 Hours via Steadfast Courier"
                          value={storefrontTexts.thank_you_notice}
                          onChange={e => setStorefrontTexts({...storefrontTexts, thank_you_notice: e.target.value})}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">Helpline / Support Note</label>
                        <input
                          className={fc}
                          placeholder="Need urgent assistance? Call our customer service hotline or message us on WhatsApp."
                          value={storefrontTexts.thank_you_support_text}
                          onChange={e => setStorefrontTexts({...storefrontTexts, thank_you_support_text: e.target.value})}
                        />
                      </div>
                    </div>

                    {/* Facebook Group Community Button Controls */}
                    <div className="pt-3 border-t border-border/40 space-y-3">
                      <div className="flex items-center gap-2 text-blue-400">
                        <Users className="h-4 w-4" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Official Facebook Group Button</h4>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        Configure the high-converting community invitation button displayed on the customer's post-order Thank You page.
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-foreground">Button Label</label>
                          <input
                            className={fc}
                            placeholder="Join Our Official Facebook Group"
                            value={storefrontTexts.thank_you_fb_group_label}
                            onChange={e => setStorefrontTexts({...storefrontTexts, thank_you_fb_group_label: e.target.value})}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-foreground">Facebook Group Destination URL</label>
                          <input
                            className={fc}
                            placeholder="https://www.facebook.com/groups/stylishcase"
                            value={storefrontTexts.thank_you_fb_group_url}
                            onChange={e => setStorefrontTexts({...storefrontTexts, thank_you_fb_group_url: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Live Mini Preview */}
                  <div className="mt-4 p-4 rounded-xl bg-white text-slate-900 border border-indigo-200 space-y-3 text-center shadow-sm">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200">
                      Live Storefront Customer Preview
                    </span>
                    <h4 className="text-base font-extrabold text-[#050315] uppercase tracking-tight">
                      {storefrontTexts.thank_you_title || "Thank You For Your Order!"}
                    </h4>
                    <p className="text-xs text-[#57547A]">
                      {storefrontTexts.thank_you_subtitle || "We have received your order and are preparing it for shipment."}
                    </p>
                    <div>
                      <div className="inline-block bg-[#F5F4FF] border border-[#C7C2F5] px-3 py-1 rounded-xl text-[11px] font-semibold text-[#050315]">
                        {storefrontTexts.thank_you_notice || "Estimated Delivery: 24 to 72 Hours via Steadfast Courier"}
                      </div>
                    </div>

                    {/* Preview of Facebook Group CTA Button */}
                    <div className="pt-1">
                      <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#1877F2] text-white text-xs font-bold shadow-sm">
                        <Facebook className="h-4 w-4 fill-white" />
                        <span>{storefrontTexts.thank_you_fb_group_label || "Join Our Official Facebook Group"}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Legal Policy Texts */}
                <div className="p-5 rounded-2xl bg-slate-900/40 border border-border/50 space-y-4">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <FileText className="h-5 w-5" />
                    <h3 className="text-sm font-bold text-foreground">Legal & Policy Storefront Content</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Customize your store's official policy statements shown on <code className="text-primary font-mono text-[11px]">/terms</code> and <code className="text-primary font-mono text-[11px]">/privacy</code>. Supports rich HTML formatting.
                  </p>

                  <div className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-foreground">Terms & Conditions Page Content (/terms)</label>
                        <span className="text-[10px] text-muted-foreground">HTML or plain text supported</span>
                      </div>
                      <textarea
                        className={`${fc} h-36 font-mono text-xs`}
                        placeholder="Enter custom Terms & Conditions text or HTML... Leave blank to use default policy."
                        value={storefrontTexts.terms_content}
                        onChange={e => setStorefrontTexts({...storefrontTexts, terms_content: e.target.value})}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-foreground">Privacy Policy Page Content (/privacy)</label>
                        <span className="text-[10px] text-muted-foreground">HTML or plain text supported</span>
                      </div>
                      <textarea
                        className={`${fc} h-36 font-mono text-xs`}
                        placeholder="Enter custom Privacy Policy text or HTML... Leave blank to use default policy."
                        value={storefrontTexts.privacy_content}
                        onChange={e => setStorefrontTexts({...storefrontTexts, privacy_content: e.target.value})}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-foreground">Product Page Shipping & Returns Policy</label>
                        <span className="text-[10px] text-muted-foreground">Shown dynamically on Product Details Page (PDP)</span>
                      </div>
                      <textarea
                        className={`${fc} h-32 text-xs`}
                        placeholder="• Nationwide fast delivery available across Bangladesh via Steadfast Courier... Leave blank to use default policy."
                        value={storefrontTexts.shipping_return_policy}
                        onChange={e => setStorefrontTexts({...storefrontTexts, shipping_return_policy: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "marketing" && (
            <div className="space-y-6 animate-fade-in w-full min-w-0">
              <div className="flex items-center justify-between border-b border-border/50 pb-3">
                <h2 className="text-base sm:text-lg font-semibold text-foreground">Marketing & Meta CAPI Analytics</h2>
                <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded border border-indigo-500/20">
                  Meta Graph API v19.0
                </span>
              </div>
              
              <div className="space-y-4 w-full min-w-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5 w-full min-w-0">
                    <label className="text-xs font-medium text-muted-foreground">Facebook Pixel ID</label>
                    <input className={fc} placeholder="123456789012345" value={marketing.facebook_pixel_id} onChange={e => setMarketing({...marketing, facebook_pixel_id: e.target.value})} />
                    <p className="text-[10px] text-muted-foreground">Injects browser FB Pixel base code for PageView, AddToCart, ViewContent.</p>
                  </div>

                  <div className="space-y-1.5 w-full min-w-0">
                    <label className="text-xs font-medium text-muted-foreground">Meta Test Event Code (Optional)</label>
                    <input className={fc} placeholder="TEST12345" value={marketing.facebook_test_event_code} onChange={e => setMarketing({...marketing, facebook_test_event_code: e.target.value})} />
                    <p className="text-[10px] text-muted-foreground">Use code from Facebook Events Manager → Test Events tab.</p>
                  </div>
                </div>

                <div className="space-y-1.5 w-full min-w-0">
                  <label className="text-xs font-medium text-muted-foreground">Meta Conversions API (CAPI) Access Token</label>
                  <textarea 
                    className={`${fc} font-mono text-xs h-20 resize-none`} 
                    placeholder="EAAG..." 
                    value={marketing.facebook_capi_token} 
                    onChange={e => setMarketing({...marketing, facebook_capi_token: e.target.value})} 
                  />
                  <p className="text-[10px] text-muted-foreground">Server-side token generated from Facebook Events Manager → Settings → Generate Access Token.</p>
                </div>

                {/* CAPI Test Button & Live Result */}
                <div className="p-4 rounded-xl bg-slate-900/40 border border-border/40 space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold text-foreground">Meta CAPI Connection Tester</h4>
                      <p className="text-[11px] text-muted-foreground">Sends a live test event to Meta Graph API to verify your Pixel ID & Access Token.</p>
                    </div>
                    <button
                      type="button"
                      disabled={isTestCapiLoading || !marketing.facebook_pixel_id || !marketing.facebook_capi_token}
                      onClick={handleTestCapiConnection}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition-all flex items-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {isTestCapiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "🧪 Send Test Event to Meta"}
                    </button>
                  </div>

                  {testCapiResult && (
                    <div className={`p-3 rounded-lg text-xs font-semibold flex items-start gap-2 ${testCapiResult.success ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20" : "bg-rose-500/10 text-rose-300 border border-rose-500/20"}`}>
                      {testCapiResult.success ? <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" /> : <X className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />}
                      <div>
                        <p>{testCapiResult.message}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1.5 w-full min-w-0">
                    <label className="text-xs font-medium text-muted-foreground">GA4 Measurement ID</label>
                    <input className={fc} placeholder="G-XXXXXXXXXX" value={marketing.ga4_measurement_id} onChange={e => setMarketing({...marketing, ga4_measurement_id: e.target.value})} />
                    <p className="text-[10px] text-muted-foreground">Injects Google Analytics 4 tracking script.</p>
                  </div>

                  <div className="space-y-1.5 w-full min-w-0">
                    <label className="text-xs font-medium text-muted-foreground">GTM Container ID (Optional)</label>
                    <input className={fc} placeholder="GTM-XXXXXXX" value={marketing.gtm_container_id} onChange={e => setMarketing({...marketing, gtm_container_id: e.target.value})} />
                    <p className="text-[10px] text-muted-foreground">Injects Google Tag Manager scripts.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "seo" && (
            <div className="space-y-6 animate-fade-in w-full min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-foreground border-b border-border/50 pb-3">Search Engine Optimization</h2>
              
              <div className="space-y-4 w-full min-w-0">
                <div className="space-y-1.5 w-full min-w-0">
                  <label className="text-xs font-medium text-muted-foreground">Default Title Template</label>
                  <input className={fc} placeholder="Stylish Case | Premium Phone Cases & Accessories" value={seo.default_meta_title_template} onChange={e => setSeo({...seo, default_meta_title_template: e.target.value})} />
                </div>

                <div className="space-y-1.5 w-full min-w-0">
                  <label className="text-xs font-medium text-muted-foreground">Default Meta Description</label>
                  <textarea className={`${fc} h-24 resize-none`} placeholder="Discover premium shockproof phone cases, MagSafe covers, camera lens protectors, and chargers..." value={seo.default_meta_description} onChange={e => setSeo({...seo, default_meta_description: e.target.value})} />
                </div>
              </div>
            </div>
          )}

          {tab === "auth" && (
            <div className="space-y-6 animate-fade-in w-full min-w-0">
              <div className="flex items-center justify-between border-b border-border/50 pb-3">
                <h2 className="text-base sm:text-lg font-semibold text-foreground">Google OAuth 2.0 Single Sign-On</h2>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                  .env Managed
                </span>
              </div>
              
              <div className="p-4 rounded-xl bg-slate-900/40 border border-border/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  🔒 Backend Environment Managed Authentication
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Google OAuth credentials (<code className="text-emerald-400">GOOGLE_CLIENT_ID</code> & <code className="text-emerald-400">GOOGLE_CLIENT_SECRET</code>) are configured strictly in the backend environment file (<code className="text-foreground">backend/.env</code>) for 100% security compliance.
                </p>
                <div className="p-3 rounded-lg bg-accent/30 border border-border/60 space-y-1">
                  <span className="text-[11px] font-bold text-foreground uppercase tracking-wider">Google OAuth Redirect URI:</span>
                  <div className="font-mono text-xs text-primary bg-background px-2.5 py-1.5 rounded border border-border select-all">
                    https://stylishcase.shop/api/v1/auth/google/callback
                  </div>
                </div>
              </div>

              {/* Admin Security & Password Change Card */}
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-indigo-500/30 space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Lock className="h-4 w-4 text-indigo-400" />
                    Admin Security & Password Change
                  </h3>
                  <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded border border-indigo-500/20 font-mono">
                    Sanctum Guarded
                  </span>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                  {passwordChangeMessage && (
                    <div
                      className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                        passwordChangeMessage.type === "success"
                          ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                          : "bg-rose-500/10 text-rose-300 border border-rose-500/20"
                      }`}
                    >
                      {passwordChangeMessage.type === "success" ? (
                        <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
                      )}
                      <span className="whitespace-pre-line">{passwordChangeMessage.text}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Current Password *</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={fc}
                      placeholder="Enter your current admin password"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">New Password (Min 8 characters) *</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={fc}
                      placeholder="Enter new strong password"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm New Password *</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={fc}
                      placeholder="Re-enter new password to confirm"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isChangingPassword || !currentPassword || !newPassword || !confirmPassword}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
                  >
                    {isChangingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                    Update Admin Password
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === "couriers" && (
            <div className="space-y-6 animate-fade-in w-full min-w-0">
              <h2 className="text-base sm:text-lg font-semibold text-foreground border-b border-border/50 pb-3">Courier API Integration Credentials</h2>
              
              <div className="space-y-6 w-full min-w-0">
                {/* Steadfast */}
                <div className="space-y-3 p-4 rounded-xl bg-slate-900/40 border border-border/40 w-full min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Steadfast Courier API Integration
                    </h3>
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      12-Factor Security (.env Managed)
                    </span>
                  </div>

                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 space-y-1.5">
                    <p className="text-xs font-semibold text-emerald-300">
                      🔒 Backend Environment Managed Integration
                    </p>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Steadfast Courier API credentials (<code className="text-emerald-400">STEADFAST_API_KEY</code> & <code className="text-emerald-400">STEADFAST_SECRET_KEY</code>) are securely managed on the backend environment server (<code className="text-foreground">.env</code>) for maximum security and zero key leakage.
                    </p>
                  </div>

                  <div className="p-3 rounded-lg bg-accent/30 border border-border/60 space-y-1">
                    <span className="text-[11px] font-bold text-foreground uppercase tracking-wider">Steadfast Webhook URL (For Merchant Portal):</span>
                    <div className="font-mono text-xs text-primary bg-background px-2.5 py-1.5 rounded border border-border select-all">
                    https://stylishcase.shop/api/v1/webhooks/courier/steadfast
                  </div>
                  </div>

                  <div className="pt-2 border-t border-border/40 space-y-3">
                    <label className="flex items-center justify-between cursor-pointer p-2 rounded-lg bg-black/20 hover:bg-black/30 transition-colors">
                      <div>
                        <p className="text-xs font-bold text-foreground">Auto-Complete Delivered Orders (State Machine)</p>
                        <p className="text-[11px] text-muted-foreground">Automatically update Order status to 'Delivered' when Steadfast rider reports delivery.</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={couriers.auto_deliver_orders !== "false"}
                        onChange={(e) => setCouriers({ ...couriers, auto_deliver_orders: e.target.checked ? "true" : "false" })}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary bg-background cursor-pointer"
                      />
                    </label>

                    <div className="space-y-1 w-full min-w-0 pt-1">
                      <label className="text-xs text-muted-foreground">Stuck Shipment Alert Threshold (Days)</label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        className={fc}
                        placeholder="3"
                        value={couriers.stuck_shipment_days}
                        onChange={e => setCouriers({...couriers, stuck_shipment_days: e.target.value})}
                      />
                      <p className="text-[11px] text-muted-foreground">Flag shipments as 'stuck' and trigger sidebar alert badges if in-transit status remains unchanged for X days.</p>
                    </div>
                  </div>
                </div>

                {/* Pathao */}
                <div className="space-y-3 p-4 rounded-xl bg-slate-900/40 border border-border/40 w-full min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400" /> Pathao Courier API Integration
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                      .env Managed
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Pathao Courier credentials (<code className="text-rose-400">PATHAO_CLIENT_ID</code> & <code className="text-rose-400">PATHAO_CLIENT_SECRET</code>) are configured strictly in the backend environment file (<code className="text-foreground">backend/.env</code>).
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === "sizeguide" && (
            <div className="space-y-6 animate-fade-in w-full min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/50 pb-3">
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-foreground">Default Storefront Size Guide Chart</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">This default size chart will be displayed on storefront product details pages unless custom product size guides are set.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSizeGuideRows([...sizeGuideRows, { size: "", chest: "", length: "", shoulder: "" }])}
                  className="px-3 py-1.5 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Size Row
                </button>
              </div>

              <div className="space-y-4 w-full min-w-0">
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-slate-900/40 p-3">
                  <table className="w-full min-w-[480px] text-xs text-left">
                    <thead>
                      <tr className="border-b border-border/60 text-muted-foreground font-bold uppercase tracking-wider">
                        <th className="p-2 min-w-[80px]">Size</th>
                        <th className="p-2 min-w-[100px]">Chest (in)</th>
                        <th className="p-2 min-w-[100px]">Length (in)</th>
                        <th className="p-2 min-w-[100px]">Shoulder (in)</th>
                        <th className="p-2 w-12 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {sizeGuideRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/30">
                          <td className="p-2">
                            <input
                              className={`${fc} !py-1 !px-2 font-bold uppercase`}
                              placeholder="e.g. S"
                              value={row.size}
                              onChange={e => {
                                const newRows = [...sizeGuideRows];
                                newRows[idx].size = e.target.value;
                                setSizeGuideRows(newRows);
                              }}
                            />
                          </td>
                          <td className="p-2">
                            <input
                              className={`${fc} !py-1 !px-2`}
                              placeholder="38"
                              value={row.chest}
                              onChange={e => {
                                const newRows = [...sizeGuideRows];
                                newRows[idx].chest = e.target.value;
                                setSizeGuideRows(newRows);
                              }}
                            />
                          </td>
                          <td className="p-2">
                            <input
                              className={`${fc} !py-1 !px-2`}
                              placeholder="27"
                              value={row.length}
                              onChange={e => {
                                const newRows = [...sizeGuideRows];
                                newRows[idx].length = e.target.value;
                                setSizeGuideRows(newRows);
                              }}
                            />
                          </td>
                          <td className="p-2">
                            <input
                              className={`${fc} !py-1 !px-2`}
                              placeholder="16.5"
                              value={row.shoulder}
                              onChange={e => {
                                const newRows = [...sizeGuideRows];
                                newRows[idx].shoulder = e.target.value;
                                setSizeGuideRows(newRows);
                              }}
                            />
                          </td>
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() => setSizeGuideRows(sizeGuideRows.filter((_, i) => i !== idx))}
                              className="p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                              title="Delete Row"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-1.5 w-full min-w-0">
                  <label className="text-xs font-medium text-muted-foreground">Size Guide Measurement Note / Instructions</label>
                  <textarea
                    className={`${fc} h-20 resize-y`}
                    placeholder="e.g. All measurements are listed in inches. Fits true to size."
                    value={sizeGuideNotes}
                    onChange={e => setSizeGuideNotes(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "pages" && (
            <div className="space-y-6 animate-fade-in w-full min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/50 pb-3">
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-foreground">Pages & Footer Content Manager</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">Manage store policy pages, footer links, and create new custom CMS pages for your storefront.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewPageModal(true)}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-md self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" /> Create New Page
                </button>
              </div>

              {isPagesLoading ? (
                <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border/60 bg-slate-900/40">
                  <table className="w-full min-w-[600px] text-xs text-left">
                    <thead>
                      <tr className="border-b border-border/60 text-muted-foreground font-bold uppercase tracking-wider">
                        <th className="p-3">Page Title</th>
                        <th className="p-3">URL Slug</th>
                        <th className="p-3">Footer Section</th>
                        <th className="p-3 text-center">Status</th>
                        <th className="p-3 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {adminPages?.map((page: any) => (
                        <tr key={page.id} className="hover:bg-slate-800/30">
                          <td className="p-3 font-semibold text-foreground">{page.title}</td>
                          <td className="p-3 font-mono text-muted-foreground">/{page.slug}</td>
                          <td className="p-3 text-muted-foreground">{page.show_in_footer ? page.footer_section : "Not in footer"}</td>
                          <td className="p-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${page.is_published ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-800 text-slate-400"}`}>
                              {page.is_published ? "Published" : "Draft"}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingPage(page)}
                                className="p-1.5 text-muted-foreground hover:text-indigo-400 hover:bg-indigo-400/10 rounded transition-colors"
                                title="Edit Page Content"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Delete page "${page.title}"?`)) deletePageMutation.mutate(page.id);
                                }}
                                className="p-1.5 text-muted-foreground hover:text-rose-400 hover:bg-rose-400/10 rounded transition-colors"
                                title="Delete Page"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* New / Edit Page Modal */}
              {(showNewPageModal || editingPage) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                  <div className="w-full max-w-2xl bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between border-b border-border/50 pb-3">
                      <h3 className="text-base font-bold text-foreground">
                        {editingPage ? `Edit Page: ${editingPage.title}` : "Create New Custom Page"}
                      </h3>
                      <button
                        onClick={() => { setShowNewPageModal(false); setEditingPage(null); }}
                        className="p-1 text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-muted-foreground">Page Title</label>
                          <input
                            className={fc}
                            placeholder="e.g. Shipping Policy"
                            value={editingPage ? editingPage.title : pageForm.title}
                            onChange={(e) => {
                              if (editingPage) setEditingPage({ ...editingPage, title: e.target.value });
                              else setPageForm({ ...pageForm, title: e.target.value });
                            }}
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-xs font-medium text-muted-foreground">URL Slug</label>
                          <input
                            className={fc}
                            placeholder="e.g. shipping-policy"
                            value={editingPage ? editingPage.slug : pageForm.slug}
                            onChange={(e) => {
                              if (editingPage) setEditingPage({ ...editingPage, slug: e.target.value });
                              else setPageForm({ ...pageForm, slug: e.target.value });
                            }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">Page HTML Content</label>
                        <textarea
                          className={`${fc} h-44 font-mono text-xs resize-y`}
                          placeholder="<h1>Title</h1><p>Content body text...</p>"
                          value={editingPage ? editingPage.content : pageForm.content}
                          onChange={(e) => {
                            if (editingPage) setEditingPage({ ...editingPage, content: e.target.value });
                            else setPageForm({ ...pageForm, content: e.target.value });
                          }}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-medium text-muted-foreground">Footer Placement</label>
                          <select
                            className={fc}
                            value={editingPage ? editingPage.footer_section : pageForm.footer_section}
                            onChange={(e) => {
                              if (editingPage) setEditingPage({ ...editingPage, footer_section: e.target.value });
                              else setPageForm({ ...pageForm, footer_section: e.target.value });
                            }}
                          >
                            <option value="Company">Company</option>
                            <option value="Legal">Legal</option>
                            <option value="Help">Help / Care</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-2 pt-6">
                          <input
                            type="checkbox"
                            id="chk-published"
                            checked={editingPage ? editingPage.is_published : pageForm.is_published}
                            onChange={(e) => {
                              if (editingPage) setEditingPage({ ...editingPage, is_published: e.target.checked });
                              else setPageForm({ ...pageForm, is_published: e.target.checked });
                            }}
                            className="h-4 w-4 rounded border-border"
                          />
                          <label htmlFor="chk-published" className="text-xs font-bold text-foreground cursor-pointer">Published Live</label>
                        </div>

                        <div className="flex items-center gap-2 pt-6">
                          <input
                            type="checkbox"
                            id="chk-footer"
                            checked={editingPage ? editingPage.show_in_footer : pageForm.show_in_footer}
                            onChange={(e) => {
                              if (editingPage) setEditingPage({ ...editingPage, show_in_footer: e.target.checked });
                              else setPageForm({ ...pageForm, show_in_footer: e.target.checked });
                            }}
                            className="h-4 w-4 rounded border-border"
                          />
                          <label htmlFor="chk-footer" className="text-xs font-bold text-foreground cursor-pointer">Show in Footer</label>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-border/50">
                      <button
                        type="button"
                        onClick={() => { setShowNewPageModal(false); setEditingPage(null); }}
                        className="flex-1 py-2.5 rounded-xl border border-border text-xs font-bold text-foreground hover:bg-accent"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingPage) {
                            updatePageMutation.mutate({ id: editingPage.id, payload: editingPage });
                          } else {
                            createPageMutation.mutate(pageForm);
                          }
                        }}
                        disabled={createPageMutation.isPending || updatePageMutation.isPending}
                        className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center gap-2"
                      >
                        {(createPageMutation.isPending || updatePageMutation.isPending) ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Page"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Bar */}
          {tab !== "pages" && hasPermission("settings.general.manage") && (
            <div className="mt-8 pt-4 border-t border-border/50 flex justify-end w-full">
              <button
                onClick={handleSave}
                disabled={updateSettings.isPending}
                className="px-6 py-2.5 bg-primary text-primary-foreground text-xs font-bold uppercase tracking-wider rounded-lg hover:opacity-90 transition-all flex items-center gap-2 shadow-lg"
              >
                {updateSettings.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : savedTab === tab ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Settings2 className="h-4 w-4" />
                )}
                <span>{savedTab === tab ? "Settings Saved!" : "Save Changes"}</span>
              </button>
            </div>
          )}

      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}>
      <SettingsFormContent />
    </Suspense>
  );
}
