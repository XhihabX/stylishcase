"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ordersApi } from "@/lib/api/orders";

const ORDERS_KEY = "orders";
const ORDER_DETAILS_KEY = "order_details";

export function useOrders(
  params?: { status?: string; channel?: string; page?: number; search?: string },
  options?: { refetchInterval?: number | false }
) {
  return useQuery({
    queryKey: [ORDERS_KEY, params],
    queryFn: () => ordersApi.getOrders(params),
    refetchInterval: options?.refetchInterval,
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: [ORDERS_KEY, id],
    queryFn: () => ordersApi.getOrderDetails(id),
    enabled: !!id,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number, payload: { status: string; note?: string } }) => ordersApi.updateStatus(id, payload),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: [ORDERS_KEY] });
      qc.invalidateQueries({ queryKey: [ORDERS_KEY, variables.id] });
      qc.invalidateQueries({ queryKey: [ORDER_DETAILS_KEY, variables.id] });
    },
  });
}

export function useUpdateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) => ordersApi.updateOrder(id, payload),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: [ORDERS_KEY] });
      qc.invalidateQueries({ queryKey: [ORDERS_KEY, variables.id] });
      qc.invalidateQueries({ queryKey: [ORDER_DETAILS_KEY, variables.id] });
    },
  });
}

export function useUpdateAdminNotes() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, admin_notes }: { id: number; admin_notes: string }) => ordersApi.updateAdminNotes(id, admin_notes),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: [ORDERS_KEY] });
      qc.invalidateQueries({ queryKey: [ORDERS_KEY, variables.id] });
      qc.invalidateQueries({ queryKey: [ORDER_DETAILS_KEY, variables.id] });
    },
  });
}

export function useMarkPaid(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { method: string; transaction_id: string }) => ordersApi.markPaid(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORDERS_KEY] });
      qc.invalidateQueries({ queryKey: [ORDERS_KEY, id] });
      qc.invalidateQueries({ queryKey: [ORDER_DETAILS_KEY, id] });
    },
  });
}

export function useCreateShipment(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (courier: string) => ordersApi.createShipment(id, courier),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORDERS_KEY] });
      qc.invalidateQueries({ queryKey: [ORDERS_KEY, id] });
      qc.invalidateQueries({ queryKey: [ORDER_DETAILS_KEY, id] });
    },
  });
}

export function useDeleteOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => ordersApi.deleteOrder(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ORDERS_KEY] });
      qc.invalidateQueries({ queryKey: ["recycle-bin"] });
    },
  });
}
