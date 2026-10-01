import { apiClient } from "./client";
import type { ApiResponse, PaginatedResponse } from "@/types";

export interface WorkerCategory {
  id: number;
  name: string;
  workers_count?: number;
}

export interface Worker {
  id: number;
  name: string;
  phone: string | null;
  nid_number: string | null;
  category_id?: number | null;
  location_id?: number | null;
  status: "active" | "inactive" | "terminated";
  salary_type: "daily" | "monthly" | "per_piece";
  daily_rate: number;
  joined_at: string | null;
  notes: string | null;
  category: { id: number; name: string } | null;
  location: { id: number; name: string } | null;
  today_attendance?: "present" | "absent" | "half_day" | "on_leave" | null;
}

export interface DailyLedgerBreakdown {
  date: string;
  day_number: number;
  product_id?: number | null;
  product_name?: string | null;
  work_type?: string;
  unit_rate?: number;
  units_completed: number;
  earned_amount: number;
  paid_amount: number;
  running_balance: number;
  entries?: {
    id: number;
    product_id?: number | null;
    product_name?: string | null;
    work_type?: string;
    unit_rate: number;
    units_completed: number;
    earned_amount: number;
    advance_taken: number;
  }[];
}

export interface WorkerMonthlyLedgerData {
  worker: {
    id: number;
    name: string;
    phone: string | null;
    salary_type: string;
    daily_rate: number;
    status: string;
    category?: { id: number; name: string } | null;
    location?: { id: number; name: string } | null;
  };
  year: number;
  month: number;
  days_in_month: number;
  month_total_units: number;
  month_total_earned: number;
  month_total_paid: number;
  current_outstanding_balance: number;
  daily_breakdown: DailyLedgerBreakdown[];
}

export interface AttendanceRecord {
  worker_id: number;
  worker_name: string;
  salary_type?: "daily" | "monthly" | "per_piece";
  daily_rate?: number;
  category: string | null;
  location: string | null;
  date: string;
  status: "present" | "absent" | "half_day" | "on_leave" | null;
  item_name?: string;
  piece_count?: number;
  piece_rate?: number;
  total_earned?: number;
  notes: string | null;
  attendance_id: number | null;
}

export interface SalaryRecord {
  id: number;
  worker: { id: number; name: string };
  location: { id: number; name: string };
  period_start: string;
  period_end: string;
  working_days: number;
  absent_days: number;
  gross_salary: number;
  deductions: number;
  net_salary: number;
  status: "pending" | "paid";
  paid_at: string | null;
}

export interface WorkOrderSummary {
  id: number;
  wo_number: string;
  status: "draft" | "in_progress" | "paused" | "completed" | "cancelled";
  location: { id: number; name: string } | null;
  items_count: number;
  active_workers_count: number;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
  can_start: boolean;
  can_complete: boolean;
  can_cancel: boolean;
}

export interface WorkOrderDetail extends WorkOrderSummary {
  notes: string | null;
  creator: { id: number; name: string } | null;
  isActive?: boolean;
  can_pause: boolean;
  can_resume: boolean;
  items: {
    id: number;
    product_id: number | null;
    product_variant_id: number | null;
    product_name: string | null;
    variant_name: string | null;
    description: string;
    quantity_planned: number;
    quantity_completed: number;
    remaining_quantity: number;
    completion_percent: number;
  }[];
  assigned_workers: {
    assignment_id: number;
    worker_id: number;
    worker_name: string;
    assigned_at: string;
  }[];
  materials_consumed: {
    material_id: number;
    material_name: string;
    quantity_consumed: number;
    unit: string;
  }[];
}

