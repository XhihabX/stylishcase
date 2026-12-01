import { useQuery } from "@tanstack/react-query";
import { reportsApi, dashboardApi } from "@/lib/api/reports";

export function useSalesReport(params?: { start_date?: string; end_date?: string }) {
  return useQuery({
    queryKey: ["reports_sales", params],
    queryFn: () => reportsApi.getSales(params),
  });
}

export function useExpensesReport(params?: {
  start_date?: string;
  end_date?: string;
  category_id?: number;
  payment_method?: string;
  status?: string;
}) {
  return useQuery({
    queryKey: ["reports_expenses", params],
    queryFn: () => reportsApi.getExpensesReport(params),
  });
}

export function useInventoryValuation() {
  return useQuery({
    queryKey: ["reports_inventory_valuation"],
    queryFn: () => reportsApi.getInventoryValuation(),
  });
}

export function useProfitabilityReport(params?: { start_date?: string; end_date?: string; location_id?: number }) {
  return useQuery({
    queryKey: ["reports_profitability", params],
    queryFn: () => reportsApi.getProfitability(params),
  });
}

export function useCashFlowReport(params?: { start_date?: string; end_date?: string }) {
  return useQuery({
    queryKey: ["reports_cash_flow", params],
    queryFn: () => reportsApi.getCashFlow(params),
  });
}

export function useIncomeStatementReport(params?: { start_date?: string; end_date?: string }) {
  return useQuery({
    queryKey: ["reports_income_statement", params],
    queryFn: () => reportsApi.getIncomeStatement(params),
  });
}

export function useBalanceSheetReport(params?: { date?: string }) {
  return useQuery({
    queryKey: ["reports_balance_sheet", params],
    queryFn: () => reportsApi.getBalanceSheet(params),
  });
}

export function useDashboardSummary() {
  return useQuery({
    queryKey: ["dashboard_summary"],
    queryFn: () => dashboardApi.getSummary(),
  });
}
