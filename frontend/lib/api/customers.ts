import { apiClient } from "./client";
import type { PaginatedResponse, ApiResponse } from "@/types";
import type { Order } from "./orders";

export interface Customer {
  id: number;
  user_id: number | null;
  name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
  is_blocked?: boolean;
  orders_count?: number;
  orders_sum_grand_total?: number;
  grand_total?: number;
  lifetime_value?: number;
  orders?: Order[];
  addresses?: any[];
}

export const customersApi = {
  getCustomers: async (params?: { search?: string; page?: number; source?: string; start_date?: string; end_date?: string }): Promise<PaginatedResponse<Customer>> => {
    const { data } = await apiClient.get("/customers", { params });
    return data;
  },

  getCustomer: async (id: number): Promise<Customer> => {
    const { data } = await apiClient.get<ApiResponse<Customer>>(`/customers/${id}`);
    return data.data;
  },

  createCustomer: async (payload: Partial<Customer>): Promise<Customer> => {
    const { data } = await apiClient.post<ApiResponse<Customer>>("/customers", payload);
    return data.data;
  },

  updateCustomer: async (id: number, payload: Partial<Customer>): Promise<Customer> => {
    const { data } = await apiClient.put<ApiResponse<Customer>>(`/customers/${id}`, payload);
    return data.data;
  },

  toggleBlockCustomer: async (id: number, is_blocked: boolean, notes?: string): Promise<Customer> => {
    const { data } = await apiClient.patch<ApiResponse<Customer>>(`/customers/${id}/toggle-block`, { is_blocked, notes });
    return data.data;
  }
};
