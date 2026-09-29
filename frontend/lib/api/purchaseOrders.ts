import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types";

export interface Supplier {
  id: number;
  name: string;
  contact_person: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  payment_terms: string | null;
  is_active: boolean;
  purchase_orders_count?: number;
}

export interface PurchaseOrderItem {
  id: number;
  material_id: number;
  material_name: string;
  material_sku: string;
  unit_of_measure: string;
  quantity_ordered: number;
  quantity_received: number;
  remaining_quantity: number;
  unit_cost: number;
  line_total: number;
  is_fully_received: boolean;
}

export interface PurchaseOrder {
  id: number;
  po_number: string;
  status:
    | "draft"
    | "pending_approval"
    | "approved"
    | "partially_received"
    | "received"
    | "cancelled";
  subtotal: number;
  total: number;
  notes: string | null;
  ordered_at: string | null;
  expected_at: string | null;
  created_at: string;
  can_approve: boolean;
  can_receive: boolean;
  can_cancel: boolean;
  is_editable: boolean;
  supplier: { id: number; name: string } | null;
  location: { id: number; name: string } | null;
  creator: { id: number; name: string } | null;
  approver: { id: number; name: string } | null;
  items?: PurchaseOrderItem[];
}

export interface CreatePOPayload {
  supplier_id: number;
  location_id: number;
  expected_at?: string;
  notes?: string;
  items: {
    material_id: number;
    quantity: number;
    unit_cost: number;
  }[];
}

export interface ReceivePOPayload {
  items: {
    item_id: number;
    quantity_received: number;
  }[];
}

export const suppliersApi = {
  list: async (params?: {
    search?: string;
    active_only?: string;
    page?: number;
  }): Promise<PaginatedResponse<Supplier>> => {
    const { data } = await apiClient.get("/suppliers", { params });
    return data;
  },

  listAll: async (): Promise<Supplier[]> => {
    const { data } = await apiClient.get<ApiResponse<Supplier[]>>(
      "/suppliers-list"
    );
    return data.data;
  },

  create: async (payload: Omit<Supplier, "id" | "is_active" | "purchase_orders_count">): Promise<Supplier> => {
    const { data } = await apiClient.post<ApiResponse<Supplier>>(
      "/suppliers",
      payload
    );
    return data.data;
  },

  update: async (id: number, payload: Partial<Supplier>): Promise<Supplier> => {
    const { data } = await apiClient.put<ApiResponse<Supplier>>(
      `/suppliers/${id}`,
      payload
    );
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/suppliers/${id}`);
  },
};

export const purchaseOrdersApi = {
  list: async (params?: {
    status?: string;
    supplier_id?: number;
    search?: string;
    page?: number;
  }): Promise<PaginatedResponse<PurchaseOrder>> => {
    const { data } = await apiClient.get("/material-purchase-orders", {
      params,
    });
    return data;
  },

  get: async (id: number): Promise<PurchaseOrder> => {
    const { data } = await apiClient.get<ApiResponse<PurchaseOrder>>(
      `/material-purchase-orders/${id}`
    );
    return data.data;
  },

  create: async (payload: CreatePOPayload): Promise<PurchaseOrder> => {
    const { data } = await apiClient.post<ApiResponse<PurchaseOrder>>(
      "/material-purchase-orders",
      payload
    );
    return data.data;
  },

  approve: async (id: number): Promise<PurchaseOrder> => {
    const { data } = await apiClient.post<ApiResponse<PurchaseOrder>>(
      `/material-purchase-orders/${id}/approve`
    );
    return data.data;
  },

  receive: async (id: number, payload: ReceivePOPayload): Promise<PurchaseOrder> => {
    const { data } = await apiClient.post<ApiResponse<PurchaseOrder>>(
      `/material-purchase-orders/${id}/receive`,
      payload
    );
    return data.data;
  },

  cancel: async (id: number): Promise<PurchaseOrder> => {
    const { data } = await apiClient.post<ApiResponse<PurchaseOrder>>(
      `/material-purchase-orders/${id}/cancel`
    );
    return data.data;
  },
};
