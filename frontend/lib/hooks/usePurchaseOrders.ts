"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  suppliersApi,
  purchaseOrdersApi,
  type CreatePOPayload,
  type ReceivePOPayload,
  type Supplier,
} from "@/lib/api/purchaseOrders";

const SUPPLIERS_KEY = "suppliers";
const POS_KEY = "purchase-orders";

// ── Suppliers ─────────────────────────────────────────────────────────────────

export function useSuppliers(params?: { search?: string; page?: number }) {
  return useQuery({
    queryKey: [SUPPLIERS_KEY, params],
    queryFn: () => suppliersApi.list(params),
  });
}

export function useSuppliersList() {
  return useQuery({
    queryKey: [SUPPLIERS_KEY, "all"],
    queryFn: () => suppliersApi.listAll(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Omit<Supplier, "id" | "is_active" | "purchase_orders_count">) =>
      suppliersApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [SUPPLIERS_KEY] }),
  });
}

export function useUpdateSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: number; payload: Partial<Supplier> }) =>
      suppliersApi.update(args.id, args.payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [SUPPLIERS_KEY] }),
  });
}

export function useDeleteSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => suppliersApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [SUPPLIERS_KEY] }),
  });
}

// ── Purchase Orders ───────────────────────────────────────────────────────────

export function usePurchaseOrders(params?: {
  status?: string;
  supplier_id?: number;
  search?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: [POS_KEY, params],
    queryFn: () => purchaseOrdersApi.list(params),
  });
}

export function usePurchaseOrder(id: number) {
  return useQuery({
    queryKey: [POS_KEY, id],
    queryFn: () => purchaseOrdersApi.get(id),
    enabled: !!id,
  });
}

export function useCreatePO() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePOPayload) => purchaseOrdersApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [POS_KEY] }),
  });
}

export function useApprovePO() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => purchaseOrdersApi.approve(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [POS_KEY] }),
  });
}

export function useReceivePO() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ReceivePOPayload }) =>
      purchaseOrdersApi.receive(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [POS_KEY] });
      qc.invalidateQueries({ queryKey: ["materials"] }); // refresh stock
    },
  });
}

export function useCancelPO() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => purchaseOrdersApi.cancel(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [POS_KEY] }),
  });
}
