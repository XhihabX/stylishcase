"use client";

import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth";
import { ordersApi, type Order } from "@/lib/api/orders";
import { formatCurrency, getImageUrl, PLACEHOLDER_PRODUCT_SVG } from "@/lib/utils";
import {
  ChevronLeft,
  User,
  Package,
  LogOut,
  Loader2,
  ChevronRight,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  X,
  RotateCcw,
  FileText,
  Lock,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import OrderInvoiceModal from "@/components/storefront/OrderInvoiceModal";

export default function AccountPage() {
  const { user, isLoading, logout } = useCustomerAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"profile" | "orders">("profile");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [returnModalOrder, setReturnModalOrder] = useState<Order | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSubmitting, setPwSubmitting] = useState(false);
  const [pwNotice, setPwNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileNotice, setProfileNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setProfileName(user.name || "");
      setProfilePhone(user.phone || "");
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileNotice(null);
    if (profileName.trim().length < 2) {
      setProfileNotice({ type: "error", text: "Name must be at least 2 characters." });
      return;
    }
    setProfileSaving(true);
    try {
      const { apiClient } = await import("@/lib/api/client");
      await apiClient.put("/storefront/customer/profile", {
        name: profileName.trim(),
        phone: profilePhone.trim() || null,
      });
      setProfileNotice({ type: "success", text: "Profile updated successfully." });
    } catch (err: any) {
      setProfileNotice({
        type: "error",
        text: err.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwNotice(null);
    if (newPassword.length < 8) {
      setPwNotice({ type: "error", text: "New password must be at least 8 characters long." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwNotice({ type: "error", text: "New password and confirmation do not match." });
      return;
    }
    setPwSubmitting(true);
    try {
      const { apiClient } = await import("@/lib/api/client");
      await apiClient.post("/auth/change-password", {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwNotice({ type: "success", text: "Password updated successfully." });
    } catch (err: any) {
      setPwNotice({
        type: "error",
        text: err.response?.data?.message || "Unable to update password. Check your current password.",
      });
    } finally {
      setPwSubmitting(false);
    }
  };
  const [returnReason, setReturnReason] = useState("");
  const [returnSelectedIds, setReturnSelectedIds] = useState<number[]>([]);
  const [returnSubmitting, setReturnSubmitting] = useState(false);
  const [returnNotice, setReturnNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const openReturnModal = (ord: Order) => {
    setReturnModalOrder(ord);
    setReturnReason("");
    setReturnSelectedIds((ord.items || []).map((it: any) => it.id));
    setReturnNotice(null);
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnModalOrder) return;
    if (returnSelectedIds.length === 0) {
      setReturnNotice({ type: "error", text: "Please select at least one item to return." });
      return;
    }
    if (!returnReason.trim() || returnReason.trim().length < 5) {
      setReturnNotice({ type: "error", text: "Please provide a brief reason for your return request." });
      return;
    }
    setReturnSubmitting(true);
    setReturnNotice(null);
    try {
      const { apiClient } = await import("@/lib/api/client");
      const itemsPayload = (returnModalOrder.items || [])
        .filter((it: any) => returnSelectedIds.includes(it.id))
        .map((it: any) => ({
          order_item_id: it.id,
          quantity: it.quantity,
        }));
      await apiClient.post("/storefront/returns/request", {
        order_id: returnModalOrder.id,
        reason: returnReason.trim(),
        items: itemsPayload,
      });
      setReturnNotice({
        type: "success",
        text: "Return request submitted! Our team will review and reach out shortly.",
      });
      setTimeout(() => {
        setReturnModalOrder(null);
      }, 1800);
    } catch (err: any) {
      setReturnNotice({
        type: "error",
        text: err.response?.data?.message || err.message || "Unable to submit return request.",
      });
    } finally {
      setReturnSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isLoading && !user) router.push("/login");
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && activeTab === "orders") {
      setOrdersLoading(true);
      ordersApi
        .getCustomerOrders()
        .then((res) => setOrders(res || []))
        .catch(() => setOrders([]))
        .finally(() => setOrdersLoading(false));
    }
  }, [user, activeTab]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F]" />
      </div>
    );
  }

  const initials =
    user.name
      ?.split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E6F1ED] text-[#1D7A57] text-xs font-bold uppercase">
            <CheckCircle2 className="h-3.5 w-3.5" /> Delivered
          </span>
        );
      case "shipped":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#DDEAF0] text-[#0E3A2F] text-xs font-bold uppercase">
            <Truck className="h-3.5 w-3.5" /> Shipped
          </span>
        );
      case "processing":
      case "confirmed":
      case "packed":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#E4ECDC] text-[#0E3A2F] text-xs font-bold uppercase">
            <Clock className="h-3.5 w-3.5" /> Processing
          </span>
        );
      case "on_hold":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase">
            <Clock className="h-3.5 w-3.5" /> On Hold
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F8EAE8] text-[#C94A3D] text-xs font-bold uppercase">
            <XCircle className="h-3.5 w-3.5" /> Cancelled
          </span>
        );
      case "returned":
      case "refunded":
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F8EAE8] text-[#C94A3D] text-xs font-bold uppercase">
            <XCircle className="h-3.5 w-3.5" /> {status === "returned" ? "Returned" : "Refunded"}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#EFE8DC] text-[#465952] text-xs font-bold uppercase">
            <Clock className="h-3.5 w-3.5" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-10 lg:py-16 px-4 sm:px-6 lg:px-8 pb-28 md:pb-16">
      <div className="max-w-5xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6B65] hover:text-[#0E3A2F] transition-colors mb-7"
        >
          <ChevronLeft className="h-4 w-4" /> Back to Shop
        </Link>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* ── Sidebar ─────────────────────────────── */}
          <aside className="w-full lg:w-72 shrink-0 space-y-4">
            {/* Profile card */}
            <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-sm p-6 flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-[#0E3A2F] flex items-center justify-center shrink-0">
                <span className="text-lg font-serif font-bold text-white">{initials}</span>
              </div>
              <div className="min-w-0">
                <p className="font-bold text-[#12231E] text-base truncate">{user.name}</p>
                <p className="text-xs text-[#5A6B65] truncate">{user.email}</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#E6F1ED] text-[10px] font-bold tracking-wider text-[#0E3A2F] uppercase">
                  Customer
                </span>
              </div>
            </div>

            {/* Nav */}
            <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-sm p-3 space-y-1">
              {[
                { id: "profile", label: "Profile Details", Icon: User },
                { id: "orders", label: "Order History", Icon: Package },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as "profile" | "orders")}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === id
                      ? "bg-[#0E3A2F] text-white"
                      : "text-[#465952] hover:bg-[#F4F3EF] hover:text-[#12231E]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                </button>
              ))}
              <div className="pt-1 mt-1 border-t border-[#EAE8E2]">
                <button
                  onClick={() => logout("/")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-[#D9534F] hover:bg-[#F8EAE8] transition-all cursor-pointer"
                >
                  <LogOut className="h-4 w-4" /> Log Out
                </button>
              </div>
            </div>
          </aside>

          {/* ── Content ─────────────────────────────── */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-3xl border border-[#EAE8E2] shadow-sm p-6 sm:p-8 min-h-[420px]">
              {activeTab === "profile" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-serif font-bold text-[#12231E] border-b border-[#EAE8E2] pb-4">
                    Profile Details
                  </h2>
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#5A6B65] mb-1">Full Name</label>
                        <input
                          type="text"
                          required
                          minLength={2}
                          value={profileName}
                          onChange={(e) => setProfileName(e.target.value)}
                          className="w-full h-11 rounded-2xl border border-[#E0DDD5] bg-[#F8F7F4] px-4 text-sm text-[#12231E] outline-none focus:border-[#0E3A2F] focus:bg-white transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#5A6B65] mb-1">Phone Number</label>
                        <input
                          type="tel"
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className="w-full h-11 rounded-2xl border border-[#E0DDD5] bg-[#F8F7F4] px-4 text-sm text-[#12231E] outline-none focus:border-[#0E3A2F] focus:bg-white transition-colors"
                        />
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2]">
                        <p className="text-[10px] font-bold tracking-widest uppercase text-[#5A6B65] mb-1">Email Address</p>
                        <p className="text-sm font-bold text-[#12231E] truncate">{user.email}</p>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#F8F7F4] border border-[#EAE8E2]">
                        <p className="text-[10px] font-bold tracking-widest uppercase text-[#5A6B65] mb-1">Account Type</p>
                        <p className="text-sm font-bold text-[#12231E]">Customer</p>
                      </div>
                    </div>
                    {profileNotice && (
                      <div
                        className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                          profileNotice.type === "success"
                            ? "bg-[#E6F1ED] text-[#1D7A57]"
                            : "bg-[#F8EAE8] text-[#C94A3D]"
                        }`}
                      >
                        {profileNotice.text}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="inline-flex items-center justify-center gap-2 px-6 h-10 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {profileSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Profile"}
                    </button>
                  </form>

                  {/* Account Security — Change Password */}
                  <div className="pt-4 border-t border-[#EAE8E2] space-y-4">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-[#0E3A2F]" />
                      <h3 className="text-base font-serif font-bold text-[#12231E]">
                        Change Password
                      </h3>
                    </div>
                    <form onSubmit={handleChangePassword} className="space-y-3.5 max-w-md">
                      <div>
                        <label className="block text-xs font-semibold text-[#5A6B65] mb-1">
                          Current Password
                        </label>
                        <input
                          type="password"
                          required
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Enter current password"
                          className="w-full h-11 rounded-2xl border border-[#E0DDD5] bg-[#F8F7F4] px-4 text-sm text-[#12231E] outline-none focus:border-[#0E3A2F] focus:bg-white transition-colors"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#5A6B65] mb-1">
                            New Password
                          </label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Min 8 characters"
                            className="w-full h-11 rounded-2xl border border-[#E0DDD5] bg-[#F8F7F4] px-4 text-sm text-[#12231E] outline-none focus:border-[#0E3A2F] focus:bg-white transition-colors"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#5A6B65] mb-1">
                            Confirm New Password
                          </label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            className="w-full h-11 rounded-2xl border border-[#E0DDD5] bg-[#F8F7F4] px-4 text-sm text-[#12231E] outline-none focus:border-[#0E3A2F] focus:bg-white transition-colors"
                          />
                        </div>
                      </div>
                      {pwNotice && (
                        <div
                          className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                            pwNotice.type === "success"
                              ? "bg-[#E6F1ED] text-[#1D7A57]"
                              : "bg-[#F8EAE8] text-[#C94A3D]"
                          }`}
                        >
                          {pwNotice.text}
                        </div>
                      )}
                      <button
                        type="submit"
                        disabled={pwSubmitting}
                        className="inline-flex items-center justify-center gap-2 px-6 h-10 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {pwSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update Password"}
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {activeTab === "orders" && (
                <div className="space-y-6">
                  <h2 className="text-xl font-serif font-bold text-[#12231E] border-b border-[#EAE8E2] pb-4 flex items-center justify-between">
                    <span>Order History</span>
                    <span className="text-xs font-sans font-semibold text-[#5A6B65]">
                      {orders.length} order{orders.length !== 1 ? "s" : ""}
                    </span>
                  </h2>

                  {ordersLoading ? (
                    <div className="flex items-center justify-center py-16">
                      <Loader2 className="h-8 w-8 animate-spin text-[#0E3A2F]" />
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="h-20 w-20 rounded-3xl bg-[#F4F3EF] border border-dashed border-[#D8D4C9] flex items-center justify-center mb-5">
                        <Package className="h-9 w-9 text-[#5A6B65]/60" />
                      </div>
                      <p className="text-lg font-serif font-bold text-[#12231E] mb-1.5">
                        No orders yet
                      </p>
                      <p className="text-sm text-[#5A6B65] mb-7">
                        Your order history will appear here once you shop.
                      </p>
                      <Link
                        href="/products"
                        className="px-7 py-3 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold tracking-wider uppercase transition-colors"
                      >
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((ord) => (
                        <div
                          key={ord.id}
                          className="p-5 rounded-2xl border border-[#EAE8E2] bg-[#F8F7F4] hover:bg-white transition-all space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE8E2] pb-3">
                            <div>
                              <p className="text-xs font-bold text-[#12231E] uppercase">
                                #{ord.order_number}
                              </p>
                              <p className="text-[11px] text-[#5A6B65]">
                                {new Date(ord.created_at).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              {getStatusBadge(ord.status)}
                              <span className="font-extrabold text-[#C94A3D] text-sm">
                                {formatCurrency(ord.grand_total)}
                              </span>
                            </div>
                          </div>

                          {ord.items && ord.items.length > 0 && (
                            <div className="space-y-2 pt-1">
                              {ord.items.map((it: any) => {
                                const rawImg =
                                  it.variant?.image_url ||
                                  it.variant?.product?.images?.[0]?.url ||
                                  null;
                                const thumb = rawImg ? getImageUrl(rawImg) : PLACEHOLDER_PRODUCT_SVG;
                                const variantLabel = [it.variant?.size, it.variant?.color].filter(Boolean).join(" · ");
                                return (
                                  <div
                                    key={it.id}
                                    className="flex justify-between items-center gap-3 text-xs text-[#12231E]"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <img
                                        src={thumb}
                                        alt={it.name_snapshot || "Order item"}
                                        className="h-10 w-10 rounded-lg object-contain p-0.5 bg-[#F7F6F2] border border-[#EAE8E2] shrink-0"
                                        onError={(e) => {
                                          const t = e.currentTarget as HTMLImageElement;
                                          t.onerror = null;
                                          t.src = PLACEHOLDER_PRODUCT_SVG;
                                        }}
                                      />
                                      <div className="min-w-0">
                                        <span className="font-semibold block truncate max-w-[200px] sm:max-w-xs">
                                          {it.name_snapshot || "Product Item"} ×{it.quantity}
                                        </span>
                                        {variantLabel && (
                                          <span className="text-[11px] text-[#5A6B65] block truncate">
                                            {variantLabel}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <span className="font-bold shrink-0">
                                      {formatCurrency(it.line_total)}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          <div className="pt-2.5 border-t border-[#EAE8E2] flex flex-wrap items-center justify-end gap-2">
                            <Link
                              href={`/track-order?order=${encodeURIComponent(ord.order_number || String(ord.id))}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E6F1ED] hover:bg-[#D4E8DF] text-[#0E3A2F] text-[11px] font-bold uppercase tracking-wider transition-colors"
                            >
                              <Truck className="h-3.5 w-3.5" />
                              Track Order
                            </Link>
                            <button
                              type="button"
                              onClick={() => setInvoiceOrder(ord)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#EAE8E2]/60 border border-[#0E3A2F]/25 text-[#0E3A2F] text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              Invoice / PDF
                            </button>
                            {ord.status === "delivered" && (
                              <button
                                type="button"
                                onClick={() => openReturnModal(ord)}
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Request a Return
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Organic Luxury Return Request Modal */}
      <OrderInvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />

      {returnModalOrder && (
        <div
          className="fixed inset-0 z-50 bg-[#12231E]/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReturnModalOrder(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-[#EAE8E2] shadow-2xl p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#ECEAE4] pb-3">
              <div>
                <h3 className="font-serif font-bold text-lg text-[#12231E]">Request a Return</h3>
                <p className="text-xs text-[#5A6B65] font-mono">Order #{returnModalOrder.order_number}</p>
              </div>
              <button
                type="button"
                onClick={() => setReturnModalOrder(null)}
                className="p-1.5 rounded-full text-[#5A6B65] hover:bg-[#F3F2EE] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReturn} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#12231E] block">
                  Select Item(s) to Return
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {(returnModalOrder.items || []).map((it: any) => {
                    const checked = returnSelectedIds.includes(it.id);
                    return (
                      <label
                        key={it.id}
                        className="flex items-center justify-between gap-2 p-3 rounded-2xl border border-[#EAE8E2] bg-[#F8F7F4] cursor-pointer text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setReturnSelectedIds((prev) =>
                                prev.includes(it.id) ? prev.filter((id) => id !== it.id) : [...prev, it.id]
                              )
                            }
                            className="h-4 w-4 accent-[#0E3A2F] rounded cursor-pointer shrink-0"
                          />
                          <span className="font-medium text-[#12231E] truncate">
                            {it.name_snapshot || "Item"} × {it.quantity}
                          </span>
                        </div>
                        <span className="font-bold text-[#12231E] shrink-0">
                          {formatCurrency(it.line_total)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#12231E] block">
                  Reason for Return / Exchange *
                </label>
                <textarea
                  rows={3}
                  required
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  placeholder="e.g. Ordered wrong phone model, item arrived damaged..."
                  className="w-full rounded-2xl border border-[#E0DDD5] bg-[#F8F7F4] px-3.5 py-2.5 text-xs sm:text-sm text-[#12231E] outline-none focus:bg-white focus:border-[#0E3A2F] resize-none"
                />
              </div>

              {returnNotice && (
                <div
                  className={`rounded-2xl px-4 py-3 text-xs font-semibold ${
                    returnNotice.type === "success"
                      ? "bg-[#E6F1ED] text-[#1D7A57]"
                      : "bg-[#F8EAE8] text-[#C94A3D]"
                  }`}
                >
                  {returnNotice.text}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setReturnModalOrder(null)}
                  className="px-4 py-2 rounded-full border border-[#E0DDD5] text-xs font-semibold text-[#5A6B65] hover:bg-[#F3F2EE] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={returnSubmitting}
                  className="px-5 py-2 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {returnSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Submit Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
