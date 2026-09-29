import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types";

export interface Material {
  id: number;
  sku: string;
  name: string;
  unit_of_measure: "m" | "yard" | "kg" | "g" | "pcs" | "roll" | "litre" | "pack";
  reorder_level: number;
  standard_cost: number;
  image_path: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  category: { id: number; name: string } | null;
  total_stock?: number;
  is_low_stock?: boolean;
  stock_by_location?: { location_id: number; location_name: string; quantity: number }[];
}

export interface MaterialCategory {
  id: number;
  name: string;
  parent_id: number | null;
  parent: { id: number; name: string } | null;
  children_count: number;
}

export interface StockMovement {
  id: number;
  material_id: number;
  location_id: number;
  type: string;
  quantity: number;
  notes: string | null;
  reference_type: string | null;
  reference_id: number | null;
  created_by: number | null;
  created_at: string;
}

export interface CreateMaterialPayload {
  sku: string;
  name: string;
  category_id?: number;
  unit_of_measure: string;
  reorder_level?: number;
  standard_cost?: number;
  notes?: string;
}

export interface AdjustStockPayload {
  location_id: number;
  adjustment: number;
  reason: string;
}

export const materialsApi = {
  list: async (params?: {
    search?: string;
    category_id?: number;
    low_stock?: string;
    page?: number;
    per_page?: number;
  }): Promise<PaginatedResponse<Material>> => {
    const { data } = await apiClient.get("/materials", { params });
    return data;
  },

  get: async (id: number): Promise<Material> => {
    const { data } = await apiClient.get<ApiResponse<Material>>(
      `/materials/${id}`
    );
    return data.data;
  },

  create: async (payload: CreateMaterialPayload): Promise<Material> => {
    const { data } = await apiClient.post<ApiResponse<Material>>(
      "/materials",
      payload
    );
    return data.data;
  },

  update: async (
    id: number,
    payload: Partial<CreateMaterialPayload & { is_active: boolean }>
  ): Promise<Material> => {
    const { data } = await apiClient.put<ApiResponse<Material>>(
      `/materials/${id}`,
      payload
    );
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/materials/${id}`);
  },

  getStock: async (id: number) => {
    const { data } = await apiClient.get(`/materials/${id}/stock`);
    return data.data;
  },

  getMovements: async (
    id: number,
    params?: { location_id?: number; type?: string; page?: number }
  ) => {
    const { data } = await apiClient.get(`/materials/${id}/movements`, {
      params,
    });
    return data;
  },

  adjustStock: async (id: number, payload: AdjustStockPayload) => {
    const { data } = await apiClient.post(
      `/materials/${id}/adjust-stock`,
      payload
    );
    return data;
  },

  // Categories
  getCategories: async (): Promise<MaterialCategory[]> => {
    const { data } = await apiClient.get<ApiResponse<MaterialCategory[]>>(
      "/material-categories"
    );
    return data.data;
  },

  createCategory: async (payload: {
    name: string;
    parent_id?: number | null;
  }): Promise<MaterialCategory> => {
    const { data } = await apiClient.post<ApiResponse<MaterialCategory>>(
      "/material-categories",
      payload
    );
    return data.data;
  },

  updateCategory: async (
    id: number,
    payload: { name?: string; parent_id?: number | null }
  ): Promise<MaterialCategory> => {
    const { data } = await apiClient.put<ApiResponse<MaterialCategory>>(
      `/material-categories/${id}`,
      payload
    );
    return data.data;
  },

  deleteCategory: async (id: number): Promise<void> => {
    await apiClient.delete(`/material-categories/${id}`);
  },
};
