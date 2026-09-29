import { apiClient } from "./client";
import type { ApiResponse } from "@/types";

export interface Coupon {
  id: number;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  min_order_amount: number;
  usage_limit: number | null;
  usage_count: number;
  starts_at: string | null;
  expires_at: string | null;
  is_active: boolean;
}

export const couponsApi = {
  getCoupons: async (): Promise<Coupon[]> => {
    const { data } = await apiClient.get<ApiResponse<Coupon[]>>("/coupons");
    return data.data;
  },

  createCoupon: async (payload: Partial<Coupon>): Promise<Coupon> => {
    const { data } = await apiClient.post<ApiResponse<Coupon>>("/coupons", payload);
    return data.data;
  },

  updateCoupon: async (id: number, payload: Partial<Coupon>): Promise<Coupon> => {
    const { data } = await apiClient.put<ApiResponse<Coupon>>(`/coupons/${id}`, payload);
    return data.data;
  },

  deleteCoupon: async (id: number): Promise<void> => {
    await apiClient.delete(`/coupons/${id}`);
  }
};
