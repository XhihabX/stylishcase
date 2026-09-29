"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { posApi } from "@/lib/api/pos";

const POS_SESSION_KEY = "pos_session";

export function usePosSession() {
  return useQuery({
    queryKey: [POS_SESSION_KEY],
    queryFn: () => posApi.getCurrentSession(),
    retry: false,
  });
}

export function useOpenSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { location_id: number; terminal_name: string; opening_balance: number }) => posApi.openSession(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [POS_SESSION_KEY] }),
  });
}

export function useCloseSession(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { closing_balance_counted: number }) => posApi.closeSession(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [POS_SESSION_KEY] }),
  });
}

export function useSearchVariants(query: string) {
  return useQuery({
    queryKey: ["pos_variants_search", query],
    queryFn: () => posApi.searchVariants(query),
    enabled: !!query && query.length >= 2,
    staleTime: 1000 * 60,
  });
}

export function usePosCheckout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) => posApi.checkout(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [POS_SESSION_KEY] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}
