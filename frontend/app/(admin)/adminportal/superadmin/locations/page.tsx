"use client";

import { useState } from "react";
import { useLocations, useCreateLocation } from "@/lib/hooks/useLocations";
import { MapPin, Plus, Building2, Store, Loader2, X, CheckCircle2, Check } from "lucide-react";

export default function LocationsPage() {
  const { data, isLoading, refetch } = useLocations();
  const createLocation = useCreateLocation();

  const [isAddingInline, setIsAddingInline] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "warehouse" as "warehouse" | "shop" | "both",
    address: "",
    phone: "",
  });
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleInlineAddSubmit = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    if (!formData.name.trim()) {
      setErrorMsg("Location name is required.");
      return;
    }

    try {
      await createLocation.mutateAsync(formData);
      setSuccessMsg("Location added successfully!");
      setIsAddingInline(false);
      setFormData({ name: "", type: "warehouse", address: "", phone: "" });
      refetch();
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to add location.");
    }
  };

  const locationsList = data?.data || [];
  const inputStyle = "w-full rounded-lg border border-border/80 bg-background/80 px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary";

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto pb-12">
      {/* ── Glass Header Bar ── */}
      <div className="admin-glass-header flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 border border-indigo-400/30 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
            <MapPin className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              Locations Directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-medium">Fast Excel-Style Inline Entry System — Warehouses, Outlets, Facilities</p>
          </div>
        </div>

        <button
          onClick={() => setIsAddingInline(!isAddingInline)}
          className="admin-btn-primary"
        >
          <Plus className="h-4 w-4" /> {isAddingInline ? "Close Excel Entry" : "+ Quick Add Location (Excel Row)"}
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {successMsg}
        </div>
      )}

      {/* Table */}
      <div className="admin-glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border/60 bg-accent/40 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                <th className="px-4 py-3 min-w-[200px]">Location Name</th>
                <th className="px-4 py-3 min-w-[130px]">Type</th>
                <th className="px-4 py-3 min-w-[140px]">Phone</th>
                <th className="px-4 py-3 min-w-[200px]">Address</th>
                <th className="px-4 py-3 min-w-[120px] text-right">Excel Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40 font-medium">
              {/* ── EXCEL QUICK-ADD ENTRY ROW ── */}
              {(isAddingInline || (!isLoading && locationsList.length === 0)) && (
                <tr className="bg-emerald-500/10 border-b-2 border-emerald-500/30">
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="Location Name *"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      onKeyDown={e => e.key === "Enter" && handleInlineAddSubmit()}
                      className={inputStyle}
                      autoFocus
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      value={formData.type}
                      onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                      className={inputStyle}
                    >
                      <option value="warehouse">Warehouse</option>
                      <option value="shop">Shop / Outlet</option>
                      <option value="both">Both (Warehouse & Shop)</option>
                    </select>
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="Phone Number"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <input
                      type="text"
                      placeholder="Full Address"
                      value={formData.address}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                      onKeyDown={e => e.key === "Enter" && handleInlineAddSubmit()}
                      className={inputStyle}
                    />
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={handleInlineAddSubmit}
                        disabled={createLocation.isPending}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-md disabled:opacity-50"
                        title="Save Location Row (Enter)"
                      >
                        {createLocation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                        Save Row
                      </button>
                      <button
                        onClick={() => setIsAddingInline(false)}
                        className="p-1.5 rounded-lg bg-accent text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {errorMsg && <p className="text-[10px] text-red-400 mt-1 font-bold">{errorMsg}</p>}
                  </td>
                </tr>
              )}

              {isLoading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i}><td colSpan={5} className="px-4 py-4"><div className="h-6 rounded bg-muted/40 animate-pulse" /></td></tr>
                ))
              ) : locationsList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-muted-foreground">
                    No locations configured yet. Use the green Excel entry row above to add your first location!
                  </td>
                </tr>
              ) : (
                locationsList.map((loc) => (
                  <tr key={loc.id} className="hover:bg-accent/20 transition-colors">
                    <td className="px-4 py-3 font-bold text-foreground">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                          {loc.type === "shop" ? (
                            <Store className="w-3.5 h-3.5 text-primary" />
                          ) : (
                            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                          )}
                        </div>
                        <div>
                          <span>{loc.name}</span>
                          {loc.is_default && (
                            <span className="ml-2 text-[10px] text-primary font-bold uppercase tracking-wider bg-primary/10 px-1.5 py-0.5 rounded">Default HQ</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground capitalize">{loc.type}</td>
                    <td className="px-4 py-3 text-muted-foreground font-mono">{loc.phone || "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{loc.address || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        loc.is_active
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                          : "bg-red-500/10 text-red-400 border border-red-500/30"
                      }`}>
                        {loc.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
