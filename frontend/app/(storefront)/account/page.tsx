"use client";

import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth";
import { ordersApi, type Order } from "@/lib/api/orders";
import { formatCurrency } from "@/lib/utils";
import { ChevronLeft, User, Package, LogOut, Loader2, ChevronRight, Clock, CheckCircle2, Truck, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AccountPage() {
  const { user, isLoading, logout } = useCustomerAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"profile" | "orders">("profile");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) router.push("/login");
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && activeTab === "orders") {
      setOrdersLoading(true);
      ordersApi.getCustomerOrders()
        .then(res => setOrders(res || []))
        .catch(() => setOrders([]))
        .finally(() => setOrdersLoading(false));
    }
  }, [user, activeTab]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#F5F4FF] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#050315]" />
      </div>
    );
  }

  const initials = user.name?.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) || "U";

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase"><CheckCircle2 className="h-3.5 w-3.5" /> Delivered</span>;
      case "shipped":
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase"><Truck className="h-3.5 w-3.5" /> Shipped</span>;
      case "processing":
      case "confirmed":
      case "packed":
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold uppercase"><Clock className="h-3.5 w-3.5" /> Processing</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold uppercase"><Clock className="h-3.5 w-3.5" /> Pending</span>;
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F4FF] py-10 lg:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">

        <Link href="/" className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase text-[#57547A] hover:text-[#050315] transition-colors mb-8">
          <ChevronLeft className="h-3.5 w-3.5" /> Back to Shop
        </Link>

        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">

          {/* ── Sidebar ─────────────────────────────── */}
          <aside className="w-full lg:w-72 shrink-0">
            {/* Profile card */}
            <div className="bg-white rounded-3xl border border-[#C7C2F5] shadow-sm p-6 mb-4 flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-[#050315] flex items-center justify-center shrink-0">
                <span className="text-xl font-extrabold text-[#DEDCFF]">{initials}</span>
              </div>
              <div className="min-w-0">
                <p className="font-extrabold text-[#050315] text-base truncate">{user.name}</p>
                <p className="text-xs text-[#57547A] truncate">{user.email}</p>
                <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#F5F4FF] border border-[#C7C2F5] text-[9px] font-extrabold tracking-widest text-[#57547A] uppercase">Customer</span>
              </div>
            </div>

            {/* Nav */}
            <div className="bg-white rounded-3xl border border-[#C7C2F5] shadow-sm p-3 space-y-1">
              {[
                { id: "profile", label: "Profile Details", Icon: User },
                { id: "orders",  label: "Order History",   Icon: Package },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
                    activeTab === id
                      ? "bg-[#050315] text-[#DEDCFF]"
                      : "text-[#57547A] hover:bg-[#F5F4FF] hover:text-[#050315]"
                  }`}
                >
                  <span className="flex items-center gap-3"><Icon className="h-4 w-4" />{label}</span>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>
              ))}
              <div className="pt-1 border-t border-[#C7C2F5]">
                <button
                  onClick={() => logout("/")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all"
                >
                  <LogOut className="h-4 w-4" /> Log Out
                </button>
              </div>
            </div>
          </aside>

          {/* ── Content ─────────────────────────────── */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-3xl border border-[#C7C2F5] shadow-sm p-6 sm:p-8 min-h-[420px]">

              {activeTab === "profile" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-extrabold text-[#050315] uppercase tracking-tight border-b border-[#C7C2F5] pb-4">Profile Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: "Full Name",     value: user.name },
                      { label: "Email Address", value: user.email },
                      { label: "Phone Number",  value: user.phone || "Not provided" },
                      { label: "Account Type",  value: "Customer" },
                    ].map(({ label, value }) => (
                      <div key={label} className="p-4 rounded-2xl bg-[#F5F4FF] border border-[#C7C2F5]">
                        <p className="text-[10px] font-extrabold tracking-widest uppercase text-[#57547A] mb-1.5">{label}</p>
                        <p className="text-sm font-bold text-[#050315] truncate">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "orders" && (
                <div className="space-y-6">
                  <h2 className="text-lg font-extrabold text-[#050315] uppercase tracking-tight border-b border-[#C7C2F5] pb-4 flex items-center justify-between">
                    <span>Order History</span>
                    <span className="text-xs font-semibold text-[#57547A]">{orders.length} order{orders.length !== 1 ? "s" : ""}</span>
                  </h2>

                  {ordersLoading ? (
                    <div className="flex items-center justify-center py-16">
                      <Loader2 className="h-8 w-8 animate-spin text-[#050315]" />
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="h-20 w-20 rounded-3xl bg-[#F5F4FF] border-2 border-dashed border-[#C7C2F5] flex items-center justify-center mb-6">
                        <Package className="h-9 w-9 text-[#C7C2F5]" />
                      </div>
                      <p className="text-base font-extrabold text-[#050315] uppercase tracking-tight mb-2">No orders yet</p>
                      <p className="text-sm text-[#57547A] mb-8">Your order history will appear here once you shop.</p>
                      <Link
                        href="/products"
                        className="px-7 py-3 rounded-2xl bg-[#050315] text-[#DEDCFF] text-xs font-extrabold tracking-widest uppercase hover:bg-[#57547A] transition-all"
                      >
                        Start Shopping
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((ord) => (
                        <div key={ord.id} className="p-5 rounded-2xl border border-[#C7C2F5] bg-[#F5F4FF] hover:bg-white transition-all space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C7C2F5]/60 pb-3">
                            <div>
                              <p className="text-xs font-extrabold text-[#050315] uppercase">#{ord.order_number}</p>
                              <p className="text-[10px] text-[#57547A]">{new Date(ord.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              {getStatusBadge(ord.status)}
                              <span className="font-extrabold text-[#050315] text-sm">{formatCurrency(ord.grand_total)}</span>
                            </div>
                          </div>

                          {/* Items summary */}
                          {ord.items && ord.items.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                              {ord.items.map((it) => (
                                <div key={it.id} className="flex justify-between items-center text-xs text-[#050315]">
                                  <span className="font-medium truncate max-w-[240px] sm:max-w-xs">{it.name_snapshot || "Product Item"} x{it.quantity}</span>
                                  <span className="font-bold">{formatCurrency(it.line_total)}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {ord.status === "delivered" && (
                            <div className="pt-2 border-t border-[#C7C2F5]/60 flex justify-end">
                              <button
                                onClick={async () => {
                                  const reason = prompt("Please provide a reason for returning this order:");
                                  if (!reason) return;
                                  try {
                                    const { apiClient } = await import("@/lib/api/client");
                                    const itemsPayload = (ord.items || []).map((it: any) => ({
                                      order_item_id: it.id,
                                      quantity: it.quantity,
                                    }));
                                    await apiClient.post("/storefront/returns/request", {
                                      order_id: ord.id,
                                      reason,
                                      items: itemsPayload,
                                    });
                                    alert("Return request submitted successfully!");
                                  } catch (e: any) {
                                    alert("Return Request Error: " + (e.response?.data?.message || e.message));
                                  }
                                }}
                                className="px-4 py-1.5 rounded-xl bg-[#050315] text-[#DEDCFF] text-[11px] font-extrabold uppercase tracking-wider hover:bg-[#57547A] transition-all"
                              >
                                Request a Return
                              </button>
                            </div>
                          )}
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
    </div>
  );
}
