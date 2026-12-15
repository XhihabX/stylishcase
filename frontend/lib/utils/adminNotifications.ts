"use client";

export interface LatestOrderAlertMeta {
  id: number;
  order_number: string;
  customer_name: string;
  grand_total: number;
  created_at?: string | null;
}

export interface NotificationReadSnapshot {
  count: number;
  latestOrderId?: number | null;
  readAt: number;
}

export type NotificationReadMap = Record<string, NotificationReadSnapshot>;

const READ_MAP_KEY = "stylishcase_read_notifs_v2";
const LEGACY_DISMISSED_KEY = "stylishcase_dismissed_notifs";
export const NOTIFS_SYNC_EVENT = "stylishcase:notifs-updated";

export function loadReadNotifMap(): NotificationReadMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(READ_MAP_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as NotificationReadMap;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

export function saveReadNotifMap(map: NotificationReadMap): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(READ_MAP_KEY, JSON.stringify(map));
    localStorage.removeItem(LEGACY_DISMISSED_KEY);
    window.dispatchEvent(new CustomEvent(NOTIFS_SYNC_EVENT));
  } catch {
    // ignore
  }
}

/**
 * Returns true if a notification has already been read AND nothing newer has arrived since.
 * Automatically reappears if a brand-new order arrives (higher latestOrderId) or the alert count increases.
 */
export function isNotificationRead(
  notif: { id: string; count: number },
  readMap: NotificationReadMap,
  latestOrder?: LatestOrderAlertMeta | null
): boolean {
  const snap = readMap[notif.id];
  if (!snap) return false;

  // For pending orders, reappear immediately if a newer order ID arrived or pending count grew
  if (notif.id === "pending_orders" && latestOrder?.id) {
    if (!snap.latestOrderId || latestOrder.id > snap.latestOrderId) {
      return false;
    }
  }

  if (notif.count > snap.count) {
    return false;
  }

  return true;
}

export function markNotificationRead(
  notif: { id: string; count: number },
  latestOrder?: LatestOrderAlertMeta | null
): NotificationReadMap {
  const map = loadReadNotifMap();
  map[notif.id] = {
    count: notif.count,
    latestOrderId: notif.id === "pending_orders" ? (latestOrder?.id ?? null) : null,
    readAt: Date.now(),
  };
  saveReadNotifMap(map);
  return map;
}

export function markAllNotificationsRead(
  notifs: Array<{ id: string; count: number }>,
  latestOrder?: LatestOrderAlertMeta | null
): NotificationReadMap {
  const map = loadReadNotifMap();
  const now = Date.now();
  for (const n of notifs) {
    map[n.id] = {
      count: n.count,
      latestOrderId: n.id === "pending_orders" ? (latestOrder?.id ?? null) : null,
      readAt: now,
    };
  }
  saveReadNotifMap(map);
  return map;
}

export function clearReadNotifications(): NotificationReadMap {
  saveReadNotifMap({});
  return {};
}

export function playAlertChime(): void {
  if (typeof window === "undefined") return;
  try {
    const soundPref = localStorage.getItem("stylishcase_notif_sound");
    if (soundPref === "false") return;
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(587.33, now); // D5
    g1.gain.setValueAtTime(0.22, now);
    g1.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc1.connect(g1);
    g1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.28);

    const osc2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(880, now + 0.12); // A5
    g2.gain.setValueAtTime(0.26, now + 0.12);
    g2.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc2.connect(g2);
    g2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.48);
  } catch {
    // Autoplay blocked until user interaction
  }
}
