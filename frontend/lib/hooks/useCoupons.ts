"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { couponsApi, type Coupon } from "@/lib/api/coupons";

const COUPONS_KEY = "coupons";

export function useCoupons() {
  return useQuery({
    queryKey: [COUPONS_KEY],
    queryFn: () => couponsApi.getCoupons(),
  });
}

export function useCreateCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Coupon>) => couponsApi.createCoupon(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [COUPONS_KEY] }),
  });
}

export function useUpdateCoupon(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Coupon>) => couponsApi.updateCoupon(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [COUPONS_KEY] }),
  });
}

export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => couponsApi.deleteCoupon(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [COUPONS_KEY] }),
  });
}
