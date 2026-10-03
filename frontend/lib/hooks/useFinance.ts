import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { financeApi, type Expense, type SupplierPayment } from "@/lib/api/finance";

const EXPENSES_KEY = "expenses";
const SUPPLIER_PAYMENTS_KEY = "supplier_payments";
const EXPENSE_CATEGORIES_KEY = "expense_categories";

const FINANCE_SUMMARY_KEY = "finance_summary";

export function useFinanceSummary(params?: { start_date?: string; end_date?: string }) {
  return useQuery({
    queryKey: [FINANCE_SUMMARY_KEY, params],
    queryFn: () => financeApi.getSummary(params),
  });
}

export function useExpenseCategories() {
  return useQuery({
    queryKey: [EXPENSE_CATEGORIES_KEY],
    queryFn: () => financeApi.getExpenseCategories(),
  });
}

export function useExpenses(params?: { category_id?: number; start_date?: string; end_date?: string; page?: number }) {
  return useQuery({
    queryKey: [EXPENSES_KEY, params],
    queryFn: () => financeApi.getExpenses(params),
  });
}

export function useCreateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Expense>) => financeApi.createExpense(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [EXPENSES_KEY] });
      qc.invalidateQueries({ queryKey: [FINANCE_SUMMARY_KEY] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      qc.invalidateQueries({ queryKey: ["daily_ledger"] });
    },
  });
}

export function useUpdateExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Expense> }) =>
      financeApi.updateExpense(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [EXPENSES_KEY] });
      qc.invalidateQueries({ queryKey: [FINANCE_SUMMARY_KEY] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      qc.invalidateQueries({ queryKey: ["daily_ledger"] });
    },
  });
}

export function useDeleteExpense() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => financeApi.deleteExpense(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [EXPENSES_KEY] });
      qc.invalidateQueries({ queryKey: [FINANCE_SUMMARY_KEY] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      qc.invalidateQueries({ queryKey: ["daily_ledger"] });
    },
  });
}

export function useDeleteExpenseCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => financeApi.deleteExpenseCategory(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [EXPENSE_CATEGORIES_KEY] });
    },
  });
}

export function useSupplierPayments(params?: { supplier_id?: number; page?: number }) {
  return useQuery({
    queryKey: [SUPPLIER_PAYMENTS_KEY, params],
    queryFn: () => financeApi.getSupplierPayments(params),
  });
}

export function useCreateSupplierPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<SupplierPayment>) => financeApi.createSupplierPayment(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [SUPPLIER_PAYMENTS_KEY] });
      qc.invalidateQueries({ queryKey: [FINANCE_SUMMARY_KEY] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      qc.invalidateQueries({ queryKey: ["daily_ledger"] });
    },
  });
}

export function useDailyLedger(params?: { type?: string; page?: number }) {
  return useQuery({
    queryKey: ["daily_ledger", params],
    queryFn: () => financeApi.getDailyLedger(params),
  });
}
