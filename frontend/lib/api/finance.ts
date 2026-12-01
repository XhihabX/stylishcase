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
  title?: string | null;
  quantity?: number;
  unit_rate?: number | null;
  amount: number;
  paid_amount?: number | null;
  due_amount?: number;
  payment_method?: string;
  vendor_name?: string | null;
  reference_no?: string | null;
  date: string;
  notes: string | null;
  category?: ExpenseCategory;
  user?: { id: number; name: string };
}

export interface ExpensePayload {
  expense_category_id?: number | null;
  category_name?: string | null;
  title?: string | null;
  quantity?: number;
  unit_rate?: number | null;
  amount?: number;
  paid_amount?: number | null;
  payment_method?: string;
  vendor_name?: string | null;
  reference_no?: string | null;
  date: string;
  notes?: string | null;
}

export interface DailyExpenseRow {
  date: string;
  day_number: number;
  day_name: string;
  is_today: boolean;
  entry_count: number;
  total_quantity: number;
  total_amount: number;
  paid_amount: number;
  due_amount: number;
  running_total: number;
  entries: Expense[];
}

export interface MonthlyExpenseLedgerResponse {
  year: number;
  month: number;
  days_in_month: number;
  summary: {
    today_total: number;
    today_count: number;
    month_total: number;
    month_paid: number;
    month_due: number;
    entry_count: number;
    category_breakdown: Array<{ name: string; total: number }>;
  };
  daily_breakdown: DailyExpenseRow[];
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
  supplier_payments?: number;
  manual_expenses: number;
  manual_expenses_paid?: number;
  manual_expenses_due?: number;
  total_cogs?: number;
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

  getExpenses: async (params?: {
    category_id?: number;
    payment_method?: string;
    status?: string;
    search?: string;
    start_date?: string;
    end_date?: string;
    page?: number;
    per_page?: number;
  }): Promise<PaginatedResponse<Expense>> => {
    const { data } = await apiClient.get("/finance/expenses", { params });
    return data;
  },

  getMonthlyExpenseLedger: async (params: {
    year: number;
    month: number;
    category_id?: number;
    payment_method?: string;
    search?: string;
  }): Promise<MonthlyExpenseLedgerResponse> => {
    const { data } = await apiClient.get<ApiResponse<MonthlyExpenseLedgerResponse>>(
      "/finance/expenses/monthly-ledger",
      { params }
    );
    return data.data;
  },

  createExpense: async (payload: ExpensePayload): Promise<Expense> => {
    const { data } = await apiClient.post<ApiResponse<Expense>>("/finance/expenses", payload);
    return data.data;
  },

  updateExpense: async (id: number, payload: ExpensePayload): Promise<Expense> => {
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
