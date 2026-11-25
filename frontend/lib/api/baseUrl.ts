/**
 * Stylish Case (UICS) - Centralized API Base URL Resolver
 * 
 * Domain Architecture:
 * - Single Domain (stylishcase.shop):
 *   - Frontend: https://stylishcase.shop (extracted in public_html)
 *   - Backend API: https://stylishcase.shop/api/v1 (in /home/username/stylishcase beside public_html)
 * 
 * 1. In browser runtime:
 *    - If running locally (localhost / 127.0.0.1), targets local dev backend (http://localhost:8000/api/v1).
 *    - If running on live production (stylishcase.shop), dynamically resolves to `${window.location.origin}/api/v1`.
 * 2. In SSR / Static Build export prerendering:
 *    - Targets https://stylishcase.shop/api/v1.
 */

export const PRODUCTION_API_URL = "https://stylishcase.shop/api/v1";

export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    const isLocalhost =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1" ||
      window.location.hostname.endsWith(".local");

    if (isLocalhost) {
      return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
    }

    // On production live domain (stylishcase.shop):
    return `${window.location.origin}/api/v1`;
  }

  // Server / Build time fallback
  return PRODUCTION_API_URL;
}
