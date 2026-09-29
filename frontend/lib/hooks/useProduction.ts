"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productionApi } from "@/lib/api/production";
import type { DailyProductionEntry } from "@/lib/api/production";

const DAILY_PRODUCTION_KEY = "daily-production";
const PRODUCTS_KEY = "products";
const WORKERS_KEY = "workers";
const MATERIAL_STOCK_KEY = "material-stock";

export function useDailyProductionEntries(params?: {
  worker_id?: number;
  product_id?: number;
  date_from?: string;
  date_to?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: [DAILY_PRODUCTION_KEY, params],
    queryFn: () => productionApi.listDailyEntries(params),
  });
}

export function useCreateDailyProductionEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      entry_date: string;
      worker_id: number;
      product_id: number;
      unit_rate?: number;
      items: { product_variant_id: number; quantity: number }[];
      cash_advance_paid?: number;
      notes?: string;
    }) => productionApi.createDailyEntry(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [DAILY_PRODUCTION_KEY] });
      qc.invalidateQueries({ queryKey: [PRODUCTS_KEY] });
      qc.invalidateQueries({ queryKey: [WORKERS_KEY] });
      qc.invalidateQueries({ queryKey: [MATERIAL_STOCK_KEY] });
    },
  });
}

export function useProductOutputHistory(
  productId: number,
  params?: { date_from?: string; date_to?: string; preset?: string }
) {
  return useQuery({
    queryKey: [DAILY_PRODUCTION_KEY, "product-history", productId, params],
    queryFn: () => productionApi.getProductOutputHistory(productId, params),
    enabled: !!productId,
  });
}
