"use client";

import { useState, useEffect, useRef, useMemo } from "react";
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
  CheckCheck,
  Send,
} from "lucide-react";
import {
  type LatestOrderAlertMeta,
  type NotificationReadMap,
  NOTIFS_SYNC_EVENT,
  loadReadNotifMap,
  isNotificationRead,
  markNotificationRead,
  markAllNotificationsRead,
  playAlertChime,
} from "@/lib/utils/adminNotifications";
import { useAdminLang } from "@/lib/context/AdminLanguageContext";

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
  latestOrder?: LatestOrderAlertMeta | null;
  loading?: boolean;
  onRefresh: () => void;
}

const LAST_PUSHED_ORDER_KEY = "stylishcase_last_pushed_order_id";

export default function AdminNotificationBell({
  notifications,
  latestOrder = null,
  loading = false,
  onRefresh,
}: AdminNotificationBellProps) {
  const router = useRouter();
  const { t } = useAdminLang();
  const [isOpen, setIsOpen] = useState(false);
  const [readMap, setReadMap] = useState<NotificationReadMap>({});
  const [pushPermission, setPushPermission] = useState<NotificationPermission | "unsupported">("default");
  const [testSent, setTestSent] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);
  const prevVisibleCountRef = useRef<number | null>(null);
  const lastPushedOrderIdRef = useRef<number | null>(null);

  // Sync read/dismissed state from localStorage & cross-component event
  useEffect(() => {
    setReadMap(loadReadNotifMap());
    try {
      const savedOrderId = Number(localStorage.getItem(LAST_PUSHED_ORDER_KEY) || "0");
      if (savedOrderId > 0) lastPushedOrderIdRef.current = savedOrderId;
    } catch {}

    const onSync = () => setReadMap(loadReadNotifMap());
    window.addEventListener(NOTIFS_SYNC_EVENT, onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener(NOTIFS_SYNC_EVENT, onSync);
      window.removeEventListener("storage", onSync);
    };
  }, []);

  // Register PWA Service Worker & check OS Notification permission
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

  // Filter out notifications already read by the admin (unless new order/count arrived)
  const visibleNotifications = useMemo(
    () => notifications.filter((n) => !isNotificationRead(n, readMap, latestOrder)),
    [notifications, readMap, latestOrder]
  );

  const visibleBadgeCount = useMemo(
    () => visibleNotifications.reduce((sum, item) => sum + (Number(item.count) || 1), 0),
    [visibleNotifications]
  );

  const dispatchOsNotification = async (
    title: string,
    body: string,
    url: string,
    uniqueTag: string
  ) => {
    playAlertChime();

    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const options: NotificationOptions & {
      vibrate?: number[];
      renotify?: boolean;
      requireInteraction?: boolean;
    } = {
      body,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: uniqueTag,
      renotify: true,
      requireInteraction: true,
      vibrate: [200, 100, 200, 100, 250],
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

  // Fire a real Phone/OS notification whenever a brand-new Order ID arrives OR unread count grows
  useEffect(() => {
    // 1. Exact New Order ID detection (fires even if previous order was processed)
    if (latestOrder?.id) {
      if (lastPushedOrderIdRef.current === null) {
        lastPushedOrderIdRef.current = latestOrder.id;
        try {
          localStorage.setItem(LAST_PUSHED_ORDER_KEY, String(latestOrder.id));
        } catch {}
      } else if (latestOrder.id > lastPushedOrderIdRef.current) {
        lastPushedOrderIdRef.current = latestOrder.id;
        try {
          localStorage.setItem(LAST_PUSHED_ORDER_KEY, String(latestOrder.id));
        } catch {}
        dispatchOsNotification(
          `New Order #${latestOrder.order_number} — Stylish Case BD`,
          `${latestOrder.customer_name} · ৳${Math.round(latestOrder.grand_total).toLocaleString()} (COD)`,
          `/adminportal/superadmin/orders/${latestOrder.id}`,
          `stylishcase-order-${latestOrder.id}`
        );
        prevVisibleCountRef.current = visibleBadgeCount;
        return;
      }
    }

    // 2. General unread alert increase (low stock, return request, failed shipment)
    if (prevVisibleCountRef.current === null) {
      prevVisibleCountRef.current = visibleBadgeCount;
      return;
    }
    if (visibleBadgeCount > prevVisibleCountRef.current && visibleNotifications.length > 0) {
      const newest = visibleNotifications[0];
      dispatchOsNotification(
        newest.title || "New Store Alert — Stylish Case BD",
        newest.description || `${visibleBadgeCount} active alert(s) waiting in Admin Panel.`,
        newest.link || "/adminportal/superadmin/orders/",
        `stylishcase-alert-${newest.id}-${Date.now()}`
      );
    }
    prevVisibleCountRef.current = visibleBadgeCount;
  }, [latestOrder?.id, visibleBadgeCount, visibleNotifications]);

  const handleEnableDeviceAlerts = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const result = await Notification.requestPermission();
      setPushPermission(result);
      if (result === "granted") {
        await dispatchOsNotification(
          "Stylish Case BD Alerts Active",
          "You will now receive live order & store notifications on this device.",
          "/adminportal/superadmin/orders/",
          `stylishcase-enabled-${Date.now()}`
        );
      }
    } catch {}
  };

  const handleSendTestAlert = async () => {
    setTestSent(true);
    await dispatchOsNotification(
      "Test Alert — Stylish Case BD",
      "Phone & browser notifications are working properly on this device!",
      "/adminportal/superadmin/orders/",
      `stylishcase-test-${Date.now()}`
    );
    setTimeout(() => setTestSent(false), 2500);
  };

  const handleReadSingle = (item: SystemNotification) => {
    setReadMap(markNotificationRead(item, latestOrder));
  };

  const handleMarkAllRead = () => {
    setReadMap(markAllNotificationsRead(notifications, latestOrder));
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
        title={t("System Alerts & Pending Orders", "নোটিফিকেশন ও পেন্ডিং অর্ডার")}
        aria-label="System Alerts & Notifications"
        aria-expanded={isOpen}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl text-foreground/80 hover:bg-muted hover:text-foreground active:scale-95 transition-all cursor-pointer border border-foreground/10 sm:border-transparent hover:border-border bg-foreground/5 sm:bg-transparent"
      >
        <Bell className="h-4 w-4" />
        {visibleBadgeCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] px-1 items-center justify-center rounded-full bg-rose-500 text-[10px] font-extrabold text-white ring-2 ring-background shadow-sm">
            {visibleBadgeCount > 99 ? "99+" : visibleBadgeCount}
          </span>
        )}
      </button>

      {/* Touch-friendly Mobile Sheet / Desktop Dropdown (High-Contrast Frosted Glass) */}
      {isOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 sm:hidden"
          />

          <div className="fixed inset-x-3 top-14 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/95 dark:bg-[#111820]/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.28)] z-50 overflow-hidden text-slate-900 dark:text-slate-100 animate-overlay">
            {/* Header */}
            <div className="flex items-center justify-between gap-2 px-3.5 py-3 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80">
              <div className="flex items-center gap-2 min-w-0">
                <div className={`h-2 w-2 shrink-0 rounded-full ${visibleBadgeCount > 0 ? "bg-rose-500 animate-pulse" : "bg-emerald-500"}`} />
                <h3 className="text-xs font-bold text-slate-900 dark:text-white tracking-tight uppercase truncate">
                  {t("Live Store Alerts", "লাইভ নোটিফিকেশন")}
                </h3>
                {visibleBadgeCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/25">
                    {visibleBadgeCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {visibleNotifications.length > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                    title={t("Mark all as read", "সব পড়া হয়েছে মার্ক করুন")}
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>{t("Clear all", "সব মুছুন")}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRefresh();
                  }}
                  disabled={loading}
                  className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title={t("Refresh alerts", "রিফ্রেশ করুন")}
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

            {/* Device App Notification Bar (PWA / Chrome OS Alerts + Test Button) */}
            {pushPermission !== "unsupported" && (
              <div className="px-3.5 py-2 border-b border-slate-200/70 dark:border-slate-800 bg-emerald-50/80 dark:bg-emerald-950/30 flex items-center justify-between gap-2">
                {pushPermission === "granted" ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{t("Phone Alerts Active", "ফোন অ্যালার্ট চালু আছে")}</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleSendTestAlert}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold transition-colors cursor-pointer shrink-0"
                    >
                      <Send className="h-2.5 w-2.5" />
                      <span>{testSent ? t("Sent!", "পাঠানো হয়েছে!") : t("Test Alert", "টেস্ট অ্যালার্ট")}</span>
                    </button>
                  </>
                ) : pushPermission === "denied" ? (
                  <span className="text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                    {t(
                      "Blocked in browser — allow notifications in Site Settings",
                      "ব্রাউজারে ব্লক করা — সাইট সেটিংস থেকে Allow করুন"
                    )}
                  </span>
                ) : (
                  <>
                    <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">
                      {t("Get live phone & app alerts", "ফোনে লাইভ অর্ডার অ্যালার্ট চালু করুন")}
                    </span>
                    <button
                      type="button"
                      onClick={handleEnableDeviceAlerts}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-[10.5px] font-bold transition-colors cursor-pointer shrink-0"
                    >
                      <BellRing className="h-3 w-3" />
                      <span>{t("Enable Alerts", "চালু করুন")}</span>
                    </button>
                  </>
                )}
              </div>
            )}

            {/* List of Unread Alerts */}
            <div className="max-h-[58vh] sm:max-h-[320px] overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800">
              {visibleNotifications.length > 0 ? (
                visibleNotifications.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 flex gap-3 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 transition-colors group relative"
                  >
                    <Link
                      href={item.link}
                      onClick={() => {
                        handleReadSingle(item);
                        setIsOpen(false);
                      }}
                      className="flex gap-3 flex-1 min-w-0"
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
                          <span>{t("Tap to open & clear", "ক্লিক করে দেখুন ও রিমুভ করুন")}</span>
                          <ExternalLink className="h-2.5 w-2.5" />
                        </div>
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReadSingle(item);
                      }}
                      title={t("Dismiss notification", "রিমুভ করুন")}
                      aria-label="Dismiss notification"
                      className="p-1.5 h-fit rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 opacity-60 text-emerald-500" />
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {t("All Caught Up!", "সব নোটিফিকেশন পড়া হয়েছে!")}
                  </p>
                  <p className="text-[11px] mt-0.5">
                    {t(
                      "New orders or stock alerts will appear here automatically.",
                      "নতুন অর্ডার বা স্টক অ্যালার্ট এলে এখানে অটোমেটিক দেখাবে।"
                    )}
                  </p>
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
                <span>{t("Open Notification Manager", "নোটিফিকেশন ম্যানেজার খুলুন")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
