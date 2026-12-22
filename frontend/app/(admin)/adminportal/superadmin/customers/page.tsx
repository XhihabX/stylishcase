"use client";

import { useState } from "react";
import { useCustomers, useToggleBlockCustomer } from "@/lib/hooks/useCustomers";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { formatCurrency } from "@/lib/utils";
import { Search, Loader2, Users, ChevronRight, Ban, CheckCircle2, ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function CustomersPage() {
  const { toast } = useAdminFeedback();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"all" | "ecommerce">("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data, isLoading } = useCustomers({
    search,
    page,
    source: activeTab,
    start_date: startDate || undefined,
    end_date: endDate || undefined,
  });

  const toggleBlock = useToggleBlockCustomer();
  
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [blockReason, setBlockReason] = useState("");
  const [showBlockModal, setShowBlockModal] = useState<any>(null);

  const handleBlockToggle = async (customer: any) => {
    const nextBlockedState = !customer.is_blocked;
    try {
      await toggleBlock.mutateAsync({
        id: customer.id,
        is_blocked: nextBlockedState,
        notes: blockReason || customer.notes,
      });
      setShowBlockModal(null);
      setBlockReason("");
      toast.success(nextBlockedState ? "Customer blocked." : "Customer unblocked.");
      if (selectedCustomer?.id === customer.id) {
        setSelectedCustomer({ ...selectedCustomer, is_blocked: nextBlockedState });
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || "Failed to update customer block status.");
    }
  };

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Customer Directory & CRM
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Customer accounts, order history, blocking management, and lifetime value analytics</p>
          </div>
        </div>
      </div>

      {/* ── 3-TAB SEGMENTATION BAR & CONTROLS ── */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-white/5 border border-white/10 rounded-2xl p-2.5">
        {/* 3 Tabs */}
        <div className="flex items-center gap-2 bg-black/40 p-1 rounded-xl border border-white/10">
          <button
            type="button"
            onClick={() => { setActiveTab("all"); setPage(1); }}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold transition-all ${
              activeTab === "all"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All Customers
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab("ecommerce"); setPage(1); }}
            className={`px-4 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition-all ${
              activeTab === "ecommerce"
                ? "bg-sky-600 text-white shadow-md"
                : "text-sky-400/80 hover:text-sky-300"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-sky-400" />
            Online Customers
          </button>
        </div>

        {/* Date Filter & Search */}
        <div className="w-full sm:w-auto">
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 bg-muted/40 border border-border rounded-xl p-2 text-xs text-foreground">
            <input
              type="date"
              aria-label="Start date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full sm:w-auto bg-background border border-border rounded-lg px-2 py-1 text-foreground outline-none font-mono text-xs"
            />
            <input
              type="date"
              aria-label="End date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full sm:w-auto bg-background border border-border rounded-lg px-2 py-1 text-foreground outline-none font-mono text-xs"
            />
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => { setStartDate(""); setEndDate(""); }}
                className="col-span-2 sm:col-span-1 text-xs text-rose-500 font-bold hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Strip (Responsive Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
        <div className="admin-glass-card p-4 lg:p-5 flex items-center justify-between min-w-0">
          <div>
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Total Customers</p>
            <h3 className="text-xl sm:text-2xl font-black text-white font-mono mt-1">
              {data?.meta?.total || 0}
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">Directory customer records</p>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
            <Users className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
        </div>

        <div className="admin-glass-card p-4 lg:p-5 flex items-center justify-between min-w-0 border-emerald-500/20">
          <div>
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">Active Customers</p>
            <h3 className="text-xl sm:text-2xl font-black text-emerald-400 font-mono mt-1">
              {data?.data?.filter((c: any) => !c.is_blocked).length || 0}
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">Active shopping accounts</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
            <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
        </div>

        <div className="admin-glass-card p-4 lg:p-5 flex items-center justify-between min-w-0 border-rose-500/20">
          <div>
            <p className="text-[10px] xl:text-[11px] font-extrabold uppercase tracking-wider text-rose-400">Blocked Customers</p>
            <h3 className="text-xl sm:text-2xl font-black text-rose-400 font-mono mt-1">
              {data?.data?.filter((c: any) => c.is_blocked).length || 0}
            </h3>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">Restricted customer accounts</p>
          </div>
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 shrink-0">
            <Ban className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
        </div>
      </div>

      <div className="admin-glass-card p-5">
        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by name, email, phone, or order ID..." 
            className="admin-input w-full pl-10 pr-4 py-2.5"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-indigo-400" /></div>
        ) : (
          <>
            {/* Mobile Customer Cards (< md) */}
            <div className="md:hidden divide-y divide-border/50 -mx-5">
              {data?.data.length === 0 ? (
                <div className="px-4 py-10 text-center text-muted-foreground">
                  <Users className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-sm">No customers found</p>
                </div>
              ) : (
                data?.data.map((customer) => (
                  <div key={customer.id} className={`p-3 space-y-2 ${customer.is_blocked ? "bg-red-500/5" : ""}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-[13px] text-foreground truncate">{customer.name}</span>
                          {customer.is_blocked ? (
                            <span className="inline-flex items-center gap-1 text-[9.5px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded-full uppercase">
                              <Ban className="h-2.5 w-2.5" /> Blocked
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[9.5px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full uppercase">
                              <CheckCircle2 className="h-2.5 w-2.5" /> Active
                            </span>
                          )}
                        </div>
                        {customer.phone && (
                          <a href={`tel:${customer.phone}`} className="font-mono text-[11px] text-primary hover:underline block mt-0.5">
                            {customer.phone}
                          </a>
                        )}
                        {customer.email && (
                          <p className="text-[10.5px] text-muted-foreground truncate mt-0.5">{customer.email}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono font-black text-[13px] text-emerald-500">{formatCurrency(customer.grand_total || 0)}</p>
                        <p className="text-[10.5px] text-muted-foreground">{customer.orders_count || 0} orders</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(customer)}
                        className="py-1.5 rounded-lg bg-primary/15 text-primary border border-primary/25 text-[11px] font-bold"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowBlockModal(customer)}
                        className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                          customer.is_blocked
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                            : "bg-red-500/10 border-red-500/30 text-red-400"
                        }`}
                      >
                        {customer.is_blocked ? "Unblock" : "Block"}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Customer Table (md+) */}
            <div className="hidden md:block overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm text-left">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-5 py-3.5">Customer Name</th>
                  <th className="px-5 py-3.5">Contact Details</th>
                  <th className="px-5 py-3.5 text-center">Platform Source</th>
                  <th className="px-5 py-3.5 text-center">Status</th>
                  <th className="px-5 py-3.5 text-center">Total Orders</th>
                  <th className="px-5 py-3.5 text-right">Lifetime Value</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data?.data.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Users className="h-8 w-8 text-muted-foreground/50" />
                        <p>No customers found</p>
                      </div>
                    </td>
                  </tr>
                )}
                {data?.data.map((customer) => (
                  <tr key={customer.id} className={`border-b border-border/50 hover:bg-accent/20 group transition-colors ${customer.is_blocked ? 'bg-red-500/5' : ''}`}>
                    <td className="px-4 py-3 font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{customer.name}</span>
                        {customer.user_id && <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-bold uppercase">Web User</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {customer.email && <div className="text-xs">{customer.email}</div>}
                      {customer.phone && <div className="text-xs font-mono">{customer.phone}</div>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-sky-500/20 text-sky-400 border border-sky-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400" /> Online Store
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {customer.is_blocked ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          <Ban className="h-3 w-3" /> Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider">
                          <CheckCircle2 className="h-3 w-3" /> Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center font-medium">
                      {customer.orders_count || 0}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-500">
                      {formatCurrency(customer.orders_sum_grand_total ?? customer.grand_total ?? 0)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setShowBlockModal(customer)}
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                            customer.is_blocked
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                              : 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20'
                          }`}
                        >
                          {customer.is_blocked ? 'Unblock' : 'Block'}
                        </button>
                        <button 
                          onClick={async () => {
                            setSelectedCustomer(customer);
                            try {
                              const { adminClient } = await import("@/lib/api/adminClient");
                              const res = await adminClient.get(`/customers/${customer.id}`);
                              if (res.data?.data) {
                                setSelectedCustomer((prev: any) => (prev?.id === customer.id ? { ...prev, ...res.data.data } : prev));
                              }
                            } catch {}
                          }}
                          className="text-primary hover:text-primary/80 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          View <ChevronRight className="h-3 w-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}

        {/* Pagination */}
        {data && data.meta.last_page > 1 && (
          <div className="flex justify-between items-center mt-6 pt-4 border-t border-border/50 text-sm">
            <span className="text-muted-foreground">
              Showing page {data.meta.current_page} of {data.meta.last_page}
            </span>
            <div className="flex gap-2">
              <button 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded-md bg-accent text-foreground disabled:opacity-50"
              >
                Prev
              </button>
              <button 
                onClick={() => setPage(p => p + 1)}
                disabled={page === data.meta.last_page}
                className="px-3 py-1 rounded-md bg-accent text-foreground disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Block Confirmation Modal */}
      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 w-full max-w-md rounded-2xl border border-white/10 shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <ShieldAlert className="h-6 w-6 shrink-0" />
              <h3 className="text-base font-bold text-white">
                {showBlockModal.is_blocked ? `Unblock ${showBlockModal.name}?` : `Block ${showBlockModal.name}?`}
              </h3>
            </div>
            
            <p className="text-xs text-slate-300 leading-relaxed">
              {showBlockModal.is_blocked
                ? "Unblocking this customer will allow them to place new orders on the storefront."
                : "Blocking this customer will restrict them from placing new orders on the storefront."
              }
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Reason / Internal Notes (Optional)</label>
              <textarea
                className="w-full rounded-xl border border-white/10 bg-slate-950 p-3 text-xs text-white placeholder-slate-500 outline-none focus:border-red-500 h-20 resize-none"
                placeholder="e.g. Fake COD orders, abusive customer, fake phone number"
                value={blockReason}
                onChange={e => setBlockReason(e.target.value)}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowBlockModal(null)}
                className="flex-1 rounded-xl border border-white/10 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleBlockToggle(showBlockModal)}
                disabled={toggleBlock.isPending}
                className={`flex-1 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition-all shadow-lg ${
                  showBlockModal.is_blocked
                    ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                    : 'bg-red-600 hover:bg-red-700 shadow-red-600/20'
                }`}
              >
                {toggleBlock.isPending ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : (showBlockModal.is_blocked ? "Confirm Unblock" : "Confirm Block")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer View Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in overflow-y-auto">
          <div className="bg-card text-foreground w-full max-w-md max-h-[90vh] flex flex-col rounded-2xl border border-border shadow-2xl overflow-hidden my-auto">
            <div className="p-4 border-b border-border font-bold text-foreground flex justify-between items-center bg-muted/40 shrink-0">
              Customer Details
              <button onClick={() => setSelectedCustomer(null)} className="h-8 w-8 rounded-lg hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer">✕</button>
            </div>
            <div className="p-4 sm:p-6 space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-foreground truncate">{selectedCustomer.name}</h3>
                  {selectedCustomer.user_id && <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full font-bold uppercase mt-1 inline-block">Registered Web User</span>}
                </div>
                {selectedCustomer.is_blocked ? (
                  <span className="text-[10px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Blocked
                  </span>
                ) : (
                  <span className="text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Active
                  </span>
                )}
              </div>
              <div className="space-y-2.5 text-xs">
                <p className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">Email</span>
                  <span className="font-medium text-white">{selectedCustomer.email || '—'}</span>
                </p>
                <p className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">Phone</span>
                  <span className="font-mono font-medium text-white">{selectedCustomer.phone || '—'}</span>
                </p>
                <p className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">Total Orders</span>
                  <span className="font-medium text-white">{selectedCustomer.orders_count || 0}</span>
                </p>
                <p className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-slate-400">Lifetime Value</span>
                  <span className="font-bold text-emerald-400">{formatCurrency(selectedCustomer.orders_sum_grand_total ?? selectedCustomer.grand_total ?? 0)}</span>
                </p>
                {selectedCustomer.notes && (
                  <div className="border-b border-white/5 pb-2">
                    <span className="text-slate-400 block mb-1">Notes / Reason:</span>
                    <span className="font-medium text-slate-300 bg-slate-950 p-2 rounded-lg block text-[11px]">{selectedCustomer.notes}</span>
                  </div>
                )}
              </div>

              {/* Order History */}
              <div className="mt-4 border border-white/10 rounded-xl overflow-hidden bg-slate-950">
                <div className="bg-white/5 px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-white/10">
                  Transaction History
                </div>
                <div className="max-h-40 overflow-y-auto">
                  {selectedCustomer.orders?.length > 0 ? (
                    <ul className="divide-y divide-white/5">
                      {selectedCustomer.orders.map((order: any) => (
                        <li key={order.id} className="p-3 flex justify-between items-center hover:bg-white/[0.02]">
                          <div>
                            <p className="text-xs font-bold text-white hover:underline cursor-pointer">
                              {order.order_number}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {new Date(order.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold text-emerald-400">{formatCurrency(order.grand_total)}</p>
                            <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm mt-1 inline-block bg-sky-500/20 text-sky-400">
                              Web
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500 p-4 text-center">No orders found.</p>
                  )}
                </div>
              </div>

              <div className="pt-3 flex flex-col gap-2">
                <button
                  onClick={() => setShowBlockModal(selectedCustomer)}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all shadow-md ${
                    selectedCustomer.is_blocked
                      ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-600/30'
                      : 'bg-red-600/20 text-red-300 border border-red-500/30 hover:bg-red-600/30'
                  }`}
                >
                  {selectedCustomer.is_blocked ? "Unblock Customer Account" : "Block Customer Account"}
                </button>
                
                <div className="flex gap-2">
                  <button onClick={() => setSelectedCustomer(null)} className="flex-1 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/5 transition-colors text-center bg-white/5">Close Window</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
