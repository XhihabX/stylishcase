"use client";

import { useEffect, useState, useCallback } from "react";
import { authApi } from "@/lib/api/auth";
import {
  CUSTOMER_TOKEN_KEY,
  CUSTOMER_USER_KEY,
  clearCustomerSession,
  getCustomerToken,
} from "@/lib/auth-keys";
import type { User } from "@/types";

/**
 * useCustomerAuth — for use ONLY inside app/(storefront)/*
 *
 * Uses isolated localStorage keys:
 *   - "uics_customer_token"
 *   - "uics_customer_user"
 *
 * Never reads or writes the admin token keys.
 */
export function useCustomerAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getCustomerToken();
    const cached = typeof window !== "undefined" ? localStorage.getItem(CUSTOMER_USER_KEY) : null;

    if (token && cached) {
      try {
        setUser(JSON.parse(cached));
      } catch {
        localStorage.removeItem(CUSTOMER_USER_KEY);
      }
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const result = await authApi.customerLogin({ email, password });
    localStorage.setItem(CUSTOMER_TOKEN_KEY, result.token);
    localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
    window.location.href = "/account/";
  }, []);

  const register = useCallback(async (payload: any) => {
    const result = await authApi.customerRegister(payload);
    localStorage.setItem(CUSTOMER_TOKEN_KEY, result.token);
    localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
    window.location.href = "/account/";
  }, []);

  const logout = useCallback(async (redirectUrlOrEvent?: string | React.MouseEvent) => {
    clearCustomerSession();
    setUser(null);
    const redirectUrl = typeof redirectUrlOrEvent === "string" ? redirectUrlOrEvent : "/";
    window.location.href = redirectUrl;
  }, []);

  return { user, isLoading, login, register, logout };
}
