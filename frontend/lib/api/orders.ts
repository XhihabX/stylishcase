import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types";
import type { ProductVariant } from "./products";

export interface Customer {
  id: number;
  user_id: number | null;
  name: string;
  email: string | null;
  phone: string | null;
  notes: string | null;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_variant_id: number | null;
  sku_snapshot: string;
  name_snapshot: string;
  quantity: number;
  unit_price: number;
  discount: number;
  line_total: number;
  variant?: ProductVariant;
}

export interface OrderStatusHistory {
  id: number;
  from_status: string | null;
  to_status: string;
  changed_by: number | null;
  note: string | null;
  created_at: string;
  changer?: { id: number, name: string };
}

export interface Payment {
  id: number;
  method: string;
  amount: number;
  status: string;
  transaction_id: string | null;
}

export interface Shipment {
  id: number;
  order_id: number;
  courier: string;
  consignment_id?: string | null;
  tracking_code?: string | null;
  invoice?: string | null;
  tracking_number: string | null;
  status: string;
  cod_amount?: number | null;
  delivery_fee?: number | null;
  note?: string | null;
  recipient_name?: string | null;
  recipient_phone?: string | null;
  recipient_address?: string | null;
  courier_response: any;
  booked_at?: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  tracking_source?: string | null;
  last_synced_at?: string | null;
}

export interface Order {
  id: number;
  order_number: string;
  channel: string;
  status: string;
  payment_status: string;
  subtotal: number;
  discount_total: number;
  shipping_fee: number;
  grand_total: number;
  currency: string;
  guest_name: string | null;
  guest_phone: string | null;
  guest_email: string | null;
  shipping_address: any;
  notes?: string | null;
  admin_notes?: string | null;
  customer_order_count?: number;
  created_at: string;
  customer?: Customer;
  items?: OrderItem[];
  statusHistory?: OrderStatusHistory[];
  payments?: Payment[];
  shipment?: Shipment;
}

export const ordersApi = {
  getOrders: async (params?: { status?: string; channel?: string; page?: number; search?: string }): Promise<PaginatedResponse<Order>> => {
    const { data } = await apiClient.get("/orders", { params });
    return data;
  },

  getCustomerOrders: async (): Promise<Order[]> => {
    const { data } = await apiClient.get<ApiResponse<Order[]>>("/storefront/customer/orders");
    return data.data || [];
  },

  getOrderDetails: async (id: number): Promise<Order> => {
    const { data } = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`);
    return data.data;
  },

  updateOrder: async (id: number, payload: any): Promise<Order> => {
    try {
      const { data } = await apiClient.post<ApiResponse<Order>>(`/orders/${id}/update`, payload);
      return data.data;
    } catch (err) {
      try {
        const { data } = await apiClient.put<ApiResponse<Order>>(`/orders/${id}`, payload);
        return data.data;
      } catch (e2) {
        const { data } = await apiClient.post<ApiResponse<Order>>(`/orders/${id}`, { ...payload, _method: 'PUT' });
        return data.data;
      }
    }
  },

  updateStatus: async (id: number, payload: { status: string; note?: string }): Promise<Order> => {
    try {
      const { data } = await apiClient.post<ApiResponse<Order>>(`/orders/${id}/status`, payload);
      return data.data;
    } catch (err) {
      const { data } = await apiClient.put<ApiResponse<Order>>(`/orders/${id}/status`, payload);
      return data.data;
    }
  },

  updateAdminNotes: async (id: number, admin_notes: string): Promise<Order> => {
    try {
      const { data } = await apiClient.post<ApiResponse<Order>>(`/orders/${id}/admin-notes`, { admin_notes });
      return data.data;
    } catch (err) {
      try {
        const { data } = await apiClient.put<ApiResponse<Order>>(`/orders/${id}/admin-notes`, { admin_notes });
        return data.data;
      } catch (e2) {
        const { data } = await apiClient.post<ApiResponse<Order>>(`/orders/${id}/admin-notes`, { admin_notes, _method: 'PUT' });
        return data.data;
      }
    }
  },

  markPaid: async (id: number, payload: { method: string; transaction_id: string }): Promise<Order> => {
    const { data } = await apiClient.post<ApiResponse<Order>>(`/orders/${id}/pay`, payload);
    return data.data;
  },

  createShipment: async (id: number, courier: string): Promise<any> => {
    const { data } = await apiClient.post<ApiResponse<any>>(`/orders/${id}/shipment`, { courier });
    return data.data;
  },

  deleteOrder: async (id: number) => {
    const { data } = await apiClient.delete(`/orders/${id}`);
    return data;
  }
};
