"use client";

/**
 * useAuth — BACKWARD COMPATIBILITY SHIM
 *
 * This file kept so existing admin components that call useAuth()
 * continue to work without changes. It simply re-exports useAdminAuth.
 *
 * For new components:
 *   - Admin portal pages → import { useAdminAuth } from "@/lib/hooks/useAdminAuth"
 *   - Storefront pages   → import { useCustomerAuth } from "@/lib/hooks/useCustomerAuth"
 *
 * ⚠️  Do NOT import this in storefront (customer) components — use useCustomerAuth instead.
 */

export { useAdminAuth as useAuth } from "@/lib/hooks/useAdminAuth";
