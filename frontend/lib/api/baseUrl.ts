/**
 * Stylish Case BD (UICS) — Centralized Domain-Agnostic API Base URL Resolver
 *
 * Single-Domain cPanel Architecture:
 * - Frontend: https://<your-domain> (extracted in public_html/)
 * - Backend API: https://<your-domain>/api/v1 (via public_html/api/index.php bridge)
 * - Media Storage: https://<your-domain>/storage/* (via public_html/storage/index.php bridge)
 *
 * 1. Browser runtime on any live domain:
 *    - Automatically resolves to `${window.location.origin}/api/v1` (zero domain hardcoding).
 * 2. Local development (localhost / 127.0.0.1):
 *    - Targets NEXT_PUBLIC_API_URL or http://localhost:8000/api/v1.
 * 3. Static build-time prerendering:
 *    - Uses NEXT_PUBLIC_API_URL (or NEXT_PUBLIC_SITE_URL + '/api/v1').
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");

export const PRODUCTION_API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (SITE_URL ? `${SITE_URL}/api/v1` : "http://localhost:8000/api/v1");

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname.endsWith(".local");

    if (isLocalhost) {
      return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
    }

    // Domain-agnostic live production resolver:
    return `${window.location.origin}/api/v1`;
  }

  return PRODUCTION_API_URL;
}
