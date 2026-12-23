"use client";

import { useOrders, useUpdateOrderStatus, useUpdateAdminNotes, useDeleteOrder } from "@/lib/hooks/useOrders";
import { apiClient } from "@/lib/api/client";
import { formatCurrency, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import { formatVariantLabel, getVariantImage } from "@/lib/utils/variantUtils";
import { resolveSteadfastParcelStatus, formatSyncTimeAgo } from "@/lib/utils/steadfastStatus";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { EditOrderModal } from "./edit-order-modal";
import { BdCourierModal } from "./bd-courier-modal";
import { AdminImageLightbox, type LightboxImageInfo } from "@/components/admin/AdminImageLightbox";
import { SteadfastLabel } from "./SteadfastLabel";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ShoppingBag,
  ShoppingCart,
  Loader2,
  Trash2,
  StickyNote,
  DollarSign,
  Clock,
  CheckCircle2,
  PauseCircle,
  AlertCircle,
  Truck,
  Filter,
  X,
  RefreshCcw,
  FileSpreadsheet,
  Globe,
  Store,
  RefreshCw,
  Edit3,
  RotateCcw,
  ShieldCheck,
  Volume2,
  VolumeX,
  Bell,
} from "lucide-react";
import type { Order } from "@/lib/api/orders";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";

