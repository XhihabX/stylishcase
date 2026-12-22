"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/hooks/useAuth";
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Store,
  ClipboardList,
  UserCircle,
  BarChart3,
  Settings,
  Shield,
  MapPin,
  Scissors,
  LogOut,
  ChevronRight,
  Sparkles,
  CalendarDays,
  Receipt,
  Cog,
  FileText,
  RotateCcw,
  Truck,
  Tag,
  Trash2,
  X,
  Star,
} from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { useAdminLang } from "@/lib/context/AdminLanguageContext";

interface NavGroup {
  label: string;
  labelBn: string;
  items: NavItem[];
}

interface NavItem {
  label: string;
  labelBn: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
  badge?: string;
  isAlertBadge?: boolean;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    labelBn: "ওভারভিউ",
    items: [
      {
        label: "Dashboard",
        labelBn: "ড্যাশবোর্ড",
        href: "/adminportal/superadmin/dashboard/",
        icon: LayoutDashboard,
        permission: "dashboard.view",
      },
    ],
  },
  {
    label: "Operations",
    labelBn: "অপারেশনস",
    items: [
      {
        label: "Expenses & Daily Entry",
        labelBn: "দৈনিক খরচ ও এন্ট্রি",
        href: "/adminportal/superadmin/expenses/",
        icon: Receipt,
        permission: "finance.expenses.manage",
      },
      {
        label: "Suppliers",
        labelBn: "সাপ্লায়ার",
        href: "/adminportal/superadmin/raw-materials/suppliers/",
        icon: Truck,
        permission: "products.view",
      },
    ],
  },
  {
    label: "Selling",
    labelBn: "অনলাইন সেলিং",
    items: [
      {
        label: "Online Store",
        labelBn: "অনলাইন স্টোর",
        href: "/adminportal/superadmin/ecommerce/",
        icon: ShoppingCart,
        permission: "ecommerce.catalog.manage",
      },
      {
        label: "Coupons & Combo Offers",
        labelBn: "কুপন ও কম্বো অফার",
        href: "/adminportal/superadmin/marketing/coupons/",
        icon: Tag,
        permission: "ecommerce.coupons.manage",
      },
      {
        label: "Reviews",
        labelBn: "কাস্টমার রিভিউ",
        href: "/adminportal/superadmin/reviews/",
        icon: Star,
        permission: "ecommerce.reviews.moderate",
      },
    ],
  },
  {
    label: "Shared",
    labelBn: "ম্যানেজমেন্ট",
    items: [
      {
        label: "Products",
        labelBn: "প্রোডাক্ট",
        href: "/adminportal/superadmin/products/",
        icon: Package,
        permission: "products.view",
      },
      {
        label: "Orders",
        labelBn: "অর্ডার",
        href: "/adminportal/superadmin/orders/",
        icon: ClipboardList,
        permission: "orders.view",
      },
      {
        label: "Shipments",
        labelBn: "কুরিয়ার ও শিপমেন্ট",
        href: "/adminportal/superadmin/shipments/",
        icon: Truck,
        permission: "shipments.view",
      },
      {
        label: "Returns",
        labelBn: "রিটার্ন ও রিফান্ড",
        href: "/adminportal/superadmin/orders/returns/",
        icon: RotateCcw,
        permission: "orders.view",
      },
      {
        label: "Customers",
        labelBn: "কাস্টমার",
        href: "/adminportal/superadmin/customers/",
        icon: UserCircle,
        permission: "customers.view",
      },
      {
        label: "Finance",
        labelBn: "ফিন্যান্স ও হিসাব",
        href: "/adminportal/superadmin/finance/",
        icon: BarChart3,
        permission: "finance.expenses.manage",
      },
      {
        label: "Reports",
        labelBn: "রিপোর্টস",
        href: "/adminportal/superadmin/reports/",
        icon: FileText,
        permission: "reports.view",
      },
    ],
  },
  {
    label: "System",
    labelBn: "সিস্টেম",
    items: [
      {
        label: "Users & Roles",
        labelBn: "ইউজার ও রোল",
        href: "/adminportal/superadmin/users-roles/",
        icon: Users,
        permission: "users.manage",
      },
      {
        label: "Settings",
        labelBn: "সেটিংস",
        href: "/adminportal/superadmin/settings/",
        icon: Settings,
        permission: "settings.general.manage",
      },
      {
        label: "Activity Logs",
        labelBn: "অ্যাক্টিভিটি লগ",
        href: "/adminportal/superadmin/activity-logs/",
        icon: FileText,
        permission: "activity_log.view",
      },
      {
        label: "Recycle Bin",
        labelBn: "রিসাইকেল বিন",
        href: "/adminportal/superadmin/recycle-bin/",
        icon: Trash2,
        permission: "products.manage",
      },
    ],
  },
];

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const { user, logout, hasPermission } = useAuth();
  const { isBn, t } = useAdminLang();

  const { data: summary } = useQuery<any>({
    queryKey: ["dashboard-summary"],
    queryFn: async () => {
      try {
        const { data } = await apiClient.get("/dashboard/summary");
        return data.data;
      } catch {
        return null;
      }
    },
    refetchInterval: 60000,
  });

  const alertCount = summary?.inventory?.unresolved_alerts_count || 0;
  const shipmentAlertCount = summary?.shipments?.unresolved_shipment_alerts || 0;

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-[70] flex w-64 flex-col bg-background/95 backdrop-blur-3xl border-r border-border/40 shadow-lg transition-transform duration-300 ease-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo & Mobile Close */}
        <div className="flex h-14 items-center justify-between px-6 border-b border-border/40">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-black shadow-[0_0_15px_rgba(16,185,129,0.5)]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground tracking-tight leading-none">Stylish Case</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 font-medium uppercase tracking-wider">{t("Command Center", "অ্যাডমিন প্যানেল")}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/80 transition-colors"
            title="Close Sidebar Menu"
            aria-label="Close Sidebar Menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-6 px-4 scrollbar-thin">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter(
              (item) => !item.permission || hasPermission(item.permission)
            );

            if (visibleItems.length === 0) return null;

            return (
              <div key={group.label} className="mb-6 last:mb-0">
                <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70">
                  {isBn ? group.labelBn : group.label}
                </p>
                <ul className="space-y-1">
                  {visibleItems.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      pathname.startsWith(item.href.replace(/\/$/, ""));
                    const Icon = item.icon;
                    const showBadge = (item.label === "Expenses" || item.label === "Raw Materials" || item.label === "Products") && alertCount > 0;
                    const showShipmentBadge = item.label === "Shipments" && shipmentAlertCount > 0;
                    const badgeValue = item.label === "Shipments" ? shipmentAlertCount : alertCount;

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onClose}
                          className={cn(
                            "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300 relative overflow-hidden",
                            isActive
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-sm font-semibold"
                              : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground border border-transparent"
                          )}
                        >
                          {isActive && (
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                          )}
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0 transition-colors",
                              isActive
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-muted-foreground/70 group-hover:text-foreground"
                            )}
                          />
                          <span className="flex-1 truncate">{isBn ? item.labelBn : item.label}</span>
                          {(showBadge || showShipmentBadge) && (
                            <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500/20 px-1.5 text-[10px] font-extrabold text-rose-500 border border-rose-500/30 animate-pulse">
                              {badgeValue}
                            </span>
                          )}
                          {isActive && !showBadge && !showShipmentBadge && (
                            <ChevronRight className="h-3.5 w-3.5 text-emerald-500 opacity-70" />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* User footer */}
        <div className="border-t border-border/40 p-4 bg-background/50">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2 border border-transparent hover:border-border/50 hover:bg-accent/30 transition-all cursor-pointer" onClick={logout}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground">
              {user?.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-[13px] font-semibold text-foreground">
                {user?.name}
              </p>
              <p className="truncate text-[11px] text-muted-foreground font-medium">
                {user?.is_super_admin ? "Super Admin" : user?.roles?.[0]?.name}
              </p>
            </div>
            <LogOut className="h-4 w-4 text-muted-foreground opacity-50 group-hover:opacity-100" />
          </div>
        </div>
      </aside>
    </>
  );
}
