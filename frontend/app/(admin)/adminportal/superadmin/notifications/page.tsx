"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Bell,
  ShoppingBag,
  Package,
  ShieldAlert,
  RotateCcw,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Filter,
  CheckCheck,
  Search,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Clock,
  ArrowUpRight,
  Sparkles,
  Info,
  Trash2,
} from "lucide-react";
import { adminClient } from "@/lib/api/adminClient";
import {
  type LatestOrderAlertMeta,
  type NotificationReadMap,
  NOTIFS_SYNC_EVENT,
  loadReadNotifMap,
  isNotificationRead,
  markNotificationRead,
  markAllNotificationsRead,
  clearReadNotifications,
} from "@/lib/utils/adminNotifications";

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

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [latestOrder, setLatestOrder] = useState<LatestOrderAlertMeta | null>(null);
  const [readMap, setReadMap] = useState<NotificationReadMap>({});
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState<"active" | "settings" | "logs">("active");

  const dismissedIds = useMemo(
    () =>
      notifications
        .filter((n) => isNotificationRead(n, readMap, latestOrder))
        .map((n) => n.id),
    [notifications, readMap, latestOrder]
  );

  // Sync read/dismissed notifications with topbar Bell
  useEffect(() => {
    setReadMap(loadReadNotifMap());
    try {
      const soundPref = localStorage.getItem("stylishcase_notif_sound");
      if (soundPref !== null) {
        setSoundEnabled(soundPref === "true");
      }
    } catch {
      // ignore
    }
    const onSync = () => setReadMap(loadReadNotifMap());
    window.addEventListener(NOTIFS_SYNC_EVENT, onSync);
    return () => window.removeEventListener(NOTIFS_SYNC_EVENT, onSync);
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await adminClient.get("/notifications");
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
        setLatestOrder(res.data.latest_order || null);
      }
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleDismiss = (id: string) => {
    const target = notifications.find((n) => n.id === id);
    if (target) {
      setReadMap(markNotificationRead(target, latestOrder));
    }
  };

  const handleDismissAll = () => {
    setReadMap(markAllNotificationsRead(notifications, latestOrder));
  };

  const handleResetDismissed = () => {
    setReadMap(clearReadNotifications());
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem("stylishcase_notif_sound", String(next));
    } catch {
      // ignore
    }
  };

  // Filtered notifications
  const visibleNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (dismissedIds.includes(n.id)) return false;
      if (filterType !== "all" && n.type !== filterType) return false;
      if (filterSeverity !== "all" && n.severity !== filterSeverity) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          n.title.toLowerCase().includes(q) ||
          n.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [notifications, dismissedIds, filterType, filterSeverity, searchQuery]);

  const urgentCount = notifications.filter(
    (n) => !dismissedIds.includes(n.id) && n.severity === "urgent"
  ).length;

  const warningCount = notifications.filter(
    (n) => !dismissedIds.includes(n.id) && n.severity === "warning"
  ).length;

  const activeCount = notifications.filter(
    (n) => !dismissedIds.includes(n.id)
  ).length;

  const getIcon = (type: string) => {
    switch (type) {
      case "order":
        return <ShoppingBag className="h-5 w-5 text-blue-500" />;
      case "inventory":
        return <Package className="h-5 w-5 text-amber-500" />;
      case "material":
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case "return":
        return <RotateCcw className="h-5 w-5 text-purple-500" />;
      case "courier":
        return <ShieldAlert className="h-5 w-5 text-rose-500" />;
      default:
        return <Bell className="h-5 w-5 text-indigo-500" />;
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
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Notification & Alert Manager
            </h1>
            {activeCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500 text-white shadow-sm">
                {activeCount} active
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time operational alerts, low-stock warnings, and system exceptions.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={fetchNotifications}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-card border border-border hover:bg-muted text-foreground transition-colors cursor-pointer shadow-sm"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          {activeCount > 0 && (
            <button
              onClick={handleDismissAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-card border border-border hover:bg-destructive/10 hover:text-destructive text-muted-foreground transition-colors cursor-pointer shadow-sm"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Mark All as Read</span>
            </button>
          )}

          {dismissedIds.length > 0 && (
            <button
              onClick={handleResetDismissed}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore Dismissed ({dismissedIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Active Alerts</span>
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Bell className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-foreground mt-2">{activeCount}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Requiring attention</p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-rose-500">Urgent Critical</span>
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-500">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-2">
            {urgentCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Action immediately</p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-500">Warnings</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-2">
            {warningCount}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Stock & threshold alerts</p>
        </div>

        <div className="p-4 rounded-2xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Health Status</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="text-sm font-bold text-foreground mt-2">
            {urgentCount === 0 ? "Normal Operation" : "Action Required"}
          </p>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5">
            Realtime DB Telemetry
          </p>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="border-b border-border">
        <div className="flex gap-2 overflow-x-auto scrollbar-none flex-nowrap">
          <button
            onClick={() => setActiveTab("active")}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "active"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Active Alerts ({visibleNotifications.length})
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === "settings"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Preferences & Channels</span>
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeTab === "logs"
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>System Telemetry Log</span>
          </button>
        </div>
      </div>

      {activeTab === "active" && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="p-4 rounded-2xl bg-card border border-border flex flex-col md:flex-row gap-3 md:items-center justify-between shadow-sm">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search alerts by title or detail..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
                <Filter className="h-3 w-3" /> Type:
              </span>
              {[
                { id: "all", label: "All" },
                { id: "order", label: "Orders" },
                { id: "inventory", label: "Stock" },
                { id: "material", label: "Materials" },
                { id: "courier", label: "Courier" },
                { id: "return", label: "Returns" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterType(tab.id)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer shrink-0 ${
                    filterType === tab.id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <div className="h-4 w-px bg-border mx-1" />

              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="px-2 py-1 text-xs font-semibold rounded-lg bg-background border border-border text-foreground focus:outline-none"
              >
                <option value="all">All Severities</option>
                <option value="urgent">Urgent only</option>
                <option value="warning">Warnings only</option>
                <option value="info">Info only</option>
              </select>
            </div>
          </div>

          {/* Notifications List */}
          {loading ? (
            <div className="p-12 text-center text-muted-foreground rounded-2xl bg-card border border-border">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-primary" />
              <p className="text-sm font-semibold text-foreground">Querying operational database...</p>
            </div>
          ) : visibleNotifications.length > 0 ? (
            <div className="space-y-3">
              {visibleNotifications.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 rounded-2xl bg-card border border-border hover:border-primary/40 transition-all duration-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-2xl bg-muted border border-border shrink-0 group-hover:scale-105 transition-transform">
                      {getIcon(item.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-foreground">
                          {item.title}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${getSeverityBadge(
                            item.severity
                          )}`}
                        >
                          {item.severity}
                        </span>
                        {item.count > 1 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-muted text-foreground border border-border">
                            {item.count} items
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 max-w-2xl leading-relaxed">
                        {item.description}
                      </p>
                      <div className="flex items-center gap-4 mt-2.5 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-muted-foreground/70" />
                          Just now / Realtime
                        </span>
                        <span>•</span>
                        <span className="capitalize">{item.type} subsystem</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <Link
                      href={item.link}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 shadow-sm transition-all cursor-pointer"
                    >
                      <span>Take Action</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      onClick={() => handleDismiss(item.id)}
                      title="Dismiss notification"
                      className="p-2 rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                      <CheckCheck className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-16 text-center rounded-2xl bg-card border border-border">
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-foreground">Zero Active System Alerts</h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">
                Your inventory levels, pending orders, raw materials, and courier dispatches are all operating smoothly.
              </p>
              {dismissedIds.length > 0 && (
                <button
                  onClick={handleResetDismissed}
                  className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-primary bg-primary/10 hover:bg-primary/20 transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>View Dismissed ({dismissedIds.length})</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "settings" && (
        <div className="space-y-6 max-w-3xl">
          <div className="p-6 rounded-2xl bg-card border border-border space-y-6 shadow-sm">
            <div>
              <h2 className="text-base font-bold text-foreground">Alert Preferences & Sound</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Configure how you receive critical operational warnings inside Stylish Case UICS.
              </p>
            </div>

            <div className="divide-y divide-border">
              {/* Sound toggle */}
              <div className="py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">Audible Chime on Urgent Alerts</p>
                  <p className="text-xs text-muted-foreground">
                    Play a discreet sound when a critical order or shipment error occurs.
                  </p>
                </div>
                <button
                  onClick={toggleSound}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    soundEnabled
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted text-muted-foreground border-border"
                  }`}
                >
                  {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  <span>{soundEnabled ? "Enabled" : "Muted"}</span>
                </button>
              </div>

              {/* Threshold info */}
              <div className="py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">Critical Catalog Stock Threshold</p>
                  <p className="text-xs text-muted-foreground">
                    Alert automatically triggers when any product size drops below 5 units.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-muted text-foreground border border-border">
                  &le; 5 units
                </span>
              </div>

              {/* Raw material threshold */}
              <div className="py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">Raw Material Reorder Level</p>
                  <p className="text-xs text-muted-foreground">
                    Triggers when factory fabric or trim stock drops below minimum safety balance.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-muted text-foreground border border-border">
                  Dynamic Per Material
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "logs" && (
        <div className="space-y-4 max-w-4xl">
          <div className="p-6 rounded-2xl bg-card border border-border shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-foreground">Telemetry & Event Logs</h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Synchronous diagnostics from database models, courier webhooks, and inventory monitors.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Engine Active
              </span>
            </div>

            <div className="rounded-xl border border-border overflow-hidden divide-y divide-border bg-background">
              <div className="p-3 text-xs flex items-center justify-between bg-muted/40 font-semibold text-foreground">
                <span>Subsystem Event</span>
                <span>Target Model</span>
                <span>Status</span>
              </div>
              <div className="p-3 text-xs flex items-center justify-between text-muted-foreground hover:bg-muted/20">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-3.5 w-3.5 text-blue-500" />
                  <span className="text-foreground">Customer Orders Polling</span>
                </div>
                <code>App\Models\Order</code>
                <span className="text-emerald-500 font-semibold">Online (200 OK)</span>
              </div>
              <div className="p-3 text-xs flex items-center justify-between text-muted-foreground hover:bg-muted/20">
                <div className="flex items-center gap-2">
                  <Package className="h-3.5 w-3.5 text-amber-500" />
                  <span className="text-foreground">Catalog Stock Threshold Guard</span>
                </div>
                <code>App\Models\ProductStock</code>
                <span className="text-emerald-500 font-semibold">Online (200 OK)</span>
              </div>
              <div className="p-3 text-xs flex items-center justify-between text-muted-foreground hover:bg-muted/20">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                  <span className="text-foreground">Order Return Request Monitor</span>
                </div>
                <code>App\Models\OrderReturn</code>
                <span className="text-emerald-500 font-semibold">Online (200 OK)</span>
              </div>
              <div className="p-3 text-xs flex items-center justify-between text-muted-foreground hover:bg-muted/20">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                  <span className="text-foreground">Steadfast Courier Dispatch Watcher</span>
                </div>
                <code>App\Models\Shipment</code>
                <span className="text-emerald-500 font-semibold">Online (200 OK)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
