import { apiClient, getApiBaseUrl } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types";

export interface ProductCategory {
  id: number;
  name: string;
  parent_id: number | null;
  image_url?: string | null;
  active_products_count?: number;
  parent?: ProductCategory | null;
  children?: ProductCategory[];
}

export interface ProductVariant {
  id: number;
  product_id: number;
  sku: string;
  barcode: string | null;
  size: string | null;
  color: string | null;
  attributes?: Record<string, string> | null;
  image_url?: string | null;
  price: number | null;
  effective_price?: number | null;
  discount_price?: number | null;
  cost_price: number | null;
  weight_grams: number | null;
  is_active: boolean;
  stocks?: ProductStock[];
  product?: Product;
}

export interface ProductImage {
  id: number;
  product_id: number;
  url: string;
  is_primary: boolean;
  sort_order: number;
}

export interface Product {
  id: number;
  sku_prefix: string | null;
  name: string;
  slug: string;
  category_id: number | null;
  category?: ProductCategory | null;
  product_type?: "simple" | "variant";
  brand: string | null;
  description: string | null;
  cost_price: number | null;
  base_price: number;
  discount_price?: number | null;
  tax_class: string | null;
  status: "draft" | "active" | "inactive" | "archived";
  is_pos_active?: boolean;
  is_ecom_active?: boolean;
  meta_title: string | null;
  meta_description: string | null;
  size_guide?: string | null;
  primary_image?: string | null;
  image_url?: string | null;
  variants?: ProductVariant[];
  images?: ProductImage[];
}

export interface ProductStock {
  id: number;
  product_variant_id: number;
  sku: string;
  product_name: string;
  variant_details: string;
  location: { id: number; name: string };
  quantity: number;
}

export interface ProductStockMovement {
  id: number;
  sku: string;
  product_name: string;
  type: string;
  quantity: number;
  location: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export const productsApi = {
  // Categories
  getCategories: async (): Promise<ProductCategory[]> => {
    const { data } = await apiClient.get<ApiResponse<ProductCategory[]>>("/product-categories");
    return data.data;
  },

  createCategory: async (
    payload: { name: string; parent_id?: number | null; image?: File | null } | FormData
  ): Promise<ProductCategory> => {
    if (payload instanceof FormData) {
      const { data } = await apiClient.post<ApiResponse<ProductCategory>>("/product-categories", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data.data;
    }
    const { data } = await apiClient.post<ApiResponse<ProductCategory>>("/product-categories", payload);
    return data.data;
  },

  updateCategory: async (
    id: number,
    payload: { name: string; parent_id?: number | null; image?: File | null; remove_image?: boolean } | FormData
  ): Promise<ProductCategory> => {
    if (payload instanceof FormData) {
      const { data } = await apiClient.post<ApiResponse<ProductCategory>>(`/product-categories/${id}`, payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data.data;
    }
    const { data } = await apiClient.put<ApiResponse<ProductCategory>>(`/product-categories/${id}`, payload);
    return data.data;
  },

  deleteCategory: async (id: number) => {
    const { data } = await apiClient.delete(`/product-categories/${id}`);
    return data;
  },

  // Products
  listProducts: async (params?: { search?: string; category_id?: number; status?: string;
  is_pos_active?: boolean;
  is_ecom_active?: boolean; page?: number }): Promise<PaginatedResponse<Product>> => {
    const { data } = await apiClient.get("/products", { params });
    return data;
  },

  getProduct: async (id: number): Promise<Product> => {
    const { data } = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
    return data.data;
  },

  createProduct: async (payload: Partial<Product> | FormData): Promise<Product> => {
    const { data } = await apiClient.post<ApiResponse<Product>>("/products", payload);
    return data.data;
  },

  updateProduct: async (id: number, payload: Partial<Product>): Promise<Product> => {
    const { data } = await apiClient.put<ApiResponse<Product>>(`/products/${id}`, payload);
    return data.data;
  },

  deleteProduct: async (id: number) => {
    const { data } = await apiClient.delete(`/products/${id}`);
    return data;
  },

  // Images
  uploadImage: async (productId: number, file: File, isPrimary: boolean = false): Promise<ProductImage> => {
    const formData = new FormData();
    formData.append("image", file);
    formData.append("is_primary", isPrimary ? "1" : "0");
    const { data } = await apiClient.post<ApiResponse<ProductImage>>(`/products/${productId}/images`, formData);
    return data.data;
  },

  deleteImage: async (productId: number, imageId: number) => {
    const { data } = await apiClient.delete(`/products/${productId}/images/${imageId}`);
    return data;
  },

  duplicateProduct: async (id: number) => {
    const { data } = await apiClient.post(`/products/${id}/duplicate`);
    return data;
  },

  toggleStatus: async (id: number) => {
    const { data } = await apiClient.patch(`/products/${id}/status`);
    return data;
  },

  bulkUpdateStatus: async (product_ids: number[], status: string) => {
    const { data } = await apiClient.post("/products/bulk-status", { product_ids, status });
    return data;
  },

  // Variants
  createVariant: async (payload: Partial<ProductVariant>): Promise<ProductVariant> => {
    const { data } = await apiClient.post<ApiResponse<ProductVariant>>("/product-variants", payload);
    return data.data;
  },

  updateVariant: async (id: number, payload: Partial<ProductVariant>): Promise<ProductVariant> => {
    const { data } = await apiClient.put<ApiResponse<ProductVariant>>(`/product-variants/${id}`, payload);
    return data.data;
  },

  // Stock
  listStock: async (params?: { search?: string; location_id?: number; product_variant_id?: number; page?: number }): Promise<PaginatedResponse<ProductStock>> => {
    const { data } = await apiClient.get("/product-stock", { params });
    return data;
  },

  listMovements: async (params?: { search?: string; location_id?: number; product_variant_id?: number; page?: number }): Promise<PaginatedResponse<ProductStockMovement>> => {
    const { data } = await apiClient.get("/product-stock/movements", { params });
    return data;
  },

  adjustStock: async (payload: { product_variant_id: number; location_id: number; new_quantity: number; reason: string }) => {
    const { data } = await apiClient.post("/product-stock/adjust", payload);
    return data;
  },

  bulkAdjustStock: async (payload: { location_id: number; reason: string; updates: { product_variant_id: number; new_quantity: number }[] }) => {
    const { data } = await apiClient.post("/product-stock/bulk-adjust", payload);
    return data;
  },

  transferStock: async (payload: { product_variant_id: number; from_location_id: number; to_location_id: number; quantity: number; notes?: string }) => {
    const { data } = await apiClient.post("/product-stock/transfer", payload);
    return data;
  },

  // Export / Import
  getExportUrl: () => {
    const baseUrl = getApiBaseUrl();
    return `${baseUrl}/products/export`;
  },

  importProducts: async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await apiClient.post("/products/import", formData);
    return data;
  },
};
