"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api/auth";
import {
  ADMIN_TOKEN_KEY,
  ADMIN_USER_KEY,
  clearAdminSession,
  getAdminToken,
} from "@/lib/auth-keys";
import type { User } from "@/types";

/**
 * useAdminAuth — for use ONLY inside app/(admin)/*
 *
 * Uses isolated localStorage keys:
 *   - "uics_admin_token"
 *   - "uics_admin_user"
 *
 * Never reads or writes the customer token keys.
 */
export function useAdminAuth() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getAdminToken();
    const cached = typeof window !== "undefined" ? localStorage.getItem(ADMIN_USER_KEY) : null;

    if (token && cached) {
      try {
        setUser(JSON.parse(cached));
      } catch {
        localStorage.removeItem(ADMIN_USER_KEY);
      }
      // Refresh user from API in background
      authApi
        .me()
        .then((u) => {
          setUser(u);
          localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(u));
        })
        .catch((err) => {
          // Only clear on confirmed 401 — network blips must NOT log admin out
          if (err?.response?.status === 401) {
            clearAdminSession();
            setUser(null);
          }
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.adminLogin({ email, password });
    localStorage.setItem(ADMIN_TOKEN_KEY, result.token);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
    window.location.href = "/adminportal/superadmin/dashboard/";
  }, []);

  const logout = useCallback(async (redirectUrlOrEvent?: string | React.MouseEvent) => {
    try { await authApi.logout(); } catch { /* ignore — clear local state anyway */ }
    clearAdminSession();
    setUser(null);
    const redirectUrl = typeof redirectUrlOrEvent === "string"
      ? redirectUrlOrEvent
      : "/adminportal/superadmin/login/";
    window.location.href = redirectUrl;
  }, []);

  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) return false;
    if (user.is_super_admin) return true;
    if (user.permissions?.includes("*")) return true;
    return user.permissions?.includes(permission) ?? false;
  }, [user]);

  return { user, isLoading, login, logout, hasPermission };
}
