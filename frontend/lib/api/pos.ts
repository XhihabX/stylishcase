import { adminClient } from "./adminClient";
import type { ApiResponse } from "@/types";
import type { ProductVariant } from "./products";

export interface CashRegisterSession {
  id: number;
  location_id: number;
  terminal_name: string;
  opened_by: number;
  opening_balance: number;
  closing_balance_expected: number;
  closing_balance_counted: number | null;
  status: "open" | "closed";
  opened_at: string;
  closed_at: string | null;
}

export const posApi = {
  getCurrentSession: async (): Promise<CashRegisterSession | null> => {
    const { data } = await adminClient.get<ApiResponse<CashRegisterSession | null>>("/pos/session");
    return data.data;
  },

  openSession: async (payload: { location_id: number; terminal_name: string; opening_balance: number }): Promise<CashRegisterSession> => {
    const { data } = await adminClient.post<ApiResponse<CashRegisterSession>>("/pos/session/open", payload);
    return data.data;
  },

  closeSession: async (id: number, payload: { closing_balance_counted: number }): Promise<CashRegisterSession> => {
    const { data } = await adminClient.post<ApiResponse<CashRegisterSession>>(`/pos/session/${id}/close`, payload);
    return data.data;
  },

  searchVariants: async (query: string): Promise<ProductVariant[]> => {
    if (!query) return [];
    const { data } = await adminClient.get<ApiResponse<ProductVariant[]>>("/pos/variants/search", { params: { q: query } });
    return data.data;
  },

  checkout: async (payload: { items: { variant_id: number; quantity: number }[]; payment_method: string; discount_total?: number }): Promise<any> => {
    const { data } = await adminClient.post<ApiResponse<any>>("/pos/checkout", payload);
    return data.data;
  }
};
