"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminNotificationBell from "@/components/admin/AdminNotificationBell";
import { AdminFeedbackProvider } from "@/components/admin/AdminFeedbackProvider";
import { useAuth } from "@/lib/hooks/useAuth";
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

const QUICK_JUMP_ROUTES = [
  { label: "Dashboard Overview", href: "/adminportal/superadmin/dashboard/", group: "Core" },
  { label: "Orders Management", href: "/adminportal/superadmin/orders/", group: "Commerce" },
  { label: "Products Catalog", href: "/adminportal/superadmin/products/", group: "Catalog" },
  { label: "Add New Product", href: "/adminportal/superadmin/products/new/", group: "Catalog" },
  { label: "Categories", href: "/adminportal/superadmin/products/categories/", group: "Catalog" },
  { label: "Inventory Stock Ledger", href: "/adminportal/superadmin/products/stock/", group: "Catalog" },
  { label: "Shipments & Steadfast", href: "/adminportal/superadmin/shipments/", group: "Fulfillment" },
  { label: "Daily Expenses & Ledger", href: "/adminportal/superadmin/expenses/", group: "Finance" },
  { label: "Finance & P&L", href: "/adminportal/superadmin/finance/", group: "Finance" },
  { label: "Executive Reports", href: "/adminportal/superadmin/reports/", group: "Finance" },
  { label: "Customers Directory", href: "/adminportal/superadmin/customers/", group: "Commerce" },
  { label: "Online Store & Tracking", href: "/adminportal/superadmin/ecommerce/", group: "Storefront" },
  { label: "Homepage Sections Builder", href: "/adminportal/superadmin/settings/?tab=homepage", group: "Storefront" },
  { label: "System Settings & Shipping", href: "/adminportal/superadmin/settings/", group: "System" },
  { label: "Users & Roles (RBAC)", href: "/adminportal/superadmin/users-roles/", group: "System" },
];

function AdminShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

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
      r.label.toLowerCase().includes(quickQuery.trim().toLowerCase()) ||
      r.group.toLowerCase().includes(quickQuery.trim().toLowerCase())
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

  // Login page: no sidebar
  if (pathname.includes("/login")) {
    return <>{children}</>;
  }

  return (
    <div 
      className={cn(
        "admin-theme flex h-screen overflow-hidden bg-background text-foreground selection:bg-primary/30 relative transition-colors duration-300",
        theme
      )}
      data-theme={theme}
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
        {/* Top bar - Ultra sleek header */}
        <header className="flex h-14 shrink-0 items-center gap-4 border-b border-white/[0.08] bg-transparent backdrop-blur-2xl px-4 lg:px-8 z-10 sticky top-0 shadow-sm transition-colors duration-300">
          <button
            onClick={() => setSidebarOpen(true)}
            className="flex items-center justify-center rounded-md p-1.5 text-foreground/60 hover:bg-foreground/5 hover:text-foreground transition-colors lg:hidden"
          >
            <Menu className="h-5 w-5" />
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
              <span>Jump to orders, products, settings...</span>
              <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded bg-foreground/5 px-1.5 text-[10px] font-medium text-foreground/50">
                <span className="text-xs">⌘</span>K
              </kbd>
            </button>
          </div>

          <div className="flex-1 lg:hidden" />

          <div className="flex items-center gap-3">
            {/* Theme Switcher Button */}
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-foreground/15 bg-foreground/5 hover:bg-foreground/10 text-foreground text-xs font-bold transition-all active:scale-95 shadow-sm cursor-pointer"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400 animate-spin-slow" />
                  <span className="hidden sm:inline text-[11px] font-bold text-amber-300">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-indigo-600" />
                  <span className="hidden sm:inline text-[11px] font-bold text-indigo-900">Dark Mode</span>
                </>
              )}
            </button>

            {/* Notification bell */}
            <AdminNotificationBell />

            <div className="h-4 w-[1px] bg-foreground/10 hidden sm:block"></div>

            {/* User Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2.5 rounded-full p-1 pl-3 hover:bg-foreground/5 transition-colors border border-transparent hover:border-foreground/10 cursor-pointer"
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
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-card border border-border shadow-2xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-border">
                      <p className="text-xs font-bold text-foreground truncate">{user?.name}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
                    </div>
                    <Link
                      href="/adminportal/superadmin/settings/?tab=auth"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                    >
                      <Lock className="h-3.5 w-3.5 text-muted-foreground" /> Change Password
                    </Link>
                    <Link
                      href="/adminportal/superadmin/settings/"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-foreground hover:bg-accent transition-colors"
                    >
                      <Settings className="h-3.5 w-3.5 text-muted-foreground" /> System Settings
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
                      <LogOut className="h-3.5 w-3.5" /> Sign Out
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
              className="w-full max-w-lg rounded-2xl bg-card border border-border shadow-2xl overflow-hidden"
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
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <div className="animate-page p-4 lg:p-8 max-w-[1600px] mx-auto w-full">{children}</div>
        </main>

        {/* Mobile Floating Bottom Navigation Bar */}
        <nav
          aria-label="Mobile admin quick navigation"
          className="lg:hidden fixed bottom-3 inset-x-3 z-40 max-w-sm mx-auto bg-card/90 backdrop-blur-xl border border-border/80 rounded-2xl shadow-2xl px-3 py-1.5 flex items-center justify-between transition-transform duration-200"
        >
          <Link
            href="/adminportal/superadmin/dashboard"
            className={cn(
              "flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all",
              pathname.includes("/dashboard")
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LayoutDashboard className="h-4.5 w-4.5" />
            <span className="text-[10px] mt-0.5">Home</span>
          </Link>

          <Link
            href="/adminportal/superadmin/orders"
            className={cn(
              "flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all",
              pathname.includes("/orders")
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <ShoppingCart className="h-4.5 w-4.5" />
            <span className="text-[10px] mt-0.5">Orders</span>
          </Link>

          <Link
            href="/adminportal/superadmin/products"
            className={cn(
              "flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all",
              pathname.includes("/products")
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Package className="h-4.5 w-4.5" />
            <span className="text-[10px] mt-0.5">Products</span>
          </Link>

          <Link
            href="/adminportal/superadmin/expenses"
            className={cn(
              "flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all",
              pathname.includes("/expenses")
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Receipt className="h-4.5 w-4.5" />
            <span className="text-[10px] mt-0.5">Expenses</span>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="flex flex-col items-center justify-center py-1 px-2.5 rounded-xl text-muted-foreground hover:text-foreground transition-all cursor-pointer"
          >
            <Menu className="h-4.5 w-4.5" />
            <span className="text-[10px] mt-0.5">Menu</span>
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
      <AdminFeedbackProvider>
        <AdminShell>{children}</AdminShell>
      </AdminFeedbackProvider>
    </AuthGuard>
  );
}
