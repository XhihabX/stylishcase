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
} from "lucide-react";
import { adminClient } from "@/lib/api/adminClient";

interface SystemNotification {
  id: string;
  type: string;
  severity: "info" | "warning" | "urgent";
  title: string;
  description: string;
  count: number;
  link: string;
  created_at: string;
}

export default function AdminNotificationBell() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await adminClient.get("/notifications");
      if (res.data?.success) {
        setUnreadCount(res.data.unread_count || 0);
        setNotifications(res.data.notifications || []);
      }
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000); // refresh every 60s
    return () => clearInterval(interval);
  }, []);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 220);
  };

  const handleBellClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsOpen(false);
    router.push("/adminportal/superadmin/notifications");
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
    <div
      className="relative"
      ref={dropdownRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        onClick={handleBellClick}
        title="Click to view full Notification Manager | Hover for quick preview"
        className="relative flex h-9 w-9 items-center justify-center rounded-xl text-foreground/75 hover:bg-muted hover:text-foreground transition-all duration-150 cursor-pointer border border-transparent hover:border-border"
        aria-label="System Alerts & Notifications"
      >
        <Bell className="h-4.5 w-4.5 transition-transform group-hover:scale-105" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-extrabold text-white ring-2 ring-background animate-pulse shadow-sm">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* ── Notification Popover Hover Preview ── */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-border bg-card/95 backdrop-blur-xl shadow-2xl z-50 overflow-hidden text-card-foreground animate-in fade-in slide-in-from-top-2 duration-150"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-3.5 border-b border-border bg-muted/40">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-indigo-500 animate-ping" />
              <h3 className="text-xs font-bold text-foreground tracking-tight uppercase">System Alerts</h3>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                  {unreadCount}
                </span>
              )}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                fetchNotifications();
              }}
              disabled={loading}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="Refresh"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* List of preview alerts */}
          <div className="max-h-[320px] overflow-y-auto divide-y divide-border/60">
            {notifications.length > 0 ? (
              notifications.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={item.link}
                  onClick={() => setIsOpen(false)}
                  className="p-3.5 flex gap-3 hover:bg-muted/50 transition-colors group block"
                >
                  <div className="p-2 rounded-xl bg-muted border border-border shrink-0 h-fit group-hover:scale-105 transition-transform">
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-foreground truncate">{item.title}</p>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 uppercase tracking-wider ${getSeverityBadge(item.severity)}`}>
                        {item.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-1 mt-1.5 text-[10px] font-semibold text-primary group-hover:underline">
                      <span>Quick Resolve</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto mb-2 opacity-30 text-indigo-500" />
                <p className="text-xs font-semibold text-foreground">All Systems Nominal</p>
                <p className="text-[11px] mt-0.5">No pending alerts or inventory warnings.</p>
              </div>
            )}
          </div>

          {/* Footer Action: Navigate to full Notification Manager */}
          <div className="p-2 border-t border-border bg-muted/20">
            <button
              onClick={handleBellClick}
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