export const workersApi = {
  list: async (params?: {
    search?: string;
    status?: string;
    category_id?: number;
    page?: number;
  }): Promise<PaginatedResponse<Worker>> => {
    const { data } = await apiClient.get("/workers", { params });
    return data;
  },

  listAll: async (locationId?: number): Promise<Worker[]> => {
    const { data } = await apiClient.get<ApiResponse<Worker[]>>("/workers-list", {
      params: locationId ? { location_id: locationId } : {},
    });
    return data.data;
  },

  getCategories: async (): Promise<WorkerCategory[]> => {
    const { data } = await apiClient.get<ApiResponse<WorkerCategory[]>>("/worker-categories");
    return data.data;
  },

  create: async (payload: Partial<Worker> & { location_id: number; daily_rate: number; salary_type: string }): Promise<Worker> => {
    const { data } = await apiClient.post<ApiResponse<Worker>>("/workers", payload);
    return data.data;
  },

  update: async (id: number, payload: Partial<Worker>): Promise<Worker> => {
    const { data } = await apiClient.put<ApiResponse<Worker>>(`/workers/${id}`, payload);
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/workers/${id}`);
  },

  getMonthlyLedger: async (workerId: number, year?: number, month?: number): Promise<WorkerMonthlyLedgerData> => {
    const { data } = await apiClient.get<ApiResponse<WorkerMonthlyLedgerData>>(`/workers/${workerId}/monthly-ledger`, {
      params: { year, month },
    });
    return data.data;
  },

  // Attendance
  getAttendance: async (date?: string, locationId?: number): Promise<AttendanceRecord[]> => {
    const { data } = await apiClient.get<ApiResponse<AttendanceRecord[]>>("/attendance", {
      params: { date, location_id: locationId },
    });
    return data.data;
  },

  bulkMarkAttendance: async (payload: {
    date: string;
    location_id: number;
    records: { worker_id: number; status: string; notes?: string }[];
  }) => {
    const { data } = await apiClient.post("/attendance/bulk", payload);
    return data;
  },

  getAttendanceSummary: async (date?: string, locationId?: number) => {
    const { data } = await apiClient.get("/attendance/summary", {
      params: { date, location_id: locationId },
    });
    return data.data;
  },

  logDailyEntry: async (
    workerId: number,
    payload: {
      date: string;
      product_id?: number | null;
      product_variant_id?: number | null;
      product_name?: string | null;
      work_type?: string;
      unit_rate: number;
      units_completed?: number;
      earned_amount?: number;
      advance_taken?: number;
      update_worker_default_rate?: boolean;
      notes?: string;
    }
  ): Promise<WorkerMonthlyLedgerData> => {
    const { data } = await apiClient.post<ApiResponse<WorkerMonthlyLedgerData>>(
      `/workers/${workerId}/daily-log`,
      payload
    );
    return data.data;
  },

  updateMonthlyLedger: async (
    workerId: number,
    payload: {
      year: number;
      month: number;
      entries: {
        date: string;
        work_type?: string;
        units_completed?: number;
        earned_amount?: number;
        paid_amount?: number;
      }[];
    }
  ): Promise<WorkerMonthlyLedgerData> => {
    const { data } = await apiClient.post<ApiResponse<WorkerMonthlyLedgerData>>(
      `/workers/${workerId}/monthly-ledger`,
      payload
    );
    return data.data;
  },

  // Salary
  getSalaryRecords: async (params?: { status?: string; location_id?: number; page?: number }) => {
    const { data } = await apiClient.get("/salary-records", { params });
    return data;
  },

  generateSalary: async (payload: { location_id: number; period_start: string; period_end: string }) => {
    const { data } = await apiClient.post("/salary-records/generate", payload);
    return data;
  },

  markSalaryPaid: async (recordId: number) => {
    const { data } = await apiClient.put(`/salary-records/${recordId}/pay`, {});
    return data;
  },

  deleteSalaryRecord: async (recordId: number) => {
    const { data } = await apiClient.delete(`/salary-records/${recordId}`);
    return data;
  },

  // Work Orders
  listWorkOrders: async (params?: { status?: string; page?: number }): Promise<PaginatedResponse<WorkOrderSummary>> => {
    const { data } = await apiClient.get("/work-orders", { params });
    return data;
  },

  getWorkOrder: async (id: number): Promise<WorkOrderDetail> => {
    const { data } = await apiClient.get<ApiResponse<WorkOrderDetail>>(`/work-orders/${id}`);
    return data.data;
  },

  createWorkOrder: async (payload: { location_id: number; notes?: string; items: { product_id?: number | null; product_variant_id?: number | null; description: string; quantity_planned: number }[] }) => {
    const { data } = await apiClient.post<ApiResponse<WorkOrderDetail>>("/work-orders", payload);
    return data.data;
  },

  startWorkOrder: async (id: number) => {
    const { data } = await apiClient.post(`/work-orders/${id}/start`);
    return data;
  },

  completeWorkOrder: async (id: number, payload: {
    completed_items: { item_id: number; quantity_completed: number }[];
    materials_used: { material_id: number; quantity: number }[];
  }) => {
    const { data } = await apiClient.post(`/work-orders/${id}/complete`, payload);
    return data;
  },

  cancelWorkOrder: async (id: number) => {
    const { data } = await apiClient.post(`/work-orders/${id}/cancel`);
    return data;
  },

  pauseWorkOrder: async (id: number) => {
    const { data } = await apiClient.post(`/work-orders/${id}/pause`);
    return data;
  },

  resumeWorkOrder: async (id: number) => {
    const { data } = await apiClient.post(`/work-orders/${id}/resume`);
    return data;
  },

  deleteWorkOrder: async (id: number) => {
    const { data } = await apiClient.delete(`/work-orders/${id}`);
    return data;
  },

  assignWorker: async (workOrderId: number, workerId: number) => {
    const { data } = await apiClient.post(`/work-orders/${workOrderId}/assign-worker`, { worker_id: workerId });
    return data;
  },

  unassignWorker: async (workOrderId: number, workerId: number) => {
    const { data } = await apiClient.post(`/work-orders/${workOrderId}/unassign-worker`, { worker_id: workerId });
    return data;
  },
};
