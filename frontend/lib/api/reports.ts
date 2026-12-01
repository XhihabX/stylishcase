import { apiClient } from "./client";
import type { ApiResponse } from "@/types";

export const reportsApi = {
  getSales: async (params?: { start_date?: string; end_date?: string }) => {
    const { data } = await apiClient.get<ApiResponse<any>>("/reports/sales", { params });
    return data.data;
  },

  getExpensesReport: async (params?: {
    start_date?: string;
    end_date?: string;
    category_id?: number;
    payment_method?: string;
    status?: string;
  }) => {
    const { data } = await apiClient.get<ApiResponse<any>>("/reports/expenses", { params });
    return data.data;
  },

  getInventoryValuation: async () => {
    const { data } = await apiClient.get<ApiResponse<any>>("/reports/inventory-valuation");
    return data.data;
  },

  getProfitability: async (params?: { start_date?: string; end_date?: string; location_id?: number }) => {
    const { data } = await apiClient.get<ApiResponse<any>>("/reports/profitability", { params });
    return data.data;
  },

  getCashFlow: async (params?: { start_date?: string; end_date?: string }) => {
    const { data } = await apiClient.get<ApiResponse<any>>("/reports/cash-flow", { params });
    return data.data;
  },

  getIncomeStatement: async (params?: { start_date?: string; end_date?: string }) => {
    const { data } = await apiClient.get<ApiResponse<any>>("/reports/income-statement", { params });
    return data.data;
  },

  getBalanceSheet: async (params?: { date?: string }) => {
    const { data } = await apiClient.get<ApiResponse<any>>("/reports/balance-sheet", { params });
    return data.data;
  }
};

export const dashboardApi = {
  getSummary: async () => {
    const { data } = await apiClient.get<ApiResponse<any>>("/dashboard/summary");
    return data.data;
  }
};
