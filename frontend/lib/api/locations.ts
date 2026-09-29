import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types";

export interface Location {
  id: number;
  name: string;
  type: "warehouse" | "shop" | "both";
  address?: string | null;
  phone?: string | null;
  is_active: boolean;
  is_default?: boolean;
  created_at?: string;
  updated_at?: string;
}

export const locationsApi = {
  list: async (params?: { active_only?: boolean; page?: number }): Promise<PaginatedResponse<Location>> => {
    const { data } = await apiClient.get("/locations", { params });
    return data;
  },

  listAll: async (): Promise<Location[]> => {
    const { data } = await apiClient.get<ApiResponse<Location[]>>("/locations-list");
    return data.data;
  },

  create: async (payload: Partial<Location>): Promise<Location> => {
    const { data } = await apiClient.post<ApiResponse<Location>>("/locations", payload);
    return data.data;
  },

  update: async (id: number, payload: Partial<Location>): Promise<Location> => {
    const { data } = await apiClient.put<ApiResponse<Location>>(`/locations/${id}`, payload);
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/locations/${id}`);
  },
};
