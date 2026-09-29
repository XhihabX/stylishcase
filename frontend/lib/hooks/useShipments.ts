"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { shipmentsApi } from "@/lib/api/shipments";

const SHIPMENTS_KEY = "shipments";
const FAILED_BOOKINGS_KEY = "failed-bookings";
const COURIER_FINANCE_KEY = "courier-finance";

export function useShipments(params?: { status?: string; courier?: string; search?: string; issues_only?: boolean; page?: number; location_id?: number }) {
  return useQuery({
    queryKey: [SHIPMENTS_KEY, params],
    queryFn: () => shipmentsApi.getShipments(params),
    refetchInterval: 30000,
  });
}

export function useRefreshShipmentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (shipmentId: number) => shipmentsApi.refreshStatus(shipmentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [SHIPMENTS_KEY] });
      qc.invalidateQueries({ queryKey: [COURIER_FINANCE_KEY] });
    },
  });
}

export function useBulkBookSteadfast() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderIds: number[]) => shipmentsApi.bulkBookSteadfast(orderIds),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [SHIPMENTS_KEY] });
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: [FAILED_BOOKINGS_KEY] });
    },
  });
}

export function useBulkRefreshShipmentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (shipmentIds: number[]) => shipmentsApi.bulkRefreshStatus(shipmentIds),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [SHIPMENTS_KEY] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useFailedBookings(params?: { filter?: string; page?: number }) {
  return useQuery({
    queryKey: [FAILED_BOOKINGS_KEY, params],
    queryFn: () => shipmentsApi.getFailedBookings(params),
    refetchInterval: 20000,
  });
}

export function useRetryFailedBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => shipmentsApi.retryFailedBooking(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [FAILED_BOOKINGS_KEY] });
      qc.invalidateQueries({ queryKey: [SHIPMENTS_KEY] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useResolveFailedBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => shipmentsApi.resolveFailedBooking(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [FAILED_BOOKINGS_KEY] });
    },
  });
}

export function useCourierBalance() {
  return useQuery({
    queryKey: [COURIER_FINANCE_KEY, "balance"],
    queryFn: () => shipmentsApi.getBalance(),
    refetchInterval: 30000,
  });
}

export function useCourierRemittances(params?: { page?: number }) {
  return useQuery({
    queryKey: [COURIER_FINANCE_KEY, "remittances", params],
    queryFn: () => shipmentsApi.getRemittances(params),
    refetchInterval: 30000,
  });
}

export function useSyncRemittances() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => shipmentsApi.syncRemittances(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [COURIER_FINANCE_KEY] });
    },
  });
}
