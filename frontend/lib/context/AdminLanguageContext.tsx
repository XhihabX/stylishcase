"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export type AdminLang = "en" | "bn";

interface AdminLanguageContextValue {
  lang: AdminLang;
  isBn: boolean;
  setLang: (next: AdminLang) => void;
  toggleLang: () => void;
  t: (en: string, bn: string) => string;
}

const AdminLanguageContext = createContext<AdminLanguageContextValue>({
  lang: "en",
  isBn: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (en) => en,
});

const STORAGE_KEY = "admin_lang";

/**
 * Curated Standard Bangladeshi E-Commerce Bangla Dictionary (স্ট্যান্ডার্ড প্রফেশনাল বাংলা — খাঁটি/কঠিন বাংলা নয়)
 * Used to seamlessly translate static UI labels & placeholders across all 27 Admin pages.
 * Dynamic values (customer names, order numbers, phone numbers, SKUs, prices, input values) are NEVER touched.
 */
const STANDARD_BN_MAP: Record<string, string> = {
  // Common Actions & Buttons
  "Save": "সেভ করুন",
  "Save Changes": "পরিবর্তন সেভ করুন",
  "Save Settings": "সেটিংস সেভ করুন",
  "Settings Saved!": "সেটিংস সেভ হয়েছে!",
  "Saving...": "সেভ হচ্ছে...",
  "Edit": "এডিট",
  "Delete": "ডিলিট",
  "Remove": "রিমুভ",
  "Cancel": "বাতিল",
  "Close": "বন্ধ করুন",
  "Confirm": "কনফার্ম করুন",
  "Update": "আপডেট করুন",
  "Create": "তৈরি করুন",
  "Add": "যোগ করুন",
  "Add New": "নতুন যোগ করুন",
  "Back": "ফিরে যান",
  "Refresh": "রিফ্রেশ",
  "Reset Filters": "ফিল্টার রিসেট",
  "Search": "সার্চ করুন",
  "Filter": "ফিল্টার",
  "Export": "এক্সপোর্ট",
  "Print": "প্রিন্ট",
  "View": "দেখুন",
  "View Details": "বিস্তারিত দেখুন",
  "Apply": "অ্যাপ্লাই করুন",
  "Loading...": "লোড হচ্ছে...",
  "Active": "অ্যাক্টিভ",
  "Inactive": "ইনঅ্যাক্টিভ",
  "Draft": "ড্রাফট",
  "Archived": "আর্কাইভড",
  "Visible": "দেখাবে",
  "Hidden": "লুকানো",
  "Optional": "ঐচ্ছিক",
  "Actions": "অ্যাকশন",
  "Status": "স্ট্যাটাস",
  "Date": "তারিখ",
  "Total": "মোট",
  "Amount": "টাকার পরিমাণ",
  "Note": "নোট",
  "Notes": "নোটস",
  "Description": "বিবরণ",
  "Title": "টাইটেল",
  "Name": "নাম",
  "Phone": "ফোন",
  "Email": "ইমেইল",
  "Address": "ঠিকানা",
  "Category": "ক্যাটাগরি",
  "Categories": "ক্যাটাগরি",
  "Price": "দাম",
  "Stock": "স্টক",
  "Quantity": "পরিমাণ",
  "Previous": "আগের পেজ",
  "Next": "পরের পেজ",

  // Dashboard
  "Executive Dashboard": "এক্সিকিউটিভ ড্যাশবোর্ড",
  "Dashboard Overview": "ড্যাশবোর্ড ওভারভিউ",
  "Total Revenue": "মোট বিক্রি (রেভিনিউ)",
  "Total Sales Revenue": "মোট সেলস রেভিনিউ",
  "Net Profit": "নেট প্রফিট",
  "Total Orders": "মোট অর্ডার",
  "Pending Orders": "পেন্ডিং অর্ডার",
  "Total Customers": "মোট কাস্টমার",
  "Low Stock Alerts": "লো স্টক অ্যালার্ট",
  "Recent Orders": "সাম্প্রতিক অর্ডার",
  "Top Selling Products": "বেস্ট সেলিং প্রোডাক্ট",
  "Today": "আজ",
  "This Week": "এই সপ্তাহ",
  "This Month": "এই মাস",
  "All Time": "সব সময়",

  // Orders Management
  "Order Management System": "অর্ডার ম্যানেজমেন্ট সিস্টেম",
  "International Standard Order Processing & Fulfillment Hub": "অর্ডার প্রসেসিং, কুরিয়ার বুকিং ও ডেলিভারি হাব",
  "Active Orders": "অ্যাক্টিভ অর্ডার",
  "All Active": "সব অ্যাক্টিভ",
  "All Orders": "সব অর্ডার",
  "Successful Orders ✅": "সাকসেসফুল অর্ডার ✅",
  "Cancelled / Returned ❌": "ক্যানসেল / রিটার্ন ❌",
  "Pending ⏳": "পেন্ডিং ⏳",
  "Processing ⚙️": "প্রসেসিং ⚙️",
  "On Hold ⏸️": "অন হোল্ড ⏸️",
  "Shipped 🚚": "শিপড 🚚",
  "Delivered ✅": "ডেলিভার্ড ✅",
  "Cancelled ❌": "ক্যানসেলড ❌",
  "Pending": "পেন্ডিং",
  "Processing": "প্রসেসিং",
  "On Hold": "অন হোল্ড",
  "Shipped": "শিপড",
  "Delivered": "ডেলিভার্ড",
  "Cancelled": "ক্যানসেলড",
  "Returned": "রিটার্নড",
  "On Hold Orders": "অন হোল্ড অর্ডার",
  "In Processing": "প্রসেসিংয়ে আছে",
  "Returns & Refunds": "রিটার্ন ও রিফান্ড",
  "Live 10s Auto-Sync": "লাইভ ১০সে অটো-সিঙ্ক",
  "Book with Steadfast": "Steadfast-এ বুক করুন",
  "Refresh Status": "স্ট্যাটাস রিফ্রেশ",
  "Order Details": "অর্ডারের বিস্তারিত",
  "Edit Order": "অর্ডার এডিট",
  "Edit Order Details": "অর্ডার এডিট করুন",
  "Print / Save Invoice": "ইনভয়েস প্রিন্ট / সেভ",
  "Ordered Items": "অর্ডার করা প্রোডাক্ট",
  "Order Timeline & History": "অর্ডার টাইমলাইন ও হিস্টোরি",
  "Admin Internal Note": "অ্যাডমিন ইন্টারনাল নোট",
  "Save Admin Note": "অ্যাডমিন নোট সেভ করুন",
  "Status Management": "স্ট্যাটাস ম্যানেজমেন্ট",
  "Select New Status": "নতুন স্ট্যাটাস সিলেক্ট করুন",
  "Add Product to Order": "অর্ডারে প্রোডাক্ট যোগ করুন",
  "Close Product Picker": "প্রোডাক্ট পিকার বন্ধ করুন",
  "Customer Contact Info": "কাস্টমারের যোগাযোগ তথ্য",
  "Shipping Address & Location Zone": "ডেলিভারি ঠিকানা ও জোন",
  "Subtotal": "সাবটোটাল",
  "Shipping Fee": "ডেলিভারি চার্জ",
  "Discount": "ডিসকাউন্ট",
  "Grand Total": "সর্বমোট (Grand Total)",
  "Inside Dhaka": "ঢাকার ভিতরে",
  "Outside Dhaka": "ঢাকার বাইরে",
  "Customer Name": "কাস্টমারের নাম",
  "Phone Number": "ফোন নাম্বার",
  "Email (Optional)": "ইমেইল (ঐচ্ছিক)",
  "Street Address Line": "বিস্তারিত ঠিকানা",
  "City / District": "শহর / জেলা",
  "Shipping Charge (৳)": "ডেলিভারি চার্জ (৳)",
  "Discount Amount (৳)": "ডিসকাউন্ট (৳)",
  "Search order #, customer, phone...": "অর্ডার নং, কাস্টমার বা ফোন নাম্বার দিয়ে সার্চ করুন...",
  "Filter successful orders by phone (01XXXXXXXXX) or order #...": "ফোন নাম্বার (01XXXXXXXXX) বা অর্ডার নং দিয়ে সাকসেসফুল অর্ডার ফিল্টার করুন...",
  "Search product by name, model, color, or SKU...": "প্রোডাক্টের নাম, মডেল, কালার বা SKU দিয়ে সার্চ করুন...",

  // Products & Catalog
  "Products Catalog": "প্রোডাক্ট ক্যাটালগ",
  "Add Product": "নতুন প্রোডাক্ট",
  "Add New Product": "নতুন প্রোডাক্ট যোগ করুন",
  "Create New Product": "নতুন প্রোডাক্ট তৈরি করুন",
  "Edit Product": "প্রোডাক্ট এডিট করুন",
  "Save Product": "প্রোডাক্ট সেভ করুন",
  "Product Categories": "প্রোডাক্ট ক্যাটাগরি",
  "Coupons & Combos": "কুপন ও কম্বো অফার",
  "Stock Ledger": "স্টক লেজার",
  "Inventory Stock Ledger": "স্টক ও ইনভেন্টরি লেজার",
  "Product Title *": "প্রোডাক্টের নাম *",
  "1. Product Type": "১. প্রোডাক্টের ধরন",
  "2. General Information": "২. সাধারণ তথ্য",
  "3. Product Images": "৩. প্রোডাক্টের ছবি",
  "4. Product Variants": "৪. প্রোডাক্ট ভ্যারিয়েন্ট (মডেল ও কালার)",
  "Simple Product": "সিম্পল প্রোডাক্ট",
  "Variant Product": "ভ্যারিয়েন্ট প্রোডাক্ট",
  "Color Photo Mapping": "কালার অনুযায়ী ছবি সিলেক্ট",
  "Add Image": "ছবি যোগ করুন",
  "Primary Cover": "মেইন কভার",
  "Out of Stock": "স্টক শেষ",
  "In Stock": "স্টকে আছে",

  // Coupons & Combo Offers
  "Coupons & Combo Offers": "কুপন ও কম্বো অফার",
  "Promo Coupons": "কুপন কোড",
  "Combo Offers (কম্বো অফার)": "কম্বো অফার",
  "Create Coupon": "নতুন কুপন তৈরি করুন",
  "Save Combo Offer Settings": "কম্বো অফার সেভ করুন",

  // Shipments, Customers, Finance, Expenses, Reports, System
  "Shipments": "কুরিয়ার ও শিপমেন্ট",
  "Shipments & Steadfast": "শিপমেন্ট ও Steadfast কুরিয়ার",
  "Failed Shipments": "ফেইল্ড শিপমেন্ট",
  "Remittances": "কুরিয়ার পেমেন্ট (Remittance)",
  "Customers": "কাস্টমার লিস্ট",
  "Customers Directory": "কাস্টমার ডিরেক্টরি",
  "Daily Expenses": "দৈনিক খরচ",
  "Expenses & Daily Entry": "দৈনিক খরচ ও এন্ট্রি",
  "Add Expense": "নতুন খরচ যোগ করুন",
  "Finance": "ফিন্যান্স ও হিসাব",
  "Finance & P&L": "ফিন্যান্স ও লাভ-ক্ষতি",
  "Reports": "রিপোর্টস",
  "Executive Reports": "এক্সিকিউটিভ রিপোর্টস",
  "Suppliers": "সাপ্লায়ার লিস্ট",
  "Online Store": "অনলাইন স্টোর",
  "Users & Roles": "ইউজার ও রোল",
  "Roles & Permissions": "রোল ও পারমিশন",
  "Activity Logs": "অ্যাক্টিভিটি লগ",
  "Recycle Bin": "রিসাইকেল বিন",
  "System Settings & Integrations": "সিস্টেম সেটিংস ও ইন্টিগ্রেশন",
  "Manage store logo, branding, marketing pixels, SEO, CMS pages, and courier integrations":
    "স্টোর লোগো, হোমপেজ ব্যানার, ডেলিভারি চার্জ, কুরিয়ার, SEO এবং অন্যান্য সেটিংস ম্যানেজ করুন",

  // Settings & Homepage Section Labels
  "Main Cover Photo": "মেইন কভার ফটো",
  "Add Slide": "নতুন স্লাইড যোগ করুন",
  "Add Review": "নতুন রিভিউ যোগ করুন",
  "Upload Banner": "ব্যানার আপলোড করুন",
  "Upload Photo": "ছবি আপলোড করুন",
  "Upload Image": "ছবি আপলোড করুন",
  "Section Heading": "সেকশন হেডিং",
  "Section Title": "সেকশন টাইটেল",
  "Section Subtitle": "সেকশন সাবটাইটেল",
  "Sort Mode": "সর্টিং মোড",
  "Max Products": "সর্বোচ্চ প্রোডাক্ট",
  "Max Categories Displayed": "সর্বোচ্চ ক্যাটাগরি সংখ্যা",
  "Max Rows": "সর্বোচ্চ রো",
  "Products / Row": "প্রতি রো-তে প্রোডাক্ট",
  "CTA Label": "বাটনের লেখা",
  "Headline": "হেডলাইন",
  "Subtitle": "সাবটাইটেল",
  "Button Text": "বাটনের লেখা",
  "Link URL": "লিংক URL",
  "Store Name": "স্টোরের নাম",
  "Support Phone": "সাপোর্ট ফোন নাম্বার",
  "Support Email": "সাপোর্ট ইমেইল",
  "Currency Symbol": "কারেন্সি চিহ্ন",
  "Store Address": "স্টোরের ঠিকানা",
  "Footer Brand Description": "ফুটার ব্র্যান্ড বিবরণ",
  "Top Announcement Bar Text": "টপ অ্যানাউন্সমেন্ট বার লেখা",
  "Inside Dhaka Fee (৳)": "ঢাকার ভিতরে ডেলিভারি চার্জ (৳)",
  "Outside Dhaka Fee (৳)": "ঢাকার বাইরে ডেলিভারি চার্জ (৳)",
  "Free Delivery Threshold (৳, 0 = Off)": "ফ্রি ডেলিভারি লিমিট (৳, 0 = বন্ধ)",
  "Choose & Upload New Logo": "নতুন লোগো আপলোড করুন",
  "Active Logo Configured": "লোগো সেট করা আছে",
  "No Logo Uploaded": "কোনো লোগো আপলোড করা নেই",
  "Create New Page": "নতুন পেজ তৈরি করুন",
  "Page Title": "পেজ টাইটেল",
  "URL Slug": "URL স্লাগ",
  "Footer Section": "ফুটার সেকশন",
  "Published Live": "লাইভ পাবলিশড",
  "Show in Footer": "ফুটারে দেখাবে",
  "Current Password *": "বর্তমান পাসওয়ার্ড *",
  "New Password (Min 8 characters) *": "নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর) *",
  "Confirm New Password *": "নতুন পাসওয়ার্ড আবার দিন *",
  "Update Admin Password": "অ্যাডমিন পাসওয়ার্ড আপডেট করুন",
  "Default Title Template": "ডিফল্ট SEO টাইটেল",
  "Default Meta Description": "ডিফল্ট মেটা বিবরণ",
  "WhatsApp Helpline Number": "হোয়াটসঅ্যাপ হেল্পলাইন নাম্বার",
  "Instagram Profile URL": "ইনস্টাগ্রাম লিংক",
  "YouTube Channel URL": "ইউটিউব চ্যানেল লিংক",
  "TikTok Profile URL": "টিকটক লিংক",
  "Facebook Page URL (Redirect Target)": "ফেসবুক পেজ লিংক",
  "Facebook Display Name": "ফেসবুক পেজের নাম",
  "Follower Count Text": "ফলোয়ার সংখ্যা টেক্সট",
};

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "NOSCRIPT", "TEXTAREA", "SVG"]);

