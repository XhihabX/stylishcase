export interface SteadfastStatusDisplay {
  label: string;
  raw: string;
  badgeClass: string;
  dotClass: string;
}

/**
 * Resolve a shipment's live Steadfast parcel status (preferring raw Steadfast API
 * `courier_response.live_status` when available, falling back to normalized `shipment.status`).
 */
export function resolveSteadfastParcelStatus(shipment: any): SteadfastStatusDisplay {
  const rawFromApi =
    shipment?.courier_response?.live_status ||
    shipment?.courier_response?.last_status_check?.delivery_status ||
    shipment?.courier_response?.last_webhook?.delivery_status ||
    shipment?.courier_response?.last_webhook?.status ||
    shipment?.status ||
    "pending";

  const raw = String(rawFromApi).trim().toLowerCase();

  switch (raw) {
    case "delivered":
    case "complete":
    case "completed":
      return {
        label: "Delivered",
        raw,
        badgeClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
        dotClass: "bg-emerald-500",
      };
    case "partial_delivered":
      return {
        label: "Partial Delivered",
        raw,
        badgeClass: "bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30",
        dotClass: "bg-teal-500",
      };
    case "delivered_approval_pending":
    case "partial_delivered_approval_pending":
      return {
        label: "Delivery Pending Approval",
        raw,
        badgeClass: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30",
        dotClass: "bg-sky-500",
      };
    case "in_transit":
    case "picked_up":
    case "pickup":
      return {
        label: raw === "picked_up" || raw === "pickup" ? "Picked Up" : "In Transit",
        raw,
        badgeClass: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
        dotClass: "bg-cyan-500",
      };
    case "hold":
    case "holding":
      return {
        label: "On Hold (Courier)",
        raw,
        badgeClass: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30",
        dotClass: "bg-orange-500",
      };
    case "in_review":
      return {
        label: "In Review",
        raw,
        badgeClass: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30",
        dotClass: "bg-indigo-500",
      };
    case "cancelled":
    case "cancelled_approval_pending":
    case "delivery_failed":
    case "failed":
      return {
        label: raw === "cancelled_approval_pending" ? "Cancel Pending" : "Cancelled / Failed",
        raw,
        badgeClass: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30",
        dotClass: "bg-rose-500",
      };
    case "returned":
    case "return_in_transit":
      return {
        label: raw === "return_in_transit" ? "Return In Transit" : "Returned",
        raw,
        badgeClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
        dotClass: "bg-amber-500",
      };
    default:
      return {
        label: raw === "pending" ? "Pending Pickup" : raw.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
        raw,
        badgeClass: "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30",
        dotClass: "bg-slate-400",
      };
  }
}

export function formatSyncTimeAgo(iso?: string | null): string {
  if (!iso) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
