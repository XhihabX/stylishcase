"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminNotificationBell from "@/components/admin/AdminNotificationBell";
import { useAuth } from "@/lib/hooks/useAuth";
import { Menu, Sun, Moon, LayoutDashboard, ShoppingCart, Package, Store } from "lucide-react";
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

function AdminShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const pathname = usePathname();
  const { user } = useAuth();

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

          {/* Search Placeholder */}
          <div className="hidden lg:flex flex-1 items-center max-w-md">
            <div className="relative w-full group">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <svg className="h-4 w-4 text-foreground/40 group-focus-within:text-foreground transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input 
                type="text" 
                placeholder="Search anything..." 
                className="w-full rounded-full border border-foreground/10 bg-foreground/5 pl-9 pr-12 py-1.5 text-sm text-foreground outline-none focus:bg-foreground/10 focus:ring-1 focus:ring-primary/40 transition-all placeholder:text-foreground/40"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded bg-foreground/5 px-1.5 text-[10px] font-medium text-foreground/40 opacity-100">
                  <span className="text-xs">⌘</span>K
                </kbd>
              </div>
            </div>
          </div>

          <div className="flex-1 lg:hidden" />

          <div className="flex items-center gap-3">
            {/* Theme Switcher Button */}
            <button
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-foreground/15 bg-foreground/5 hover:bg-foreground/10 text-foreground text-xs font-bold transition-all active:scale-95 shadow-xs cursor-pointer"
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

            {/* User Profile Minimal */}
            <button className="flex items-center gap-2.5 rounded-full p-1 pl-3 hover:bg-foreground/5 transition-colors border border-transparent hover:border-foreground/10">
              <span className="hidden sm:block text-xs font-medium text-foreground/70">
                {user?.name}
              </span>
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-[11px] font-bold text-white shadow-sm border border-white/20">
                {user?.name?.charAt(0).toUpperCase() || "A"}
              </div>
            </button>
          </div>
        </header>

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
            href="/adminportal/superadmin/pos"
            className={cn(
              "flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all",
              pathname.includes("/pos")
                ? "text-primary font-bold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Store className="h-4.5 w-4.5" />
            <span className="text-[10px] mt-0.5">POS</span>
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
      <AdminShell>{children}</AdminShell>
    </AuthGuard>
  );
}
