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
  BellRing,
  CheckCircle2,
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
  const [pushPermission, setPushPermission] = useState<NotificationPermission | "unsupported">("default");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);
  const prevUnreadRef = useRef<number | null>(null);

  // Register lightweight PWA Service Worker & check OS Notification permission
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window)) {
      setPushPermission("unsupported");
    } else {
      setPushPermission(Notification.permission);
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          swRegRef.current = reg;
        })
        .catch(() => {});
    }
  }, []);

  const dispatchOsNotification = async (title: string, body: string, url: string) => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const options: NotificationOptions & { vibrate?: number[] } = {
      body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: "stylishcase-admin-alert",
      vibrate: [200, 100, 200],
      data: { url },
    };

    try {
      const reg = swRegRef.current || (await navigator.serviceWorker?.ready);
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(title, options);
        return;
      }
    } catch {}

    try {
      const n = new Notification(title, options);
      n.onclick = () => {
        window.focus();
        router.push(url);
      };
    } catch {}
  };

  // Fire a real OS notification whenever unread alerts increase during live polling
  useEffect(() => {
    if (prevUnreadRef.current === null) {
      prevUnreadRef.current = unreadCount;
      return;
    }
    if (unreadCount > prevUnreadRef.current && pushPermission === "granted") {
      const newest = notifications[0];
      const title = newest?.title || "New Store Alert — Stylish Case BD";
      const body =
        newest?.description || `You have ${unreadCount} active alerts waiting in Admin Panel.`;
      const link = newest?.link || "/adminportal/superadmin/orders/";
      dispatchOsNotification(title, body, link);
    }
    prevUnreadRef.current = unreadCount;
  }, [unreadCount, notifications, pushPermission]);

  const handleEnableDeviceAlerts = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const result = await Notification.requestPermission();
      setPushPermission(result);
      if (result === "granted") {
        await dispatchOsNotification(
          "Stylish Case BD Alerts Active",
          "You will now receive live order & store notifications on this device.",
          "/adminportal/superadmin/orders/"
        );
      }
    } catch {}
  };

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

      {/* Touch-friendly Mobile Sheet / Desktop Dropdown (High-Contrast Frosted Glass) */}
      {isOpen && (
        <>
          {/* Mobile Dim Backdrop so Sheet Details Are Unmistakably Crisp */}
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 sm:hidden"
          />

          <div
            className="fixed inset-x-3 top-14 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/95 dark:bg-[#111820]/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.28)] z-50 overflow-hidden text-slate-900 dark:text-slate-100 animate-overlay"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-3.5 py-3 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                <h3 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight uppercase">
                  Live Store Alerts
                </h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/25">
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
                  className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Refresh alerts"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer sm:hidden"
                  aria-label="Close alerts"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Device App Notification Bar (PWA / Chrome OS Alerts) */}
            {pushPermission !== "unsupported" && (
              <div className="px-3.5 py-2 border-b border-slate-200/70 dark:border-slate-800 bg-emerald-50/80 dark:bg-emerald-950/30 flex items-center justify-between gap-2">
                {pushPermission === "granted" ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>Device App Notifications Active</span>
                  </span>
                ) : pushPermission === "denied" ? (
                  <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                    Notifications blocked in browser settings
                  </span>
                ) : (
                  <>
                    <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      Get live phone &amp; app alerts
                    </span>
                    <button
                      type="button"
                      onClick={handleEnableDeviceAlerts}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-[10.5px] font-bold transition-colors cursor-pointer shrink-0"
                    >
                      <BellRing className="h-3 w-3" />
                      <span>Enable Alerts</span>
                    </button>
                  </>
                )}
              </div>
            )}

            {/* List of preview alerts */}
            <div className="max-h-[58vh] sm:max-h-[320px] overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800">
              {notifications.length > 0 ? (
                notifications.slice(0, 6).map((item) => (
                  <Link
                    key={item.id}
                    href={item.link}
                    onClick={() => setIsOpen(false)}
                    className="p-3.5 flex gap-3 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 active:bg-slate-200/70 dark:active:bg-slate-800 transition-colors group block"
                  >
                    <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 h-fit">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </p>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold border shrink-0 uppercase tracking-wider ${getSeverityBadge(item.severity)}`}
                        >
                          {item.severity}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                      <div className="flex items-center gap-1 mt-1.5 text-[10.5px] font-semibold text-[#0E3A2F] dark:text-emerald-400 group-hover:underline">
                        <span>Tap to open</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                  <Bell className="h-8 w-8 mx-auto mb-2 opacity-40 text-[#0E3A2F] dark:text-emerald-400" />
                  <p className="text-xs font-bold text-slate-900 dark:text-white">All Systems Nominal</p>
                  <p className="text-[11px] mt-0.5">No pending orders or inventory warnings.</p>
                </div>
              )}
            </div>

            {/* Footer Action */}
            <div className="p-2 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80">
              <button
                type="button"
                onClick={handleOpenManager}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold text-[#0E3A2F] dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
              >
                <span>Open Notification Manager</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
