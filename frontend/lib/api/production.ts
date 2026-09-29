import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types";

export interface DailyProductionItem {
  id: number;
  entry_id: number;
  product_variant_id: number;
  quantity: number;
  unit_rate_used: number;
  line_amount: number;
  variant?: {
    id: number;
    sku: string;
    size: string | null;
    color: string | null;
  };
}

export interface DailyProductionEntry {
  id: number;
  entry_date: string;
  worker_id: number;
  product_id: number;
  cash_advance_paid: number;
  total_bill: number;
  notes: string | null;
  created_by: string | null;
  worker?: {
    id: number;
    name: string;
    salary_type: string;
  };
  product?: {
    id: number;
    name: string;
    sku_prefix: string | null;
  };
  items?: DailyProductionItem[];
}

export const productionApi = {
  listDailyEntries: async (params?: {
    worker_id?: number;
    product_id?: number;
    date_from?: string;
    date_to?: string;
    page?: number;
  }): Promise<PaginatedResponse<DailyProductionEntry>> => {
    const { data } = await apiClient.get("/daily-production", { params });
    return data;
  },

  createDailyEntry: async (payload: {
    entry_date: string;
    worker_id: number;
    product_id: number;
    unit_rate?: number;
    items: { product_variant_id: number; quantity: number }[];
    cash_advance_paid?: number;
    notes?: string;
  }): Promise<DailyProductionEntry> => {
    const { data } = await apiClient.post<ApiResponse<DailyProductionEntry>>("/daily-production", payload);
    return data.data;
  },

  getProductOutputHistory: async (
    productId: number,
    params?: { date_from?: string; date_to?: string; preset?: string }
  ): Promise<ProductOutputHistoryData> => {
    const { data } = await apiClient.get<ApiResponse<ProductOutputHistoryData>>(
      `/daily-production/product-history/${productId}`,
      { params }
    );
    return data.data;
  },
};

export interface ProductOutputBatch {
  id: number;
  entry_date: string;
  worker_id: number;
  worker_name: string;
  salary_type: string;
  total_units: number;
  total_bill: number;
  unit_cost: number;
  items: {
    id: number;
    variant?: { id: number; size: string | null; color: string | null } | null;
    quantity: number;
  }[];
  created_by: string | null;
}

export interface ProductOutputHistoryData {
  product: {
    id: number;
    name: string;
    status: string;
    sku_prefix: string | null;
  };
  date_from: string | null;
  date_to: string | null;
  total_units_produced: number;
  total_labor_cost: number;
  average_unit_labor_cost: number;
  batches: ProductOutputBatch[];
}
