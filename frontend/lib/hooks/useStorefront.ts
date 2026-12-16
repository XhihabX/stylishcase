"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { storefrontApi } from "@/lib/api/storefront";

const STOREFRONT_CONFIG_KEY = "storefront_config";
const STOREFRONT_CATEGORIES_KEY = "storefront-categories";
const STOREFRONT_PRODUCTS_KEY = "storefront-products";

function readSessionCache<T>(key: string): T | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return undefined;
    return JSON.parse(raw) as T;
  } catch {
    return undefined;
  }
}

function writeSessionCache(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export function useStorefrontConfig() {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (queryClient.getQueryData([STOREFRONT_CONFIG_KEY])) return;
    const cached = readSessionCache<any>("sc_cache_config");
    if (cached) {
      queryClient.setQueryData([STOREFRONT_CONFIG_KEY], cached, { updatedAt: 0 });
    }
  }, [queryClient]);

  return useQuery({
    queryKey: [STOREFRONT_CONFIG_KEY],
    queryFn: async () => {
      const data = await storefrontApi.getConfig();
      writeSessionCache("sc_cache_config", data);
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 min cache (Admin saves invalidate immediately)
  });
}

export function useStorefrontCategories() {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (queryClient.getQueryData([STOREFRONT_CATEGORIES_KEY])) return;
    const cached = readSessionCache<any>("sc_cache_categories");
    if (cached) {
      queryClient.setQueryData([STOREFRONT_CATEGORIES_KEY], cached, { updatedAt: 0 });
    }
  }, [queryClient]);

  return useQuery({
    queryKey: [STOREFRONT_CATEGORIES_KEY],
    queryFn: async () => {
      const data = await storefrontApi.getCategories();
      writeSessionCache("sc_cache_categories", data);
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useStorefrontProducts(params?: { category_id?: number; category?: string; search?: string; sort?: string; min_price?: number; max_price?: number; in_stock?: boolean; page?: number; per_page?: number }) {
  return useQuery({
    queryKey: [STOREFRONT_PRODUCTS_KEY, params],
    queryFn: () => storefrontApi.getProducts(params),
    retry: 0,
    staleTime: 60 * 1000,
  });
}

export function useStorefrontProduct(slug: string) {
  return useQuery({
    queryKey: [STOREFRONT_PRODUCTS_KEY, slug],
    queryFn: () => storefrontApi.getProductDetails(slug),
    enabled: !!slug,
    retry: 0,
    staleTime: 60 * 1000,
  });
}

export function useCheckout() {
  return useMutation({
    mutationFn: (payload: any) => storefrontApi.checkout(payload),
  });
}

export function useValidateCoupon() {
  return useMutation({
    mutationFn: (payload: { code: string, cart_total: number }) => storefrontApi.validateCoupon(payload),
  });
}

export function useWishlist(enabled = true) {
  return useQuery({
    queryKey: ["storefront-wishlist"],
    queryFn: () => storefrontApi.getWishlist(),
    enabled,
    retry: 0,
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { product_id?: number; product_variant_id?: number }) => storefrontApi.toggleWishlist(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["storefront-wishlist"] });
    },
  });
}

export function useTrackOrder() {
  return useMutation({
    mutationFn: (payload: { order_number: string; phone: string }) => storefrontApi.trackOrder(payload),
  });
}

export function useSubmitReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { product_id: number; rating: number; comment: string }) =>
      storefrontApi.submitReview(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STOREFRONT_PRODUCTS_KEY] });
    },
  });
}
