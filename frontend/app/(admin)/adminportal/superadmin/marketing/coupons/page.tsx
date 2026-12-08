"use client";

import { useState } from "react";
import { useCoupons, useCreateCoupon, useUpdateCoupon, useDeleteCoupon } from "@/lib/hooks/useCoupons";
import type { Coupon } from "@/lib/api/coupons";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { formatCurrency } from "@/lib/utils";
import { Ticket, Plus, Edit2, Trash2, X, Loader2, Calendar } from "lucide-react";

function CouponDialog({ coupon, onClose }: { coupon?: Coupon, onClose: () => void }) {
  const create = useCreateCoupon();
  const update = useUpdateCoupon(coupon?.id ?? 0);
  
  const [form, setForm] = useState({
    code: coupon?.code || "",
    type: coupon?.type || "percentage",
    value: coupon?.value?.toString() || "",
    min_order_amount: coupon?.min_order_amount?.toString() || "",
    usage_limit: coupon?.usage_limit?.toString() || "",
    starts_at: coupon?.starts_at ? new Date(coupon.starts_at).toISOString().slice(0, 16) : "",
    expires_at: coupon?.expires_at ? new Date(coupon.expires_at).toISOString().slice(0, 16) : "",
    is_active: coupon ? coupon.is_active : true,
  });
  const [err, setErr] = useState<string | null>(null);

  const isPending = create.isPending || update.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!form.code.trim() || !form.value) return;

    try {
      const payload = {
        code: form.code.toUpperCase(),
        type: form.type as any,
        value: Number(form.value),
        min_order_amount: form.min_order_amount ? Number(form.min_order_amount) : 0,
        usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
        starts_at: form.starts_at ? new Date(form.starts_at).toISOString() : null,
        expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
        is_active: form.is_active,
      };

      if (coupon) {
        await update.mutateAsync(payload);
      } else {
        await create.mutateAsync(payload);
      }
      onClose();
    } catch (e: any) {
      setErr(e.response?.data?.message || "Operation failed.");
    }
  };

  const fc = "w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md admin-card animate-fade-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border sticky top-0 bg-background/80 backdrop-blur-sm z-10">
          <h2 className="text-base font-semibold text-foreground">
            {coupon ? "Edit Promo Code" : "New Promo Code"}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent transition-colors"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {err && <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">{err}</div>}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Code *</label>
              <input className={`${fc} uppercase`} placeholder="SUMMER24" value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Discount Type</label>
              <select className={fc} value={form.type} onChange={e => setForm({...form, type: e.target.value as any})}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (BDT)</option>
              </select>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Discount Value *</label>
              <input type="number" step="0.01" className={fc} placeholder={form.type === 'percentage' ? "10" : "500"} value={form.value} onChange={e => setForm({...form, value: e.target.value})} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Min. Order Amount (BDT)</label>
              <input type="number" step="0.01" className={fc} placeholder="e.g. 2000" value={form.min_order_amount} onChange={e => setForm({...form, min_order_amount: e.target.value})} />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Total Usage Limit</label>
              <input type="number" className={fc} placeholder="e.g. 100 uses" value={form.usage_limit} onChange={e => setForm({...form, usage_limit: e.target.value})} />
            </div>
            
            <div className="col-span-1 sm:col-span-2 pt-2 border-t border-border/50">
              <p className="text-xs font-semibold text-foreground mb-3 flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Scheduling (Optional)</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Starts At</label>
                  <input type="datetime-local" className={fc} value={form.starts_at} onChange={e => setForm({...form, starts_at: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Expires At</label>
                  <input type="datetime-local" className={fc} value={form.expires_at} onChange={e => setForm({...form, expires_at: e.target.value})} />
                </div>
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 pt-2">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} className="rounded border-border text-primary focus:ring-primary/50" />
            <span className="text-sm font-medium text-foreground">Active and ready to use</span>
          </label>

          <div className="flex gap-3 pt-4 border-t border-border/50">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors">Cancel</button>
            <button type="submit" disabled={isPending} className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Promo Code"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function PromoCodesPage() {
  const { data: coupons, isLoading } = useCoupons();
  const deleteCoupon = useDeleteCoupon();
  const { hasPermission } = useAuth();
  const { toast, confirm: confirmAction } = useAdminFeedback();
  
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Promo Codes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage discount codes for the storefront</p>
        </div>
        {hasPermission("settings.manage") && (
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4" /> New Promo Code
          </button>
        )}
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-accent/20">
              <th className="px-5 py-3.5 font-medium text-muted-foreground">Code</th>
              <th className="px-5 py-3.5 font-medium text-muted-foreground">Discount</th>
              <th className="px-5 py-3.5 font-medium text-muted-foreground">Usage</th>
              <th className="px-5 py-3.5 font-medium text-muted-foreground">Validity</th>
              <th className="px-5 py-3.5 font-medium text-muted-foreground">Status</th>
              <th className="px-5 py-3.5 font-medium text-muted-foreground text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {isLoading ? (
              [...Array(3)].map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-5 py-4"><div className="h-8 rounded-lg bg-muted/50 animate-pulse" /></td></tr>
              ))
            ) : !coupons?.length ? (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center text-muted-foreground">
                  <Ticket className="h-10 w-10 text-primary/30 mx-auto mb-3" />
                  No promo codes defined yet.
                </td>
              </tr>
            ) : (
              coupons.map(coupon => {
                const now = new Date();
                const expired = coupon.expires_at ? new Date(coupon.expires_at) < now : false;
                const limitReached = coupon.usage_limit !== null && coupon.usage_count >= coupon.usage_limit;
                const active = coupon.is_active && !expired && !limitReached;

                return (
                  <tr key={coupon.id} className="hover:bg-accent/30 transition-colors">
                    <td className="px-5 py-4">
                      <span className="font-mono font-bold text-foreground bg-accent/30 px-2 py-1 rounded">{coupon.code}</span>
                      {coupon.min_order_amount > 0 && <p className="text-[10px] text-muted-foreground mt-1">Min: {formatCurrency(coupon.min_order_amount)}</p>}
                    </td>
                    <td className="px-5 py-4 font-semibold text-emerald-500">
                      {coupon.type === 'percentage' ? `${coupon.value}% OFF` : `${formatCurrency(coupon.value)} OFF`}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      {coupon.usage_count} {coupon.usage_limit ? `/ ${coupon.usage_limit}` : 'uses'}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted-foreground">
                      {coupon.starts_at ? new Date(coupon.starts_at).toLocaleDateString() : 'Always'} - {coupon.expires_at ? new Date(coupon.expires_at).toLocaleDateString() : 'Forever'}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        active ? "bg-emerald-500/10 text-emerald-500" : 
                        expired ? "bg-rose-500/10 text-rose-500" : 
                        limitReached ? "bg-amber-500/10 text-amber-500" : "bg-zinc-500/10 text-zinc-500"
                      }`}>
                        {active ? "Active" : expired ? "Expired" : limitReached ? "Depleted" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      {hasPermission("settings.manage") && (
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => setEditing(coupon)} className="p-1.5 text-muted-foreground hover:text-primary transition-colors"><Edit2 className="h-4 w-4" /></button>
                          <button
                            onClick={async () => {
                              const ok = await confirmAction({
                                title: "Delete Promo Code",
                                message: `Delete promo code "${coupon.code}"?`,
                                confirmText: "Delete",
                                destructive: true,
                              });
                              if (ok) {
                                deleteCoupon.mutate(coupon.id);
                                toast.success(`Promo code "${coupon.code}" deleted.`);
                              }
                            }}
                            className="p-1.5 text-muted-foreground hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      {showCreate && <CouponDialog onClose={() => setShowCreate(false)} />}
      {editing && <CouponDialog coupon={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
