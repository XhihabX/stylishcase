"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCoupons, useCreateCoupon, useUpdateCoupon, useDeleteCoupon } from "@/lib/hooks/useCoupons";
import type { Coupon } from "@/lib/api/coupons";
import { useAuth } from "@/lib/hooks/useAuth";
import { useAdminFeedback } from "@/components/admin/AdminFeedbackProvider";
import { adminClient } from "@/lib/api/adminClient";
import { formatCurrency } from "@/lib/utils";
import { Ticket, Plus, Edit2, Trash2, X, Loader2, Calendar, Sparkles, PackagePlus, Save, Check } from "lucide-react";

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

interface ComboRule {
  product_id: number;
  addon_ids: number[];
}

interface ComboOfferConfig {
  enabled: boolean;
  auto_fallback: boolean;
  title: string;
  subtitle: string;
  default_product_ids: number[];
  product_rules: ComboRule[];
}

const DEFAULT_COMBO_CONFIG: ComboOfferConfig = {
  enabled: true,
  auto_fallback: true,
  title: "একসাথে অর্ডার করুন — ডেলিভারি চার্জ একবারই!",
  subtitle: "",
  default_product_ids: [],
  product_rules: [],
};

function ComboOffersManager() {
  const { toast } = useAdminFeedback();
  const qc = useQueryClient();

  const { data: settingsData, isLoading: loadingSettings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await adminClient.get("/settings");
      return res.data.data;
    },
  });

  const { data: productsList, isLoading: loadingProducts } = useQuery({
    queryKey: ["admin-combo-products"],
    queryFn: async () => {
      const res = await adminClient.get("/products", { params: { per_page: 100 } });
      return (res.data.data || []) as Array<{ id: number; name: string; base_price: number; discount_price?: number; category?: { name: string } }>;
    },
  });

  const [config, setConfig] = useState<ComboOfferConfig>(DEFAULT_COMBO_CONFIG);
  const [saving, setSaving] = useState(false);
  const [newRuleProductId, setNewRuleProductId] = useState<string>("");
  const [newRuleAddons, setNewRuleAddons] = useState<number[]>([]);

  useEffect(() => {
    const raw = settingsData?.marketing?.combo_offers;
    if (!raw) return;
    try {
      const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (parsed && typeof parsed === "object") {
        setConfig({
          enabled: parsed.enabled !== false,
          auto_fallback: parsed.auto_fallback !== false,
          title: parsed.title ?? DEFAULT_COMBO_CONFIG.title,
          subtitle: parsed.subtitle ?? "",
          default_product_ids: Array.isArray(parsed.default_product_ids) ? parsed.default_product_ids.map(Number) : [],
          product_rules: Array.isArray(parsed.product_rules) ? parsed.product_rules : [],
        });
      }
    } catch {}
  }, [settingsData]);

  const products = productsList || [];
  const productMap = new Map(products.map((p) => [p.id, p]));

  const toggleDefaultAddon = (id: number) => {
    setConfig((prev) => {
      const exists = prev.default_product_ids.includes(id);
      if (exists) {
        return { ...prev, default_product_ids: prev.default_product_ids.filter((x) => x !== id) };
      }
      if (prev.default_product_ids.length >= 3) {
        toast.info("Select up to 3 global combo add-on products.");
        return prev;
      }
      return { ...prev, default_product_ids: [...prev.default_product_ids, id] };
    });
  };

  const toggleNewRuleAddon = (id: number) => {
    setNewRuleAddons((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  };

  const handleAddRule = () => {
    const mainId = Number(newRuleProductId);
    if (!mainId || newRuleAddons.length === 0) {
      toast.error("Select a main product and at least 1 combo add-on product.");
      return;
    }
    const cleanAddons = newRuleAddons.filter((id) => id !== mainId);
    if (cleanAddons.length === 0) {
      toast.error("Combo add-ons must be different from the main product.");
      return;
    }
    setConfig((prev) => {
      const filtered = prev.product_rules.filter((r) => Number(r.product_id) !== mainId);
      return { ...prev, product_rules: [...filtered, { product_id: mainId, addon_ids: cleanAddons }] };
    });
    setNewRuleProductId("");
    setNewRuleAddons([]);
    toast.success("Combo pair added — click Save Combo Settings to publish!");
  };

  const handleRemoveRule = (productId: number) => {
    setConfig((prev) => ({
      ...prev,
      product_rules: prev.product_rules.filter((r) => Number(r.product_id) !== productId),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminClient.post("/settings/marketing", {
        settings: {
          combo_offers: {
            value: JSON.stringify(config),
            is_encrypted: false,
          },
        },
      });
      qc.invalidateQueries({ queryKey: ["settings"] });
      qc.invalidateQueries({ queryKey: ["storefront-products"] });
      toast.success("Combo Offers saved & live on all product pages!");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to save Combo Offers.");
    } finally {
      setSaving(false);
    }
  };

  const fc = "w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/50";

  if (loadingSettings || loadingProducts) {
    return (
      <div className="admin-card p-10 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading Combo Offer settings...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Global Enable & Copy Controls */}
      <div className="admin-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-500" />
              <span>Combo Offer Display Settings (কম্বো অফার)</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Control the &ldquo;Frequently Bought Together&rdquo; combo box shown on Product Detail Pages.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-all shadow-lg shadow-primary/20 cursor-pointer shrink-0"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Combo Settings</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-accent/20 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-foreground">Enable Combo Offers</p>
              <p className="text-xs text-muted-foreground">Show combo box on product pages</p>
            </div>
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
              className="h-4 w-4 rounded accent-primary"
            />
          </label>

          <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border bg-accent/20 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-foreground">Smart Auto-Fallback</p>
              <p className="text-xs text-muted-foreground">Auto-suggest other categories if no custom pair set</p>
            </div>
            <input
              type="checkbox"
              checked={config.auto_fallback}
              onChange={(e) => setConfig({ ...config, auto_fallback: e.target.checked })}
              className="h-4 w-4 rounded accent-primary"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Combo Heading (Bangla or English)</label>
            <input
              className={fc}
              value={config.title}
              onChange={(e) => setConfig({ ...config, title: e.target.value })}
              placeholder="একসাথে অর্ডার করুন — ডেলিভারি চার্জ একবারই!"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Custom Subtitle (optional — leave blank for auto delivery-savings text)</label>
            <input
              className={fc}
              value={config.subtitle}
              onChange={(e) => setConfig({ ...config, subtitle: e.target.value })}
              placeholder="e.g. কভারের সাথে লেন্স প্রটেক্টর বা চার্জার নিন একসাথে..."
            />
          </div>
        </div>
      </div>

      {/* Global Default Combo Add-On Products */}
      <div className="admin-card p-5 space-y-3.5">
        <div>
          <h3 className="text-sm font-bold text-foreground">Global Combo Add-on Products (Up to 3)</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            These products will be suggested as combo add-ons on every product page (unless a custom product pair below overrides them).
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
          {products.map((p) => {
            const selected = config.default_product_ids.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleDefaultAddon(p.id)}
                className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  selected
                    ? "border-emerald-500 bg-emerald-500/10 text-foreground"
                    : "border-border bg-accent/15 hover:bg-accent/30 text-muted-foreground"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{p.name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {p.category?.name || "Product"} · {formatCurrency(p.discount_price || p.base_price)}
                  </p>
                </div>
                <span className={`h-5 w-5 rounded-md flex items-center justify-center shrink-0 ${selected ? "bg-emerald-500 text-white" : "border border-border"}`}>
                  {selected && <Check className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Product-Specific Custom Combo Pairs */}
      <div className="admin-card p-5 space-y-4">
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <PackagePlus className="h-4 w-4 text-primary" />
            <span>Product-Specific Combo Pairs (Custom Rules)</span>
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Example: When a customer opens a specific Samsung Case, show a specific Lens Protector &amp; Fast Charger as its combo!
          </p>
        </div>

        <div className="p-4 rounded-xl border border-border bg-accent/15 space-y-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">1. Choose Main Product</label>
            <select
              className={fc}
              value={newRuleProductId}
              onChange={(e) => {
                setNewRuleProductId(e.target.value);
                setNewRuleAddons([]);
              }}
            >
              <option value="">-- Select main product --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {newRuleProductId && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">2. Choose 1–3 Combo Add-on Products</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {products
                  .filter((p) => String(p.id) !== newRuleProductId)
                  .map((p) => {
                    const checked = newRuleAddons.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleNewRuleAddon(p.id)}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                          checked
                            ? "border-primary bg-primary/15 text-foreground font-semibold"
                            : "border-border bg-background hover:bg-accent/40 text-muted-foreground"
                        }`}
                      >
                        <span className="truncate">{p.name}</span>
                        {checked && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                      </button>
                    );
                  })}
              </div>
              <button
                type="button"
                onClick={handleAddRule}
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Combo Pair
              </button>
            </div>
          )}
        </div>

        {config.product_rules.length > 0 && (
          <div className="space-y-2">
            {config.product_rules.map((rule) => {
              const mainProd = productMap.get(Number(rule.product_id));
              return (
                <div
                  key={rule.product_id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-border bg-background"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground truncate">
                      Main: {mainProd?.name || `Product #${rule.product_id}`}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Combo Add-ons:{" "}
                      {rule.addon_ids
                        .map((id) => productMap.get(Number(id))?.name || `#${id}`)
                        .join(" + ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveRule(Number(rule.product_id))}
                    className="self-end sm:self-center p-1.5 text-muted-foreground hover:text-red-400 transition-colors cursor-pointer"
                    title="Remove combo pair"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PromoCodesPage() {
  const { data: coupons, isLoading } = useCoupons();
  const deleteCoupon = useDeleteCoupon();
  const { hasPermission } = useAuth();
  const { toast, confirm: confirmAction } = useAdminFeedback();

  const [activeTab, setActiveTab] = useState<"coupons" | "combos">("coupons");
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Coupons &amp; Combo Offers</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage storefront discount codes and dynamic product-page combo offers
          </p>
        </div>
        {activeTab === "coupons" && (hasPermission("ecommerce.coupons.manage") || hasPermission("settings.manage")) && (
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" /> New Promo Code
          </button>
        )}
      </div>

      {/* Tab Bar: Coupons | Combo Offers */}
      <div className="flex items-center gap-2 border-b border-border pb-2 overflow-x-auto [scrollbar-width:none]">
        <button
          type="button"
          onClick={() => setActiveTab("coupons")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "coupons"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-accent/40"
          }`}
        >
          <Ticket className="h-4 w-4" />
          <span>Promo Codes / Coupons</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("combos")}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === "combos"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground hover:bg-accent/40"
          }`}
        >
          <PackagePlus className="h-4 w-4" />
          <span>Combo Offers (কম্বো অফার)</span>
        </button>
      </div>

      {activeTab === "combos" ? (
        <ComboOffersManager />
      ) : (
        <div className="admin-card overflow-hidden">
        {/* Mobile Coupon Cards */}
        <div className="md:hidden divide-y divide-border/60">
          {isLoading ? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-4"><div className="h-14 rounded-xl bg-muted/40 animate-pulse" /></div>
            ))
          ) : !coupons?.length ? (
            <div className="p-10 text-center text-sm text-muted-foreground">
              <Ticket className="h-8 w-8 text-primary/30 mx-auto mb-2" />
              No promo codes defined yet.
            </div>
          ) : (
            coupons.map((coupon) => {
              const now = new Date();
              const expired = coupon.expires_at ? new Date(coupon.expires_at) < now : false;
              const limitReached = coupon.usage_limit !== null && coupon.usage_count >= coupon.usage_limit;
              const active = coupon.is_active && !expired && !limitReached;
              return (
                <div key={`m-${coupon.id}`} className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-extrabold text-sm text-primary">{coupon.code}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      active ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-rose-500/15 text-rose-500"
                    }`}>
                      {active ? "Active" : expired ? "Expired" : "Inactive"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-bold text-foreground">
                      {coupon.type === "percentage" ? `${coupon.value}% OFF` : `৳${coupon.value} OFF`}
                    </span>
                    <span>Used: {coupon.usage_count}{coupon.usage_limit ? ` / ${coupon.usage_limit}` : ""}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditing(coupon)}
                      className="h-9 rounded-xl bg-accent text-foreground border border-border text-xs font-bold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCoupon.mutate(coupon.id)}
                      className="h-9 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25 text-xs font-bold cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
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
      )}

      {showCreate && <CouponDialog onClose={() => setShowCreate(false)} />}
      {editing && <CouponDialog coupon={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
