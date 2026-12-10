"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  ShoppingBag,
  Package,
  ShieldAlert,
  RotateCcw,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  ArrowRight,
  X,
} from "lucide-react";

export interface SystemNotification {
  id: string;
  type: string;
  severity: "info" | "warning" | "urgent";
  title: string;
  description: string;
  count: number;
  link: string;
  created_at: string;
}

interface AdminNotificationBellProps {
  notifications: SystemNotification[];
  unreadCount: number;
  loading?: boolean;
  onRefresh: () => void;
}

export default function AdminNotificationBell({
  notifications,
  unreadCount,
  loading = false,
  onRefresh,
}: AdminNotificationBellProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close popover when clicking outside or pressing Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleOpenManager = () => {
    setIsOpen(false);
    router.push("/adminportal/superadmin/notifications/");
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "order":
        return <ShoppingBag className="h-4 w-4 text-blue-500" />;
      case "inventory":
        return <Package className="h-4 w-4 text-amber-500" />;
      case "material":
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      case "return":
        return <RotateCcw className="h-4 w-4 text-purple-500" />;
      case "courier":
        return <ShieldAlert className="h-4 w-4 text-rose-500" />;
      default:
        return <Bell className="h-4 w-4 text-indigo-500" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "urgent":
        return "bg-rose-500/15 border-rose-500/30 text-rose-600 dark:text-rose-300";
      case "warning":
        return "bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-300";
      default:
        return "bg-indigo-500/15 border-indigo-500/30 text-indigo-600 dark:text-indigo-300";
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        title="System Alerts & Pending Orders"
        aria-label="System Alerts & Notifications"
        aria-expanded={isOpen}
        className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl text-foreground/80 hover:bg-muted hover:text-foreground active:scale-95 transition-all cursor-pointer border border-transparent hover:border-border"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-extrabold text-white ring-2 ring-background shadow-sm">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Touch-friendly Mobile Sheet / Desktop Dropdown */}
      {isOpen && (
        <div
          className="fixed inset-x-3 top-14 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 rounded-2xl border border-border bg-card/98 backdrop-blur-xl shadow-2xl z-50 overflow-hidden text-card-foreground animate-overlay"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-3.5 py-3 border-b border-border bg-muted/40">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
              <h3 className="text-xs font-bold text-foreground tracking-tight uppercase">
                Live Store Alerts
              </h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/20">
                  {unreadCount}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRefresh();
                }}
                disabled={loading}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                title="Refresh alerts"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer sm:hidden"
                aria-label="Close alerts"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* List of preview alerts */}
          <div className="max-h-[60vh] sm:max-h-[320px] overflow-y-auto divide-y divide-border/60">
            {notifications.length > 0 ? (
              notifications.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  href={item.link}
                  onClick={() => setIsOpen(false)}
                  className="p-3.5 flex gap-3 hover:bg-muted/50 active:bg-muted/70 transition-colors group block"
                >
                  <div className="p-2 rounded-xl bg-muted border border-border shrink-0 h-fit">
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground truncate">{item.title}</p>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 uppercase tracking-wider ${getSeverityBadge(item.severity)}`}
                      >
                        {item.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-primary group-hover:underline">
                      <span>Tap to open</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-30 text-indigo-500" />
                <p className="text-xs font-semibold text-foreground">All Systems Nominal</p>
                <p className="text-[11px] mt-0.5">No pending orders or inventory warnings.</p>
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div className="p-2 border-t border-border bg-muted/20">
            <button
              type="button"
              onClick={handleOpenManager}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
            >
              <span>Open Notification Manager</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
