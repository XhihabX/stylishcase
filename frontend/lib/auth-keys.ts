"use client";

// ── Token Key Constants — single source of truth ──────────────────────────────
// ADMIN keys are used ONLY inside app/(admin)/*
// CUSTOMER keys are used ONLY inside app/(storefront)/*
// They are NEVER the same key, so a customer login can never clobber an admin session.

export const ADMIN_TOKEN_KEY   = "uics_admin_token";
export const ADMIN_USER_KEY    = "uics_admin_user";

export const CUSTOMER_TOKEN_KEY = "uics_customer_token";
export const CUSTOMER_USER_KEY  = "uics_customer_user";

// ── Read helpers (safe for SSR / static export) ───────────────────────────────

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function getCustomerToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
}

export function clearCustomerSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  localStorage.removeItem(CUSTOMER_USER_KEY);
}
