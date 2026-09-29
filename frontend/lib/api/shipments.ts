import { apiClient } from "@/lib/api/client";

export interface Shipment {
  id: number;
  order_id: number;
  courier: string;
  consignment_id?: string | null;
  tracking_code?: string | null;
  invoice?: string | null;
  tracking_number?: string | null;
  status: string;
  cod_amount?: number | null;
  delivery_fee?: number | null;
  note?: string | null;
  recipient_name?: string | null;
  recipient_phone?: string | null;
  recipient_address?: string | null;
  courier_response?: any;
  booked_at?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  tracking_source?: string | null;
  last_synced_at?: string | null;
  created_at: string;
  updated_at: string;
  order?: any;
}

export const shipmentsApi = {
  getShipments: async (params?: { status?: string; courier?: string; search?: string; issues_only?: boolean; page?: number; location_id?: number }) => {
    const res = await apiClient.get("/shipments", { params });
    return res.data;
  },

  refreshStatus: async (shipmentId: number) => {
    const res = await apiClient.post(`/shipments/${shipmentId}/refresh`);
    return res.data;
  },

  bulkBookSteadfast: async (orderIds: number[]) => {
    const res = await apiClient.post("/shipments/bulk-book-steadfast", { order_ids: orderIds });
    return res.data;
  },

  bulkRefreshStatus: async (shipmentIds: number[]) => {
    const res = await apiClient.post("/shipments/bulk-refresh-status", { shipment_ids: shipmentIds });
    return res.data;
  },

  getFailedBookings: async (params?: { filter?: string; page?: number }) => {
    const res = await apiClient.get("/shipments/failed-bookings", { params });
    return res.data;
  },

  retryFailedBooking: async (id: number) => {
    const res = await apiClient.post(`/shipments/failed-bookings/${id}/retry`);
    return res.data;
  },

  resolveFailedBooking: async (id: number) => {
    const res = await apiClient.post(`/shipments/failed-bookings/${id}/resolve`);
    return res.data;
  },

  getBalance: async () => {
    const res = await apiClient.get("/shipments/finance/balance");
    return res.data;
  },

  getRemittances: async (params?: { page?: number }) => {
    const res = await apiClient.get("/shipments/finance/remittances", { params });
    return res.data;
  },

  syncRemittances: async () => {
    const res = await apiClient.post("/shipments/finance/sync-remittances");
    return res.data;
  },
};
