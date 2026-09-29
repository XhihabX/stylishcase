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

  getProducts: async (params?: { category_id?: number; category?: string; search?: string; page?: number; per_page?: number }): Promise<PaginatedResponse<Product>> => {
    const queryParams = { per_page: 100, ...params };
    const { data } = await apiClient.get("/storefront/products", { params: queryParams });
    return data;
  },

  getProductDetails: async (slug: string): Promise<Product> => {
    const { data } = await apiClient.get<ApiResponse<Product>>(`/storefront/products/${slug}`);
    return data.data;
  },

  checkout: async (payload: any): Promise<any> => {
    const { data } = await apiClient.post("/storefront/checkout", payload);
    return data.data;
  },

  validateCoupon: async (payload: { code: string, cart_total: number }) => {
    const { data } = await apiClient.post<ApiResponse<{code: string, discount: number}>>("/storefront/validate-coupon", payload);
    return data.data;
  },

  getWishlist: async (): Promise<Product[]> => {
    const { data } = await apiClient.get<ApiResponse<Product[]>>("/storefront/wishlist");
    return data.data;
  },

  toggleWishlist: async (payload: { product_id: number }) => {
    const { data } = await apiClient.post<ApiResponse<{ status: 'added' | 'removed' }>>("/storefront/wishlist", payload);
    return data.data;
  }
};
