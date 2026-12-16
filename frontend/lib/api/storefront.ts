import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types";
import type { Product, ProductCategory } from "./products";

export const storefrontApi = {
  getConfig: async () => {
    const { data } = await apiClient.get<ApiResponse<any>>("/storefront/config");
    return data.data;
  },

  getCategories: async (): Promise<ProductCategory[]> => {
    const { data } = await apiClient.get<ApiResponse<ProductCategory[]>>("/storefront/categories");
    return data.data;
  },

  getProducts: async (params?: { category_id?: number; category?: string; search?: string; sort?: string; min_price?: number; max_price?: number; in_stock?: boolean; page?: number; per_page?: number }): Promise<PaginatedResponse<Product>> => {
    const queryParams = { per_page: 100, ...params };
    const { data } = await apiClient.get("/storefront/products", { params: queryParams });
    return data;
  },

  getProductDetails: async (
    slug: string
  ): Promise<
    Product & {
      bundle_upsells?: Product[];
      combo_config?: { enabled?: boolean; title?: string | null; subtitle?: string | null };
    }
  > => {
    const { data } = await apiClient.get<
      ApiResponse<Product> & {
        bundle_upsells?: Product[];
        combo_config?: { enabled?: boolean; title?: string | null; subtitle?: string | null };
      }
    >(`/storefront/products/${slug}`);
    return {
      ...data.data,
      bundle_upsells: Array.isArray(data.bundle_upsells) ? data.bundle_upsells : [],
      combo_config: data.combo_config,
    };
  },

  checkout: async (payload: any): Promise<any> => {
    const { data } = await apiClient.post("/storefront/checkout", payload);
    return data?.data ? { ...data.data, merged: Boolean(data.merged) } : data?.data;
  },

  validateCoupon: async (payload: { code: string, cart_total: number }) => {
    const { data } = await apiClient.post<ApiResponse<{code: string, discount: number}>>("/storefront/validate-coupon", payload);
    return data.data;
  },

  getWishlist: async (): Promise<Product[]> => {
    const { data } = await apiClient.get<ApiResponse<Product[]>>("/storefront/wishlist");
    return data.data;
  },

  toggleWishlist: async (payload: { product_id?: number; product_variant_id?: number }) => {
    const { data } = await apiClient.post<ApiResponse<{ action?: 'added' | 'removed' }>>("/storefront/wishlist", payload);
    return data;
  },

  trackOrder: async (payload: { order_number: string; phone: string }) => {
    const { data } = await apiClient.post<ApiResponse<any>>("/storefront/track-order", payload);
    return data.data;
  },

  submitReview: async (payload: { product_id: number; rating: number; comment: string }) => {
    const { data } = await apiClient.post<ApiResponse<any>>("/storefront/reviews", payload);
    return data;
  },

  forgotPassword: async (payload: { email: string }) => {
    const { data } = await apiClient.post<ApiResponse<any>>("/storefront/forgot-password", payload);
    return data;
  },

  resetPassword: async (payload: {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
  }) => {
    const { data } = await apiClient.post<ApiResponse<any>>("/storefront/reset-password", payload);
    return data;
  },
};