export function AdminLanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AdminLang>("en");
  const originalTextMap = useRef(new WeakMap<Text, string>());
  const originalPlaceholderMap = useRef(new WeakMap<HTMLElement, string>());

  // Hydrate saved preference safely on client mount (prevents SSR hydration mismatch)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "bn" || saved === "en") {
        setLangState(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = (next: AdminLang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === "en" ? "bn" : "en");
  const isBn = lang === "bn";
  const t = (en: string, bn: string) => (lang === "bn" ? bn : en);

  // Safe, lossless DOM dictionary pass for secondary admin pages inside .admin-portal-root
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.querySelector(".admin-portal-root") as HTMLElement | null;
    if (!root) return;

    let rafId: number | null = null;

    const applyTranslations = () => {
      // 1. Text nodes
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        const textNode = node as Text;
        const parent = textNode.parentElement;
        if (!parent || SKIP_TAGS.has(parent.tagName) || parent.closest("[data-no-translate='true']")) {
          continue;
        }

        const currentVal = textNode.nodeValue ?? "";
        const storedOriginal = originalTextMap.current.get(textNode);

        if (lang === "bn") {
          const source = storedOriginal ?? currentVal;
          const trimmed = source.trim();
          if (!trimmed || trimmed.length > 160) continue;
          const translated = STANDARD_BN_MAP[trimmed];
          if (translated) {
            if (!storedOriginal) {
              originalTextMap.current.set(textNode, source);
            }
            const leading = source.match(/^\s*/)?.[0] ?? "";
            const trailing = source.match(/\s*$/)?.[0] ?? "";
            const nextVal = `${leading}${translated}${trailing}`;
            if (textNode.nodeValue !== nextVal) {
              textNode.nodeValue = nextVal;
            }
          }
        } else if (storedOriginal !== undefined && textNode.nodeValue !== storedOriginal) {
          textNode.nodeValue = storedOriginal;
        }
      }

      // 2. Input / Textarea placeholders
      const inputs = root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input[placeholder], textarea[placeholder]");
      inputs.forEach((el) => {
        if (el.closest("[data-no-translate='true']")) return;
        const currentPh = el.getAttribute("placeholder") ?? "";
        const storedPh = originalPlaceholderMap.current.get(el);
        if (lang === "bn") {
          const source = storedPh ?? currentPh;
          const translated = STANDARD_BN_MAP[source.trim()];
          if (translated) {
            if (!storedPh) originalPlaceholderMap.current.set(el, source);
            if (currentPh !== translated) el.setAttribute("placeholder", translated);
          }
        } else if (storedPh !== undefined && currentPh !== storedPh) {
          el.setAttribute("placeholder", storedPh);
        }
      });
    };

    applyTranslations();

    const observer = new MutationObserver(() => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(applyTranslations);
    });
    observer.observe(root, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [lang]);

  return (
    <AdminLanguageContext.Provider value={{ lang, isBn, setLang, toggleLang, t }}>
      {children}
    </AdminLanguageContext.Provider>
  );
}

export function useAdminLang() {
  return useContext(AdminLanguageContext);
}
