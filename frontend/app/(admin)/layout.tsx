"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminNotificationBell, { type SystemNotification } from "@/components/admin/AdminNotificationBell";
import type { LatestOrderAlertMeta } from "@/lib/utils/adminNotifications";
import { AdminFeedbackProvider } from "@/components/admin/AdminFeedbackProvider";
import { AdminLanguageProvider, useAdminLang } from "@/lib/context/AdminLanguageContext";
import { useAuth } from "@/lib/hooks/useAuth";
import { adminClient } from "@/lib/api/adminClient";
import { Menu, Sun, Moon, LayoutDashboard, ShoppingCart, Package, Receipt, Search, Settings, Lock, LogOut, X } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

// ── Auth Guard ────────────────────────────────────────────────────────────────

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user && !pathname.includes("/login")) {
      router.push("/adminportal/superadmin/login");
    }
  }, [user, isLoading, router, pathname]);

  if (isLoading || (!user && !pathname.includes("/login"))) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// ── Admin Shell ───────────────────────────────────────────────────────────────

const QUICK_JUMP_ROUTES: Array<{ label: string; href: string; group: string; permission?: string }> = [
  { label: "Dashboard Overview", href: "/adminportal/superadmin/dashboard/", group: "Core" },
  { label: "Orders Management", href: "/adminportal/superadmin/orders/", group: "Commerce", permission: "orders.view" },
  { label: "Returns & Refunds", href: "/adminportal/superadmin/orders/returns/", group: "Commerce", permission: "orders.view" },
  { label: "Products Catalog", href: "/adminportal/superadmin/products/", group: "Catalog", permission: "products.view" },
  { label: "Add New Product", href: "/adminportal/superadmin/products/new/", group: "Catalog", permission: "products.manage" },
  { label: "Categories", href: "/adminportal/superadmin/products/categories/", group: "Catalog", permission: "products.view" },
  { label: "Inventory Stock Ledger", href: "/adminportal/superadmin/products/stock/", group: "Catalog", permission: "products.view" },
  { label: "Reviews Moderation", href: "/adminportal/superadmin/reviews/", group: "Commerce", permission: "ecommerce.reviews.moderate" },
  { label: "Shipments & Steadfast", href: "/adminportal/superadmin/shipments/", group: "Fulfillment", permission: "orders.view" },
  { label: "Daily Expenses & Ledger", href: "/adminportal/superadmin/expenses/", group: "Finance", permission: "finance.view" },
  { label: "Finance & P&L", href: "/adminportal/superadmin/finance/", group: "Finance", permission: "finance.view" },
  { label: "Executive Reports", href: "/adminportal/superadmin/reports/", group: "Finance", permission: "reports.view" },
  { label: "Customers Directory", href: "/adminportal/superadmin/customers/", group: "Commerce", permission: "customers.view" },
  { label: "Online Store & Tracking", href: "/adminportal/superadmin/ecommerce/", group: "Storefront", permission: "ecommerce.manage" },
  { label: "Homepage Sections Builder", href: "/adminportal/superadmin/settings/?tab=homepage", group: "Storefront", permission: "settings.manage" },
  { label: "System Settings & Shipping", href: "/adminportal/superadmin/settings/", group: "System", permission: "settings.manage" },
  { label: "Users & Roles (RBAC)", href: "/adminportal/superadmin/users-roles/", group: "System", permission: "users.view" },
];

function AdminShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [unreadAlertsCount, setUnreadAlertsCount] = useState(0);
  const [latestOrderAlert, setLatestOrderAlert] = useState<LatestOrderAlertMeta | null>(null);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, hasPermission } = useAuth();
  const { lang, setLang, t } = useAdminLang();

  const fetchAdminAlerts = useCallback(async () => {
    if (!user || pathname.includes("/login")) return;
    try {
      setAlertsLoading(true);
      const res = await adminClient.get("/notifications");
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        setUnreadAlertsCount(Number(res.data.unread_count || 0));
        setLatestOrderAlert(res.data.latest_order || null);
      }
    } catch {
      // Non-blocking background alert poll
    } finally {
      setAlertsLoading(false);
    }
  }, [user, pathname]);

  useEffect(() => {
    if (!user || pathname.includes("/login")) return;
    fetchAdminAlerts();
    const interval = setInterval(() => {
      fetchAdminAlerts();
    }, 15000);
    const onVisibility = () => {
      if (document.visibilityState === "visible") fetchAdminAlerts();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [user, pathname, fetchAdminAlerts]);

  const pendingOrdersCount = notifications
    .filter((n) => n.type === "order")
    .reduce((sum, n) => sum + Number(n.count || 0), 0);

  // Keyboard shortcut Cmd/Ctrl + K for quick jump
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredQuickRoutes = QUICK_JUMP_ROUTES.filter(
    (r) =>
      (!r.permission || hasPermission(r.permission)) &&
      (r.label.toLowerCase().includes(quickQuery.trim().toLowerCase()) ||
        r.group.toLowerCase().includes(quickQuery.trim().toLowerCase()))
  );

  // Load saved theme preference from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("admin_theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("admin_theme", nextTheme);
  };

  // Close sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const getMobilePageTitle = (path: string) => {
    if (path.includes("/dashboard")) return t("Dashboard", "ড্যাশবোর্ড");
    if (path.includes("/orders/returns")) return t("Returns", "রিটার্ন ও রিফান্ড");
    if (path.match(/\/orders\/\d+/)) return t("Order Details", "অর্ডার ডিটেইলস");
    if (path.includes("/orders")) return t("Orders", "অর্ডার");
    if (path.includes("/products/new")) return t("Add Product", "নতুন প্রোডাক্ট");
    if (path.includes("/products/categories")) return t("Categories", "ক্যাটাগরি");
    if (path.includes("/products/stock")) return t("Stock Ledger", "স্টক লেজার");
    if (path.includes("/products/edit") || path.match(/\/products\/\d+/)) return t("Edit Product", "প্রোডাক্ট এডিট");
    if (path.includes("/products")) return t("Products", "প্রোডাক্ট");
    if (path.includes("/shipments/failed")) return t("Failed Bookings", "ফেইল্ড বুকিং");
    if (path.includes("/shipments/remittances")) return t("Remittances", "কুরিয়ার পেমেন্ট");
    if (path.includes("/shipments")) return t("Shipments", "কুরিয়ার ও শিপমেন্ট");
    if (path.includes("/expenses") || path.includes("/raw-materials/suppliers")) return path.includes("suppliers") ? t("Suppliers", "সাপ্লায়ার") : t("Expenses", "দৈনিক খরচ");
    if (path.includes("/finance")) return t("Finance & P&L", "ফিন্যান্স ও হিসাব");
    if (path.includes("/reports")) return t("Reports", "রিপোর্ট");
    if (path.includes("/customers")) return t("Customers", "কাস্টমার");
    if (path.includes("/reviews")) return t("Reviews", "রিভিউ");
    if (path.includes("/ecommerce")) return t("Online Store", "অনলাইন স্টোর");
    if (path.includes("/coupons")) return t("Coupons & Combos", "কুপন ও কম্বো");
    if (path.includes("/settings")) return t("Settings", "সেটিংস");
    if (path.includes("/users-roles")) return t("Users & Roles", "ইউজার ও রোল");
    if (path.includes("/notifications")) return t("Notifications", "নোটিফিকেশন");
    if (path.includes("/locations")) return t("Locations", "লোকেশন");
    if (path.includes("/recycle-bin")) return t("Recycle Bin", "রিসাইকেল বিন");
    if (path.includes("/activity-logs")) return t("Activity Logs", "অ্যাক্টিভিটি লগ");
    return t("Admin", "অ্যাডমিন");
  };

  // Login page: no sidebar
  if (pathname.includes("/login")) {
    return <>{children}</>;
  }

  return (
    <div 
      className={cn(
        "admin-portal-root admin-theme flex h-[100dvh] overflow-hidden bg-background text-foreground selection:bg-primary/30 relative transition-colors duration-300",
        theme
      )}
      data-theme={theme}
      data-admin-lang={lang}
    >
      
      {/* ── International Platform Clean Backdrop ── */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Subtle executive top vignette */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-indigo-500/[0.03] to-transparent dark:from-indigo-500/[0.05] blur-3xl pointer-events-none" />
      </div>

      {/* Sidebar */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden lg:pl-64 relative z-10">
        {/* Top bar - Clean uniform native mobile header */}
        <header className="flex h-13 lg:h-14 shrink-0 items-center gap-1.5 sm:gap-3 border-b border-border/60 bg-background/90 backdrop-blur-2xl px-2.5 sm:px-4 lg:px-8 z-20 sticky top-0 shadow-sm transition-colors duration-300">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-foreground/80 hover:bg-foreground/5 hover:text-foreground transition-colors lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Mobile Active Page Title */}
          <div className="flex-1 min-w-0 lg:hidden">
            <span className="block text-sm font-extrabold tracking-tight text-foreground truncate">
              {getMobilePageTitle(pathname)}
            </span>
          </div>

          {/* Mobile Quick Jump Search Button */}
          <button
            type="button"
            onClick={() => {
              setQuickQuery("");
              setSearchOpen(true);
            }}
            aria-label="Quick jump search"
            className="flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-foreground/15 bg-foreground/5 text-foreground/80 active:scale-95 transition-all cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Quick Jump Search (⌘K) */}
          <div className="hidden lg:flex flex-1 items-center max-w-md">
            <button
              type="button"
              onClick={() => {
                setQuickQuery("");
                setSearchOpen(true);
              }}
              className="relative w-full group flex items-center justify-between rounded-full border border-foreground/10 bg-foreground/5 hover:bg-foreground/10 pl-9 pr-3 py-1.5 text-sm text-foreground/50 transition-all cursor-pointer text-left"
            >
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <Search className="h-4 w-4 text-foreground/40 group-hover:text-foreground transition-colors" />
              </div>
              <span>{t("Jump to orders, products, settings...", "অর্ডার, প্রোডাক্ট বা সেটিংস খুঁজুন...")}</span>
              <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded bg-foreground/5 px-1.5 text-[10px] font-medium text-foreground/50">
                <span className="text-xs">⌘</span>K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Compact Mobile Single-Tap Language Toggle (< sm) */}
            <button
              type="button"
              data-no-translate="true"
              onClick={() => setLang(lang === "en" ? "bn" : "en")}
              aria-label="Switch Admin language"
              className="sm:hidden flex h-9 px-2.5 items-center justify-center rounded-xl border border-foreground/15 bg-foreground/5 text-[11px] font-extrabold text-foreground active:scale-95 transition-all cursor-pointer"
            >
              {lang === "en" ? "বাংলা" : "EN"}
            </button>

            {/* Full Bilingual Mode Switcher: EN | বাংলা (sm+) */}
            <div
              data-no-translate="true"
              className="hidden sm:inline-flex items-center rounded-full border border-foreground/15 bg-foreground/5 p-0.5 shadow-sm"
              role="group"
              aria-label="Admin language switcher"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer leading-none",
                  lang === "en"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-foreground/70 hover:text-foreground"
                )}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("bn")}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer leading-none",
                  lang === "bn"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-foreground/70 hover:text-foreground"
                )}
              >
                বাংলা
              </button>
            </div>

            {/* Theme Switcher Button */}
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
              className="flex h-9 w-9 sm:w-auto sm:px-3 items-center justify-center gap-2 rounded-xl sm:rounded-full border border-foreground/15 bg-foreground/5 hover:bg-foreground/10 text-foreground text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400 animate-spin-slow" />
                  <span className="hidden md:inline text-[11px] font-bold text-amber-300">{t("Light", "লাইট")}</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-indigo-600" />
                  <span className="hidden md:inline text-[11px] font-bold text-indigo-900">{t("Dark", "ডার্ক")}</span>
                </>
              )}
            </button>

            {/* Notification bell */}
            <AdminNotificationBell
              notifications={notifications}
              unreadCount={unreadAlertsCount}
              latestOrder={latestOrderAlert}
              loading={alertsLoading}
              onRefresh={fetchAdminAlerts}
            />

            <div className="h-4 w-[1px] bg-foreground/10 hidden sm:block"></div>

            {/* User Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex h-9 w-9 sm:w-auto sm:h-auto items-center justify-center sm:gap-2.5 rounded-xl sm:rounded-full sm:p-1 sm:pl-3 hover:bg-foreground/5 transition-colors border border-transparent hover:border-foreground/10 cursor-pointer"
              >
                <span className="hidden sm:block text-xs font-medium text-foreground/70">
                  {user?.name}
                </span>
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-[11px] font-bold text-white shadow-sm border border-white/20">
                  {user?.name?.charAt(0).toUpperCase() || "A"}
                </div>
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                  <div className="animate-overlay absolute right-0 mt-2 w-56 rounded-2xl bg-card border border-border shadow-2xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-border">
                      <p className="text-xs font-bold text-foreground truncate">{user?.name}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
                    </div>
                    <Link
                      href="/adminportal/superadmin/settings/?tab=auth"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                    >
                      <Lock className="h-3.5 w-3.5 text-muted-foreground" /> {t("Change Password", "পাসওয়ার্ড পরিবর্তন")}
                    </Link>
                    <Link
                      href="/adminportal/superadmin/settings/"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                    >
                      <Settings className="h-3.5 w-3.5 text-muted-foreground" /> {t("System Settings", "সিস্টেম সেটিংস")}
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        setProfileOpen(false);
                        await logout();
                        router.push("/adminportal/superadmin/login");
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="h-3.5 w-3.5" /> {t("Sign Out", "লগআউট")}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Quick Jump Command Palette Modal */}
        {searchOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 px-4 modal-backdrop"
            onClick={() => setSearchOpen(false)}
          >
            <div
              className="animate-overlay w-full max-w-lg rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Jump to any admin section..."
                  className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-border/40">
                {filteredQuickRoutes.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-muted-foreground">No matching sections.</p>
                ) : (
                  filteredQuickRoutes.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        router.push(item.href);
                      }}
                      className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-accent transition-colors cursor-pointer"
                    >
                      <span className="text-xs font-semibold text-foreground">{item.label}</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        {item.group}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 overflow-y-auto pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-6">
          <div key={pathname} className="animate-page p-2.5 sm:p-4 lg:p-8 max-w-[1600px] mx-auto w-full">{children}</div>
        </main>

        {/* Sleek Docked Mobile Bottom Tab Bar */}
        <nav
          aria-label="Mobile admin quick navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-40 min-h-[56px] pb-[env(safe-area-inset-bottom)] bg-card/95 backdrop-blur-xl border-t border-border/80 shadow-[0_-4px_18px_rgba(0,0,0,0.08)] px-1 grid grid-cols-5 items-center"
        >
          <Link
            href="/adminportal/superadmin/dashboard/"
            className={cn(
              "relative flex flex-col items-center justify-center h-full transition-all active:scale-[0.95]",
              pathname.includes("/dashboard")
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {pathname.includes("/dashboard") && (
              <span className="absolute top-0 w-6 h-[2px] rounded-full bg-primary" />
            )}
            <LayoutDashboard className="h-4 w-4" />
            <span className="text-[10px] mt-1 leading-none">{t("Home", "ড্যাশবোর্ড")}</span>
          </Link>

          <Link
            href="/adminportal/superadmin/orders/"
            className={cn(
              "relative flex flex-col items-center justify-center h-full transition-all active:scale-[0.95]",
              pathname.includes("/orders")
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {pathname.includes("/orders") && (
              <span className="absolute top-0 w-6 h-[2px] rounded-full bg-primary" />
            )}
            <span className="relative inline-flex">
              <ShoppingCart className="h-4 w-4" />
              {pendingOrdersCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 flex h-[15px] min-w-[15px] px-1 items-center justify-center rounded-full bg-rose-500 text-[9px] font-extrabold text-white ring-2 ring-card shadow-sm">
                  {pendingOrdersCount > 99 ? "99+" : pendingOrdersCount}
                </span>
              )}
            </span>
            <span className="text-[10px] mt-1 leading-none">{t("Orders", "অর্ডার")}</span>
          </Link>

          <Link
            href="/adminportal/superadmin/products/"
            className={cn(
              "relative flex flex-col items-center justify-center h-full transition-all active:scale-[0.95]",
              pathname.includes("/products")
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {pathname.includes("/products") && (
              <span className="absolute top-0 w-6 h-[2px] rounded-full bg-primary" />
            )}
            <Package className="h-4 w-4" />
            <span className="text-[10px] mt-1 leading-none">{t("Products", "প্রোডাক্ট")}</span>
          </Link>

          <Link
            href="/adminportal/superadmin/expenses/"
            className={cn(
              "relative flex flex-col items-center justify-center h-full transition-all active:scale-[0.95]",
              pathname.includes("/expenses")
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {pathname.includes("/expenses") && (
              <span className="absolute top-0 w-6 h-[2px] rounded-full bg-primary" />
            )}
            <Receipt className="h-4 w-4" />
            <span className="text-[10px] mt-1 leading-none">{t("Expenses", "খরচ")}</span>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="relative flex flex-col items-center justify-center h-full text-muted-foreground hover:text-foreground transition-all active:scale-[0.95] cursor-pointer"
          >
            <Menu className="h-4 w-4" />
            <span className="text-[10px] mt-1 leading-none">{t("Menu", "মেনু")}</span>
          </button>
        </nav>
      </div>
    </div>
  );
}

// ── Admin Layout ──────────────────────────────────────────────────────────────

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <AdminLanguageProvider>
        <AdminFeedbackProvider>
          <AdminShell>{children}</AdminShell>
        </AdminFeedbackProvider>
      </AdminLanguageProvider>
    </AuthGuard>
  );
}
