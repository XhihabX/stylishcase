import { apiClient } from "./client";
import type { PaginatedResponse, ApiResponse } from "@/types";

export interface ExpenseCategory {
  id: number;
  name: string;
}

export interface Expense {
  id: number;
  expense_category_id: number;
  location_id: number | null;
  amount: number;
  date: string;
  notes: string | null;
  category?: ExpenseCategory;
  user?: { id: number; name: string };
}

export interface SupplierPayment {
  id: number;
  supplier_id: number;
  amount: number;
  method: string;
  paid_at: string;
  supplier?: { id: number; name: string };
  user?: { id: number; name: string };
}

export interface FinanceSummary {
  total_revenue: number;
  online_revenue?: number;
  pos_revenue?: number;
  online_order_count?: number;
  pos_order_count?: number;
  payroll_paid: number;
  payroll_pending: number;
  material_costs: number;
  manual_expenses: number;
  total_costs: number;
  net_profit: number;
}

export const financeApi = {
  getSummary: async (params?: { start_date?: string; end_date?: string }): Promise<FinanceSummary> => {
    const { data } = await apiClient.get<ApiResponse<FinanceSummary>>("/finance/summary", { params });
    return data.data;
  },

  getExpenseCategories: async (): Promise<ExpenseCategory[]> => {
    const { data } = await apiClient.get<ApiResponse<ExpenseCategory[]>>("/finance/expense-categories");
    return data.data;
  },

  createExpenseCategory: async (payload: { name: string }): Promise<ExpenseCategory> => {
    const { data } = await apiClient.post<ApiResponse<ExpenseCategory>>("/finance/expense-categories", payload);
    return data.data;
  },

  deleteExpenseCategory: async (id: number): Promise<void> => {
    await apiClient.delete(`/finance/expense-categories/${id}`);
  },

  getExpenses: async (params?: { category_id?: number; start_date?: string; end_date?: string; page?: number }): Promise<PaginatedResponse<Expense>> => {
    const { data } = await apiClient.get("/finance/expenses", { params });
    return data;
  },

  createExpense: async (payload: Partial<Expense>): Promise<Expense> => {
    const { data } = await apiClient.post<ApiResponse<Expense>>("/finance/expenses", payload);
    return data.data;
  },

  updateExpense: async (id: number, payload: Partial<Expense>): Promise<Expense> => {
    const { data } = await apiClient.put<ApiResponse<Expense>>(`/finance/expenses/${id}`, payload);
    return data.data;
  },

  deleteExpense: async (id: number): Promise<void> => {
    await apiClient.delete(`/finance/expenses/${id}`);
  },

  getSupplierPayments: async (params?: { supplier_id?: number; page?: number }): Promise<PaginatedResponse<SupplierPayment>> => {
    const { data } = await apiClient.get("/finance/supplier-payments", { params });
    return data;
  },

  createSupplierPayment: async (payload: Partial<SupplierPayment>): Promise<SupplierPayment> => {
    const { data } = await apiClient.post<ApiResponse<SupplierPayment>>("/finance/supplier-payments", payload);
    return data.data;
  },

  getDailyLedger: async (params?: { type?: string; page?: number }): Promise<PaginatedResponse<any>> => {
    const { data } = await apiClient.get("/finance/daily-ledger", { params });
    return data;
  }
};