const STATUS_CONFIG: Record<string, { label: string; style: string }> = {
  pending:    { label: "Pending",     style: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  processing: { label: "Processing",  style: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  confirmed:  { label: "Processing",  style: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  packed:     { label: "Processing",  style: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" },
  on_hold:    { label: "On Hold",     style: "bg-orange-500/15 text-orange-400 border-orange-500/30 font-semibold" },
  shipped:    { label: "Shipped",     style: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" },
  delivered:  { label: "Delivered",   style: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  completed:  { label: "Delivered",   style: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  cancelled:  { label: "Cancelled",   style: "bg-red-500/10 text-red-400 border-red-500/20" },
  returned:   { label: "Cancelled",   style: "bg-red-500/10 text-red-400 border-red-500/20" },
  refunded:   { label: "Cancelled",   style: "bg-red-500/10 text-red-400 border-red-500/20" },
};

const PRIMARY_VIEWS = [
  { key: "active",    label: "Active Orders",             badgeKey: "active" },
  { key: "delivered", label: "Successful Orders ✅",      badgeKey: "delivered" },
  { key: "cancelled", label: "Cancelled / Returned ❌",   badgeKey: "cancelled" },
  { key: "",          label: "All Orders",                badgeKey: "all" },
];

const ACTIVE_SUB_TABS = [
  { key: "active",     label: "All Active",     badgeKey: "active" },
  { key: "pending",    label: "Pending ⏳",     badgeKey: "pending" },
  { key: "processing", label: "Processing ⚙️",  badgeKey: "processing" },
  { key: "on_hold",    label: "On Hold ⏸️",     badgeKey: "on_hold" },
  { key: "shipped",    label: "Shipped 🚚",     badgeKey: "shipped" },
];

export default function AdminOrdersPage() {
  const { toast, confirm: confirmAction } = useAdminFeedback();
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [channelFilter] = useState<string>("online");
  const [search, setSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);

  // Table Scroll Slider Control Reference
  const tableScrollRef = useRef<HTMLDivElement>(null);

  const handleScrollTable = (direction: "left" | "right") => {
    if (tableScrollRef.current) {
      const scrollAmount = direction === "left" ? -350 : 350;
      tableScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  // Selection & Bulk Action State
  const [selectedOrderIds, setSelectedOrderIds] = useState<number[]>([]);
  const [isBulkLoading, setIsBulkLoading] = useState(false);
  const [bulkTargetStatus, setBulkTargetStatus] = useState<string>("");

  const handleBulkBookSteadfast = async () => {
    if (selectedOrderIds.length === 0) return;
    setIsBulkLoading(true);
    try {
      const { apiClient } = await import("@/lib/api/client");
      const res = await apiClient.post("/shipments/bulk-book-steadfast", { order_ids: selectedOrderIds });
      toast.success(res.data.message || "Bulk booking completed!");
      setSelectedOrderIds([]);
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to bulk book with Steadfast.");
    } finally {
      setIsBulkLoading(false);
    }
  };

  const handleBulkRefreshStatus = async () => {
    if (selectedOrderIds.length === 0) return;
    setIsBulkLoading(true);
    try {
      const { apiClient } = await import("@/lib/api/client");
      const res = await apiClient.post("/shipments/bulk-refresh-status", { order_ids: selectedOrderIds });
      toast.success(res.data.message || "Status refresh completed!");
      setSelectedOrderIds([]);
      refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to refresh shipment statuses.");
    } finally {
      setIsBulkLoading(false);
    }
  };

  const handleBulkStatusUpdate = async () => {
    if (selectedOrderIds.length === 0 || !bulkTargetStatus) return;
    const ok = await confirmAction({
      title: "Bulk Update Order Status",
      message: `Update ${selectedOrderIds.length} selected order(s) to "${bulkTargetStatus}"?`,
      confirmText: "Update All",
      destructive: bulkTargetStatus === "cancelled",
    });
    if (!ok) return;

    setIsBulkLoading(true);
    try {
      const results = await Promise.allSettled(
        selectedOrderIds.map((id) =>
          updateStatus.mutateAsync({
            id,
            payload: { status: bulkTargetStatus, note: `Bulk status update to ${bulkTargetStatus}` },
          })
        )
      );
      const succeeded = results.filter((r) => r.status === "fulfilled").length;
      const failed = results.length - succeeded;
      if (succeeded > 0) {
        toast.success(`Updated ${succeeded} order(s) to ${bulkTargetStatus}${failed > 0 ? ` (${failed} failed)` : ""}.`);
      } else {
        toast.error("Failed to update selected orders.");
      }
      setSelectedOrderIds([]);
      setBulkTargetStatus("");
      refetch();
    } finally {
      setIsBulkLoading(false);
    }
  };

  const handleExportOrdersCsv = () => {
    if (orders.length === 0) {
      toast.error("No orders available to export.");
      return;
    }
    const esc = (v: any) => {
      let s = String(v ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const formatAddr = (addr: any) => {
      if (!addr) return "";
      if (typeof addr === "string") return addr;
      const line = String(addr.line || addr.address || addr.address_line1 || "").trim();
      const city = String(addr.city || addr.district || "").trim();
      const isZone = ["inside dhaka", "outside dhaka", "inside_dhaka", "outside_dhaka"].includes(city.toLowerCase());
      return [line, !isZone ? city : ""].filter(Boolean).join(", ");
    };
    const headers = ["Order Number", "Date", "Customer Name", "Phone", "Address", "Status", "Payment Status", "Grand Total", "Courier Consignment"];
    const rows = orders.map((o: Order) => [
      esc(o.order_number || `#${o.id}`),
      esc(o.created_at ? new Date(o.created_at).toLocaleString() : ""),
      esc(o.guest_name || o.customer?.name || "Guest"),
      esc(o.guest_phone || o.customer?.phone || ""),
      esc(formatAddr(o.shipping_address)),
      esc(o.status),
      esc(o.payment_status),
      esc(o.grand_total),
      esc(o.shipment?.consignment_id || o.shipment?.tracking_number || ""),
    ].join(","));
    const csv = [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stylishcase-orders-${statusFilter || "all"}-page${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${orders.length} order(s) to CSV.`);
  };
  
  const [selectedNoteOrder, setSelectedNoteOrder] = useState<Order | null>(null);
  const [adminNoteInput, setAdminNoteInput] = useState("");
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [bookingOrderId, setBookingOrderId] = useState<number | null>(null);
  const [refreshingShipmentId, setRefreshingShipmentId] = useState<number | null>(null);
  const [isSyncingSteadfast, setIsSyncingSteadfast] = useState<boolean>(false);

  const handleManualSyncSteadfast = async () => {
    setIsSyncingSteadfast(true);
    try {
      const res = await apiClient.post("/shipments/sync-active?force=1");
      toast.success(res.data?.message || "Steadfast parcel statuses updated!");
      await refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to sync Steadfast statuses.");
    } finally {
      setIsSyncingSteadfast(false);
    }
  };

  const handleRefreshSingleShipment = async (shipmentId: number) => {
    setRefreshingShipmentId(shipmentId);
    try {
      await apiClient.post(`/shipments/${shipmentId}/refresh`);
      toast.success("Steadfast parcel status updated!");
      await refetch();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to refresh parcel status.");
    } finally {
      setRefreshingShipmentId(null);
    }
  };

  // BD Courier History Modal State
  const [courierCheckPhone, setCourierCheckPhone] = useState<string | null>(null);
  // 3x3 Printable Shipping Label State
  const [printableLabelOrder, setPrintableLabelOrder] = useState<Order | null>(null);
  const [printableBulkOrders, setPrintableBulkOrders] = useState<Order[]>([]);
  const [lightboxImage, setLightboxImage] = useState<LightboxImageInfo | null>(null);
  const highWaterOrderIdRef = useRef<number>(0);
  const [courierCheckOrderNum, setCourierCheckOrderNum] = useState<string | undefined>(undefined);
  const [isCourierModalOpen, setIsCourierModalOpen] = useState(false);

  const handleOpenCourierCheck = (phone: string | null, orderNum?: string) => {
    setCourierCheckPhone(phone);
    setCourierCheckOrderNum(orderNum);
    setIsCourierModalOpen(true);
  };

  const handleBookSingleSteadfast = async (orderId: number) => {
    setBookingOrderId(orderId);
    try {
      const { adminClient } = await import("@/lib/api/adminClient");
      await adminClient.post(`/orders/${orderId}/shipment`, { courier: 'steadfast' });
      toast.success("Order sent to Steadfast Courier! Consignment created and status updated to Shipped.");
      refetch();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to create Steadfast shipment.";
      toast.error("Steadfast Booking Error: " + msg);
    } finally {
      setBookingOrderId(null);
    }
  };

  const updateStatus = useUpdateOrderStatus();
  const updateAdminNotes = useUpdateAdminNotes();
  const deleteOrder = useDeleteOrder();

  // ⚡ 10-Second Live Polling & New Order Detection State
  const [knownOrderIds, setKnownOrderIds] = useState<Set<number>>(new Set());
  const [newOrderToast, setNewOrderToast] = useState<{ id: string; total: string; name: string } | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const statusParam = params.get('status') || params.get('courier_status');
    if (statusParam) {
      setStatusFilter(statusParam);
    }
  }, []);

  // ⚡ Live Background Polling Every 10 Seconds!
  const { data, isLoading, isFetching, refetch } = useOrders(
    { 
      status: statusFilter || undefined,
      channel: channelFilter || undefined,
      search: search || undefined,
      page,
    },
    { refetchInterval: 10000 }
  );

  // Automatic throttled Steadfast parcel status sync (on load + every 3 min while tab visible)
  useEffect(() => {
    let active = true;
    const syncActiveParcels = async () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      try {
        const res = await apiClient.post("/shipments/sync-active");
        if (active && Number(res.data?.data?.updated_count || 0) > 0) {
          refetch();
        }
      } catch {
        // Silent background sync
      }
    };
    syncActiveParcels();
    const timer = setInterval(syncActiveParcels, 180000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [refetch]);

  const orders = data?.data || [];
  const meta = data?.meta as any;
  const summary = meta?.summary || {};

  // Web Audio API Synthesizer Dual-Tone Chime
  const playNewOrderChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(520, ctx.currentTime);
      gain1.gain.setValueAtTime(0.3, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 0.3);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(650, ctx.currentTime + 0.1);
      gain2.gain.setValueAtTime(0.4, ctx.currentTime + 0.1);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(ctx.currentTime + 0.1);
      osc2.stop(ctx.currentTime + 0.5);
    } catch (e) {
      // Browser blocked autoplay before user click
    }
  };

  useEffect(() => {
    if (orders.length === 0) return;
    const isTopFeed = page === 1 && !search.trim() && (statusFilter === "active" || statusFilter === "pending" || statusFilter === "all");
    if (!isTopFeed) return;

    const maxId = Math.max(...orders.map((o: Order) => Number(o.id) || 0));
    if (highWaterOrderIdRef.current > 0 && maxId > highWaterOrderIdRef.current) {
      const newest = orders.find((o: Order) => Number(o.id) === maxId) || orders[0];
      if (!isMuted) {
        playNewOrderChime();
      }
      setNewOrderToast({
        id: newest.order_number || `#${newest.id}`,
        total: formatCurrency(newest.grand_total),
        name: newest.customer?.name || newest.guest_name || "Online Customer",
      });
      setTimeout(() => setNewOrderToast(null), 8000);
    }
    if (maxId > highWaterOrderIdRef.current) {
      highWaterOrderIdRef.current = maxId;
    }
  }, [orders, page, statusFilter, search, isMuted]);

  const handleOpenNoteModal = (order: Order) => {
    setSelectedNoteOrder(order);
    setAdminNoteInput(order.admin_notes || "");
  };

  const handleSaveNote = async () => {
    if (!selectedNoteOrder) return;
    try {
      await updateAdminNotes.mutateAsync({
        id: selectedNoteOrder.id,
        admin_notes: adminNoteInput,
      });
      toast.success("Admin note saved successfully!");
      setSelectedNoteOrder(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || "Failed to save admin note");
    }
  };

  const handleQuickStatusChange = async (orderId: number, newStatus: string) => {
    try {
      await updateStatus.mutateAsync({
        id: orderId,
        payload: { status: newStatus, note: `Status updated via Admin Table to ${newStatus}` },
      });
      toast.success(`Order status updated to ${newStatus}`);
    } catch (e: any) {
      toast.error(e.response?.data?.message || e.message || "Failed to update status");
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <ShoppingBag className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Order Management System
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">
              International Standard Order Processing & Fulfillment Hub
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          {/* Live Polling Indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Live 10s Auto-Sync
          </div>

          {/* Audio Chime Mute/Unmute Toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="admin-btn-secondary p-2.5"
            title={isMuted ? "Unmute Order Chime" : "Mute Order Chime"}
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-emerald-400 animate-pulse" />}
          </button>

          {/* Manual Refresh Button */}
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="admin-btn-secondary flex items-center gap-2"
            title="Force Refresh Orders"
          >
            <RefreshCw className={`h-4 w-4 text-indigo-400 ${isFetching ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline font-bold">Refresh</span>
          </button>

          {/* Export CSV Button */}
          <button
            onClick={handleExportOrdersCsv}
            className="admin-btn-secondary flex items-center gap-2"
            title="Export Current Orders as CSV"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
            <span className="hidden sm:inline font-bold">Export CSV</span>
          </button>

          <Link
            href="/adminportal/superadmin/orders/returns"
            className="admin-btn-secondary"
          >
            <RotateCcw className="h-4 w-4 text-purple-400" /> Returns & Refunds
          </Link>
        </div>
      </div>

      {/* 🔔 New Order Arrival Toast Alert */}
      {newOrderToast && (
        <div className="fixed top-16 sm:top-6 inset-x-3 sm:inset-x-auto sm:right-6 z-50 flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-slate-900/95 px-4 sm:px-5 py-3.5 sm:py-4 text-white shadow-2xl backdrop-blur-xl animate-in slide-in-from-top duration-300 max-w-md sm:w-auto">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Bell className="h-5 w-5 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase text-emerald-400">🔔 New Order Received!</span>
              <span className="font-mono text-xs font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">{newOrderToast.id}</span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              <strong className="text-white">{newOrderToast.name}</strong> • Amount: <span className="font-mono text-emerald-300 font-bold">{newOrderToast.total}</span>
            </p>
          </div>
          <button onClick={() => setNewOrderToast(null)} className="ml-2 text-slate-400 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      
      {/* Executive KPI Stats Strip (Responsive Grid) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-wider truncate">Total Sales Revenue</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono tracking-tight truncate">
              {formatCurrency(summary.total_revenue || 0)}
            </div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Live paid sales volume</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-wider truncate">Total Orders</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-foreground font-mono tracking-tight truncate">
              {summary.all ?? orders.length}
            </div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">All pipeline orders</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider truncate">On Hold Orders</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <PauseCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight truncate">
              {summary.on_hold ?? 0}
            </div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">Awaiting customer verification</span>
          </div>
        </div>

        <div className="bg-card border border-border/80 p-3.5 sm:p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider truncate">In Processing</span>
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0 shadow-inner group-hover:scale-110 transition-transform">
              <RefreshCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg sm:text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono tracking-tight truncate">
              {summary.processing ?? 0}
            </div>
            <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium block mt-1 truncate">In packing & dispatch stage</span>
          </div>
        </div>
      </div>

      {/* Primary Order Bucket Switcher: Active Working Queue vs Successful Delivered Archive */}
      <div className="space-y-2.5">
        <div className="bg-card border border-border/80 p-2 rounded-2xl flex items-center gap-2 overflow-x-auto scrollbar-none shadow-sm">
          {PRIMARY_VIEWS.map((tab) => {
            const isActiveBucket =
              tab.key === "active"
                ? ["active", "pending", "processing", "on_hold", "shipped"].includes(statusFilter)
                : statusFilter === tab.key;
            return (
              <button
                key={tab.key || "all"}
                onClick={() => { setStatusFilter(tab.key); setPage(1); }}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                  isActiveBucket
                    ? tab.key === "delivered"
                      ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 border border-emerald-400/30"
                      : "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30"
                    : "bg-accent/40 text-muted-foreground hover:bg-accent hover:text-foreground border border-border/50"
                }`}
              >
                {tab.label}
                {summary[tab.badgeKey] !== undefined && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    isActiveBucket ? "bg-white/20 text-white" : "bg-accent text-muted-foreground"
                  }`}>
                    {summary[tab.badgeKey]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Sub-Status Pills inside Active Orders */}
        {["active", "pending", "processing", "on_hold", "shipped"].includes(statusFilter) && (
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none px-1">
            {ACTIVE_SUB_TABS.map((sub) => {
              const isSelected = statusFilter === sub.key;
              return (
                <button
                  key={sub.key}
                  onClick={() => { setStatusFilter(sub.key); setPage(1); }}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? "bg-primary text-primary-foreground font-bold shadow-sm"
                      : "bg-card text-muted-foreground hover:text-foreground border border-border/70"
                  }`}
                >
                  {sub.label}
                  {summary[sub.badgeKey] !== undefined && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSelected ? "bg-white/20 text-white" : "bg-accent text-muted-foreground"
                    }`}>
                      {summary[sub.badgeKey]}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Dedicated Successful Orders Phone Filter Summary Banner */}
        {statusFilter === "delivered" && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Successful Orders Archive — Type a customer phone number below (e.g. 017XXXXXXXX) to filter all delivered orders for that number.
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0 font-mono font-bold text-emerald-200">
              <span>{meta?.total ?? orders.length} Delivered</span>
              <span>·</span>
              <span>{formatCurrency(summary.total_revenue || 0)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Filters & Search */}
      <div className="admin-glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder={statusFilter === "delivered" ? "Filter successful orders by phone (01XXXXXXXXX) or order #..." : "Search order #, customer, phone..."} 
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="admin-input w-full pl-10 pr-9" 
          />
          {search && (
            <button onClick={() => { setSearch(''); setPage(1); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
          <button
            type="button"
            onClick={handleManualSyncSteadfast}
            disabled={isSyncingSteadfast}
            className="admin-btn-secondary py-2 inline-flex items-center gap-1.5 text-cyan-500 border-cyan-500/30 disabled:opacity-60"
            title="Fetch latest live parcel statuses from Steadfast API"
          >
            {isSyncingSteadfast ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCcw className="h-3.5 w-3.5" />}
            <span>{isSyncingSteadfast ? "Syncing..." : "Sync Steadfast"}</span>
          </button>
          {/* Reset Filters */}
          {(statusFilter !== 'active' || search) && (
            <button
              onClick={() => { setStatusFilter('active'); setSearch(''); setPage(1); }}
              className="admin-btn-secondary py-2"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedOrderIds.length > 0 && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-primary/10 border border-primary/30 p-3.5 rounded-2xl animate-fade-in shadow-lg">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-foreground bg-primary/20 px-3 py-1 rounded-full border border-primary/30">
              {selectedOrderIds.length} Order(s) Selected
            </span>
            <span className="text-xs text-muted-foreground hidden sm:inline">Choose a Steadfast bulk action:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              <select
                value={bulkTargetStatus}
                onChange={(e) => setBulkTargetStatus(e.target.value)}
                disabled={isBulkLoading}
                className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground outline-none focus:border-primary"
              >
                <option value="">Bulk Set Status...</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="on_hold">On Hold</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <button
                type="button"
                disabled={isBulkLoading || !bulkTargetStatus}
                onClick={handleBulkStatusUpdate}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-500 transition-all disabled:opacity-40"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = orders.filter((o: Order) => selectedOrderIds.includes(o.id));
                  if (chosen.length === 0) return;
                  setPrintableBulkOrders(chosen);
                }}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-extrabold hover:bg-indigo-500 transition-all cursor-pointer"
                title="Print 3x3 Shipping Labels for all selected orders at once"
              >
                🖨️ Bulk Print Labels ({selectedOrderIds.length})
              </button>
            </div>
            <button
              disabled={isBulkLoading}
              onClick={handleBulkBookSteadfast}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {isBulkLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Truck className="h-3.5 w-3.5" />}
              Book with Steadfast
            </button>
            <button
              disabled={isBulkLoading}
              onClick={handleBulkRefreshStatus}
              className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-extrabold hover:bg-cyan-500 transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
            >
              {isBulkLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Refresh Status
            </button>
            <button
              onClick={() => setSelectedOrderIds([])}
              className="px-3 py-2 rounded-xl bg-accent text-xs font-medium hover:bg-accent/80 text-muted-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Orders List — Native Mobile Cards (< md) + Desktop Data Grid (md+) */}
      <div className="admin-glass-card overflow-hidden">
        {/* Mobile Select-All Bar */}
        <div className="md:hidden flex items-center justify-between border-b border-border/60 bg-accent/20 px-4 py-3 text-xs font-bold text-foreground">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={orders.length > 0 && selectedOrderIds.length === orders.length}
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedOrderIds(orders.map((o: Order) => o.id));
                } else {
                  setSelectedOrderIds([]);
                }
              }}
              className="rounded border-border text-primary h-4 w-4 cursor-pointer"
            />
            <span>Select All ({orders.length})</span>
          </label>
          <span className="text-[11px] font-medium text-muted-foreground">Tap order to manage</span>
        </div>

        {/* Mobile Order Cards */}
        <div className="md:hidden divide-y divide-border/50">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="p-4 space-y-2.5">
                <div className="h-5 w-1/2 rounded bg-muted/40 animate-pulse" />
                <div className="h-4 w-3/4 rounded bg-muted/30 animate-pulse" />
                <div className="h-9 w-full rounded-xl bg-muted/30 animate-pulse" />
              </div>
            ))
          ) : orders.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <ShoppingBag className="h-10 w-10 text-primary/30 mx-auto mb-2.5" />
              <p className="text-foreground font-semibold text-sm">No orders matching criteria.</p>
              <p className="text-xs text-muted-foreground mt-1">Try clearing filters or search keywords.</p>
            </div>
          ) : (
            orders.map((order: Order) => {
              const statusConf = STATUS_CONFIG[order.status] || { label: order.status, style: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" };
              const customerName = order.guest_name || order.customer?.name || "Guest";
              const customerPhone = order.guest_phone || order.customer?.phone || "";

              return (
                <div key={order.id} className="p-3 space-y-2">
                  {/* Top Row: Checkbox + Order # + Total */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <input
                        type="checkbox"
                        checked={selectedOrderIds.includes(order.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedOrderIds([...selectedOrderIds, order.id]);
                          } else {
                            setSelectedOrderIds(selectedOrderIds.filter((id) => id !== order.id));
                          }
                        }}
                        className="mt-0.5 rounded border-border text-primary h-4 w-4 cursor-pointer shrink-0"
                      />
                      <div className="min-w-0">
                        <Link
                          href={`/adminportal/superadmin/orders/${order.id}`}
                          className="font-extrabold text-[13px] text-foreground hover:text-primary block truncate"
                        >
                          {order.order_number}
                        </Link>
                        <p className="text-[10.5px] text-muted-foreground">
                          {new Date(order.created_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-black text-[13px] text-foreground">{formatCurrency(order.grand_total)}</p>
                      <span
                        className={`inline-block mt-0.5 px-1.5 py-0.5 rounded-full text-[9.5px] font-bold uppercase border ${
                          order.payment_status === "paid"
                            ? "bg-emerald-500/15 text-emerald-500 border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-500 border-amber-500/30"
                        }`}
                      >
                        {order.payment_status || "unpaid"}
                      </span>
                    </div>
                  </div>

                  {/* Customer Info Row */}
                  <div className="flex items-center justify-between gap-2 text-xs bg-accent/25 rounded-lg px-2.5 py-1.5 border border-border/50">
                    <div className="min-w-0">
                      <p className="font-bold text-[12px] text-foreground truncate">{customerName}</p>
                      {customerPhone && (
                        <a href={`tel:${customerPhone}`} className="font-mono text-[10.5px] text-primary hover:underline">
                          {customerPhone}
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-bold border ${statusConf.style}`}>
                        {statusConf.label}
                      </span>
                      {customerPhone && (
                        <button
                          type="button"
                          onClick={() => handleOpenCourierCheck(customerPhone, order.order_number)}
                          className="px-2 py-1 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 text-[10.5px] font-bold cursor-pointer"
                        >
                          Risk
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Mobile Ordered Items — Large Crisp 72x72 Product Photos (Tap to Zoom) */}
                  {order.items && order.items.length > 0 && (
                    <div className="space-y-2 bg-muted/25 rounded-xl p-2.5 border border-border/60">
                      {order.items.map((it: any, iIdx: number) => {
                        const imgSrc = getVariantImage(it?.variant, it?.variant?.product);
                        const vLabel = formatVariantLabel(it?.variant, "");
                        return (
                          <div key={it.id || iIdx} className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxImage({
                                  src: imgSrc,
                                  title: it?.name_snapshot || it?.variant?.product?.name || "Ordered Product",
                                  variantLabel: vLabel,
                                  quantity: it?.quantity || 1,
                                  sku: it?.sku_snapshot,
                                })
                              }
                              className="relative h-[72px] w-[72px] shrink-0 rounded-xl overflow-hidden border border-border bg-white shadow-sm cursor-zoom-in active:scale-95 transition-transform"
                              title="Tap to preview full HD image"
                            >
                              <img
                                src={imgSrc}
                                alt={it?.name_snapshot || "Ordered item"}
                                loading="lazy"
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  const t = e.currentTarget as HTMLImageElement;
                                  t.onerror = null;
                                  t.src = PLACEHOLDER_PRODUCT_SVG;
                                }}
                              />
                              <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-extrabold leading-none">
                                ×{it?.quantity || 1}
                              </span>
                            </button>
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="text-xs font-bold text-foreground line-clamp-2 leading-snug">
                                {it?.name_snapshot || it?.variant?.product?.name}
                              </p>
                              {vLabel && (
                                <p className="text-[11px] text-primary font-semibold truncate">
                                  {vLabel}
                                </p>
                              )}
                              <p className="text-[10px] text-muted-foreground font-mono">
                                {formatCurrency(it?.unit_price || 0)} · Tap photo to zoom
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Quick Status Selector — Uniform 40px Height */}
                  <div className="flex items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) => handleQuickStatusChange(order.id, e.target.value)}
                      className="flex-1 h-10 rounded-xl border border-border bg-background px-2.5 text-xs font-bold text-foreground outline-none focus:border-primary"
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="on_hold">On Hold</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    {order.shipment ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleRefreshSingleShipment((order.shipment as any).id)}
                          disabled={refreshingShipmentId === (order.shipment as any).id}
                          className={`h-10 px-2.5 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${resolveSteadfastParcelStatus(order.shipment).badgeClass}`}
                          title={`Steadfast Live Status (${formatSyncTimeAgo((order.shipment as any).last_synced_at) || "tap to refresh"})`}
                        >
                          {refreshingShipmentId === (order.shipment as any).id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <span className={`w-1.5 h-1.5 rounded-full ${resolveSteadfastParcelStatus(order.shipment).dotClass}`} />
                          )}
                          <span>{resolveSteadfastParcelStatus(order.shipment).label}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPrintableLabelOrder(order)}
                          className="h-10 px-3 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-extrabold whitespace-nowrap cursor-pointer"
                        >
                          Label
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleBookSingleSteadfast(order.id)}
                        disabled={bookingOrderId === order.id}
                        className="h-10 px-3.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50 cursor-pointer"
                      >
                        {bookingOrderId === order.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Truck className="w-3.5 h-3.5" />}
                        Book
                      </button>
                    )}
                  </div>

                  {/* Action Buttons Row — Uniform 40px Touch Targets */}
                  <div className="grid grid-cols-3 gap-2">
                    <Link
                      href={`/adminportal/superadmin/orders/${order.id}`}
                      className="h-10 flex items-center justify-center rounded-xl bg-primary/15 text-primary border border-primary/25 text-xs font-bold"
                    >
                      Manage
                    </Link>
                    <button
                      type="button"
                      onClick={() => setEditingOrder(order)}
                      className="h-10 flex items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 text-xs font-bold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenNoteModal(order)}
                      className="h-10 flex items-center justify-center rounded-xl bg-accent/40 text-foreground border border-border text-xs font-bold truncate px-2 cursor-pointer"
                    >
                      {order.admin_notes ? "Note" : "+ Note"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table Header & Laptop Slider Controls Bar */}
        <div className="hidden md:flex items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-5 py-3 text-xs font-bold text-slate-300">
          <span className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-indigo-400" />
            Order List Data Grid
            <span className="text-[10px] font-normal text-slate-400 font-mono">({orders.length} orders)</span>
          </span>

          {/* Laptop Screen Slider Controls */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium text-slate-400 hidden sm:inline">Laptop Slider:</span>
            <button
              onClick={() => handleScrollTable("left")}
              className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-slate-300 border border-white/10 text-xs font-bold flex items-center gap-1 transition-all"
              title="Slide Table Left"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Left
            </button>
            <button
              onClick={() => handleScrollTable("right")}
              className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/10 text-slate-300 border border-white/10 text-xs font-bold flex items-center gap-1 transition-all"
              title="Slide Table Right"
            >
              Right <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div ref={tableScrollRef} className="hidden md:block overflow-x-auto scroll-smooth">
          <table className="w-full min-w-[1350px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-4 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={orders.length > 0 && selectedOrderIds.length === orders.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedOrderIds(orders.map((o: Order) => o.id));
                      } else {
                        setSelectedOrderIds([]);
                      }
                    }}
                    className="rounded border-white/20 text-indigo-500 focus:ring-indigo-500 h-4 w-4 bg-white/[0.04] cursor-pointer"
                  />
                </th>
                <th className="px-5 py-3.5">Order Details</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Items</th>
                <th className="px-5 py-3.5">Total & Payment</th>
                <th className="px-5 py-3.5">Status & Action</th>
                <th className="px-5 py-3.5">Admin Note</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {isLoading ? (
                [...Array(6)].map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-5 py-4"><div className="h-10 rounded-xl bg-muted/30 animate-pulse" /></td></tr>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-20 text-center">
                    <ShoppingBag className="h-12 w-12 text-primary/30 mx-auto mb-3" />
                    <p className="text-foreground font-semibold">No orders matching criteria.</p>
                    <p className="text-xs text-muted-foreground mt-1">Try clearing filters or search keywords.</p>
                  </td>
                </tr>
              ) : (
                orders.map((order: Order) => {
                  const statusConf = STATUS_CONFIG[order.status] || { label: order.status, style: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" };
                  
                  return (
                    <tr key={order.id} className="hover:bg-accent/20 transition-colors group">
                      {/* Checkbox Selection */}
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          checked={selectedOrderIds.includes(order.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedOrderIds([...selectedOrderIds, order.id]);
                            } else {
                              setSelectedOrderIds(selectedOrderIds.filter(id => id !== order.id));
                            }
                          }}
                          className="rounded border-border text-primary focus:ring-primary h-4 w-4 bg-background cursor-pointer"
                        />
                      </td>

                      {/* Order Number & Date */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/adminportal/superadmin/orders/${order.id}`} className="font-bold text-foreground text-base hover:text-primary hover:underline">
                            {order.order_number}
                          </Link>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                            order.channel === 'pos' 
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' 
                              : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          }`}>
                            {order.channel === 'pos' ? <span className="flex items-center gap-1"><Store className="h-2.5 w-2.5" /> POS</span> : <span className="flex items-center gap-1"><Globe className="h-2.5 w-2.5" /> Web</span>}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(order.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </p>
                      </td>

                      {/* Customer Info */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-foreground">{order.customer?.name || order.guest_name || "Guest Customer"}</p>
                          {(order.customer_order_count === undefined || order.customer_order_count <= 1) ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              New
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                              {order.customer_order_count} Orders
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">{order.customer?.phone || order.guest_phone || order.customer?.email || order.guest_email || "No contact"}</p>
                        <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                          <button
                            onClick={() => handleOpenCourierCheck(order.customer?.phone || order.guest_phone || (order.shipping_address as any)?.phone || null, order.order_number)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-300 bg-cyan-500/15 hover:bg-cyan-500/25 px-2 py-0.5 rounded-lg border border-cyan-500/30 transition-all shadow-sm"
                            title="Check Multi-Courier Delivery History & AI Risk across Pathao, Steadfast, RedX"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> Check Courier History
                          </button>
                        </div>
                        {order.notes && (
                          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-amber-300 bg-amber-500/15 px-2.5 py-1 rounded-lg border border-amber-500/30 max-w-[220px]" title={order.notes}>
                            <span className="shrink-0">📝</span>
                            <span className="truncate">{order.notes}</span>
                          </div>
                        )}
                      </td>

                      {/* Items — Larger Crisp 64x64 Product Image(s) */}
                      <td className="px-4 py-3.5">
                        {order.items && order.items.length > 0 ? (
                          <div className="flex items-center gap-3 max-w-[290px]">
                            <div className="flex items-center gap-1.5 shrink-0">
                              {order.items.slice(0, 2).map((it: any, iIdx: number) => {
                                const imgSrc = getVariantImage(it?.variant, it?.variant?.product);
                                return (
                                  <button
                                    key={it.id || iIdx}
                                    type="button"
                                    onClick={() =>
                                      setLightboxImage({
                                        src: imgSrc,
                                        title: it?.name_snapshot || it?.variant?.product?.name || "Ordered Product",
                                        variantLabel: formatVariantLabel(it?.variant, ""),
                                        quantity: it?.quantity || 1,
                                        sku: it?.sku_snapshot,
                                      })
                                    }
                                    className="group relative h-16 w-16 rounded-xl overflow-hidden border border-border bg-white shadow-sm hover:ring-2 hover:ring-primary/50 transition-all cursor-zoom-in shrink-0"
                                    title="Click to preview full HD product image"
                                  >
                                    <img
                                      src={imgSrc}
                                      alt={it?.name_snapshot || "Ordered item"}
                                      loading="lazy"
                                      className="h-full w-full object-cover"
                                      onError={(e) => {
                                        const t = e.currentTarget as HTMLImageElement;
                                        t.onerror = null;
                                        t.src = PLACEHOLDER_PRODUCT_SVG;
                                      }}
                                    />
                                    <span className="absolute bottom-0.5 right-0.5 px-1 py-0.5 rounded bg-black/75 text-white text-[9.5px] font-extrabold leading-none">
                                      ×{it?.quantity || 1}
                                    </span>
                                    <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center text-xs text-white opacity-0 group-hover:opacity-100 font-bold">
                                      🔍
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11.5px] font-bold text-foreground line-clamp-2 leading-snug">
                                {order.items[0]?.name_snapshot}
                                {order.items.length > 1 ? ` +${order.items.length - 1}` : ""}
                              </p>
                              <p className="text-[10.5px] text-cyan-600 dark:text-cyan-300 font-semibold truncate mt-0.5">
                                {formatVariantLabel((order.items[0] as any)?.variant)}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg bg-accent/40 text-foreground text-xs font-semibold border border-border">
                            0 items
                          </span>
                        )}
                      </td>

                      {/* Total & Payment */}
                      <td className="px-5 py-4">
                        <p className="font-bold text-foreground text-base">{formatCurrency(order.grand_total)}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                            order.payment_status === 'paid' 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          }`}>
                            {order.payment_status}
                          </span>
                          {order.payments?.[0]?.method && (
                            <span className="text-[11px] text-muted-foreground uppercase font-medium">
                              ({order.payments[0].method})
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Interactive Quick Status Update & Courier Dispatch Button */}
                      <td className="px-5 py-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                          <select
                            value={order.status}
                            onChange={(e) => handleQuickStatusChange(order.id, e.target.value)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border outline-none cursor-pointer transition-all ${statusConf.style}`}
                          >
                            <option value="pending" className="bg-neutral-900 text-amber-400">⏳ Pending</option>
                            <option value="processing" className="bg-neutral-900 text-indigo-400">⚙️ Processing</option>
                            <option value="on_hold" className="bg-neutral-900 text-orange-400">⏸️ On Hold</option>
                            <option value="shipped" className="bg-neutral-900 text-cyan-400">🚚 Shipped</option>
                            <option value="delivered" className="bg-neutral-900 text-emerald-400">✅ Delivered</option>
                            <option value="cancelled" className="bg-neutral-900 text-red-400">❌ Cancelled</option>
                          </select>

                          {/* Responsive Courier Dispatch Button */}
                          {order.shipment ? (() => {
                            const sfStatus = resolveSteadfastParcelStatus(order.shipment);
                            const sfSyncAgo = formatSyncTimeAgo((order.shipment as any).last_synced_at);
                            return (
                            <div className="flex flex-col gap-1 items-start">
                              <div className="flex items-center gap-1">
                                <span
                                  className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${sfStatus.badgeClass}`}
                                  title={sfSyncAgo ? `Steadfast live status · synced ${sfSyncAgo}` : "Steadfast live parcel status"}
                                >
                                  <span className={`w-1.5 h-1.5 rounded-full ${sfStatus.dotClass}`} />
                                  {sfStatus.label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRefreshSingleShipment((order.shipment as any).id)}
                                  disabled={refreshingShipmentId === (order.shipment as any).id}
                                  className="p-1 rounded-md bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 border border-cyan-500/20 transition-colors cursor-pointer disabled:opacity-50"
                                  title="Refresh live status from Steadfast"
                                >
                                  {refreshingShipmentId === (order.shipment as any).id ? (
                                    <Loader2 className="w-2.5 h-2.5 animate-spin" />
                                  ) : (
                                    <RefreshCcw className="w-2.5 h-2.5" />
                                  )}
                                </button>
                              </div>
                              <a
                                href={`https://steadfast.com.bd/t/${(order.shipment as any).tracking_code || (order.shipment as any).tracking_number}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-lg border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors"
                                title="Track on Steadfast"
                              >
                                <Truck className="w-3 h-3" />
                                <span className="font-mono">{(order.shipment as any).tracking_code || (order.shipment as any).tracking_number}</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => setPrintableLabelOrder(order)}
                                className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 text-[10px] font-extrabold flex items-center gap-1 shadow-sm"
                                title="Print Steadfast 3x3 Shipping Label"
                              >
                                🖨️ Print 3x3 Label
                              </button>
                            </div>
                            );
                          })() : (
                            <>
                              {/* Desktop View Button */}
                              <button
                                onClick={() => handleBookSingleSteadfast(order.id)}
                                disabled={bookingOrderId === order.id}
                                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all shadow-sm disabled:opacity-50"
                                title="Send order to Steadfast Courier"
                              >
                                {bookingOrderId === order.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Truck className="w-3.5 h-3.5" />}
                                Send to Courier 🚚
                              </button>

                              {/* Mobile View Icon Button */}
                              <button
                                onClick={() => handleBookSingleSteadfast(order.id)}
                                disabled={bookingOrderId === order.id}
                                className="sm:hidden inline-flex items-center p-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all shadow-sm disabled:opacity-50"
                                title="Send to Steadfast Courier"
                              >
                                {bookingOrderId === order.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
                              </button>
                            </>
                          )}
                        </div>
                      </td>

                      {/* Admin Note Column */}
                      <td className="px-5 py-4">
                        <button
                          onClick={() => handleOpenNoteModal(order)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                            order.admin_notes 
                              ? "bg-amber-500/15 text-amber-300 border-amber-500/30 hover:bg-amber-500/25"
                              : "bg-accent/30 text-muted-foreground border-border hover:bg-accent hover:text-foreground"
                          }`}
                        >
                          <StickyNote className="h-3.5 w-3.5" />
                          {order.admin_notes ? (
                            <span className="truncate max-w-[120px] font-semibold">{order.admin_notes}</span>
                          ) : (
                            <span>+ Note</span>
                          )}
                        </button>
                      </td>

                      {/* Action Links */}
                      <td className="px-5 py-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={() => setEditingOrder(order)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 transition-all"
                          title="Edit Order Details"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        <Link 
                          href={`/adminportal/superadmin/orders/${order.id}`} 
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-all"
                        >
                          Manage <ChevronRight className="h-3 w-3" />
                        </Link>
                        <button
                          onClick={async () => {
                            const ok = await confirmAction({
                              title: "Delete Order",
                              message: `Delete order ${order.order_number}? Stock will be restored if already deducted.`,
                              confirmText: "Delete Order",
                              destructive: true,
                            });
                            if (ok) {
                              deleteOrder.mutate(order.id);
                              toast.success(`Order ${order.order_number} deleted.`);
                            }
                          }}
                          className="inline-flex items-center p-1.5 rounded-xl text-xs text-red-400/80 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
                          title="Delete Order"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {meta && Number(meta.last_page || 1) > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-white/[0.08]">
            <p className="text-xs text-muted-foreground">
              Page {meta.current_page || page} of {meta.last_page} ({meta.total || orders.length} orders)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-accent disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= Number(meta.last_page || 1)}
                onClick={() => setPage((p) => Math.min(Number(meta.last_page || 1), p + 1))}
                className="px-3 py-1.5 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-accent disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Admin Note Modal */}
      {selectedNoteOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/10 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <StickyNote className="h-5 w-5 text-amber-400" />
                <h3 className="font-bold text-lg text-foreground">
                  Admin Internal Note
                </h3>
              </div>
              <button 
                onClick={() => setSelectedNoteOrder(null)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">
                Order: <span className="font-bold text-foreground">{selectedNoteOrder.order_number}</span> ({selectedNoteOrder.customer?.name || selectedNoteOrder.guest_name})
              </p>
              <p className="text-xs text-muted-foreground">
                Internal notes are private and visible only to store managers and admins.
              </p>
            </div>

            <textarea
              value={adminNoteInput}
              onChange={(e) => setAdminNoteInput(e.target.value)}
              placeholder="e.g. Customer called requesting delivery delay until Friday. Verified payment via bKash."
              className="w-full h-32 rounded-xl border border-border bg-input/80 p-3.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50 resize-none"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setSelectedNoteOrder(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground bg-accent/40 border border-border"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveNote}
                disabled={updateAdminNotes.isPending}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 shadow-lg shadow-amber-500/20 disabled:opacity-50"
              >
                {updateAdminNotes.isPending ? "Saving..." : "Save Admin Note"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Order Details Modal */}
      <EditOrderModal
        order={editingOrder}
        isOpen={!!editingOrder}
        onClose={() => setEditingOrder(null)}
      />

      {/* BD Courier History & Risk Analysis Modal */}
      <BdCourierModal
        phone={courierCheckPhone}
        orderNumber={courierCheckOrderNum}
        isOpen={isCourierModalOpen}
        onClose={() => setIsCourierModalOpen(false)}
      />

      {/* ── 🖨️ STEADFAST 3" x 3" PRINTABLE SHIPPING LABEL MODAL ── */}
      {printableLabelOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-card border border-border rounded-3xl p-6 shadow-2xl max-w-md w-full flex flex-col items-center gap-4">
            <div className="flex items-center justify-between w-full border-b border-border pb-3">
              <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                🖨️ Steadfast 3" x 3" Shipping Label
              </h3>
              <button
                onClick={() => setPrintableLabelOrder(null)}
                className="p-1 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Exact Steadfast 3x3 Label */}
            <div className="w-[300px] h-[300px] flex items-center justify-center bg-white rounded-lg shadow-inner overflow-hidden select-none print:w-full print:h-full print:p-0 print:rounded-none print:shadow-none print:border-none print:overflow-visible">
                <SteadfastLabel printableLabelOrder={printableLabelOrder} />
            </div>

            {/* Action Bar */}
            <div className="flex items-center gap-3 w-full justify-end pt-2">
              <button
                onClick={() => setPrintableLabelOrder(null)}
                className="px-4 py-2 rounded-xl bg-accent text-foreground font-bold text-xs hover:bg-accent/80"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/25"
              >
                🖨️ Print 3" x 3" Label Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 🖨️ BULK STEADFAST 3" x 3" LABELS PRINT MODAL ── */}
      {printableBulkOrders.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md print:static print:bg-white print:p-0">
          <div className="bg-card border border-border rounded-3xl p-6 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col gap-4 print:max-w-none print:max-h-none print:border-none print:shadow-none print:p-0">
            <div className="flex items-center justify-between w-full border-b border-border pb-3 print:hidden">
              <h3 className="text-sm font-black text-foreground flex items-center gap-2">
                🖨️ Bulk Print {printableBulkOrders.length} Steadfast 3" x 3" Labels
              </h3>
              <button
                onClick={() => setPrintableBulkOrders([])}
                className="p-1 rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4 py-2 print:block print:overflow-visible">
              {printableBulkOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="flex items-center justify-center bg-white rounded-xl p-2 shadow-inner print:p-0 print:rounded-none print:shadow-none print:break-after-page"
                >
                  <SteadfastLabel printableLabelOrder={ord} />
                </div>
              ))}
            </div>

            <div className="flex items-center gap-3 w-full justify-end pt-2 border-t border-border print:hidden">
              <button
                onClick={() => setPrintableBulkOrders([])}
                className="px-4 py-2 rounded-xl bg-accent text-foreground font-bold text-xs hover:bg-accent/80"
              >
                Close
              </button>
              <button
                onClick={() => window.print()}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/25"
              >
                🖨️ Print All {printableBulkOrders.length} Labels
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Size Product Image Preview Lightbox */}
      <AdminImageLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
