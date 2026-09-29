import { apiClient } from "./client";
import type { PaginatedResponse } from "@/types";

export interface ActivityLog {
  id: number;
  log_name: string;
  description: string;
  subject_type: string | null;
  subject_id: number | null;
  causer_type: string | null;
  causer_id: number | null;
  properties: any;
  created_at: string;
  causer?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface ActivityLogUser {
  id: number;
  name: string;
  email: string;
}

export interface ActivityLogParams {
  page?: number;
  log_name?: string;
  causer_id?: string | number;
  from?: string;
  to?: string;
}

export interface ActivityLogsResponse extends PaginatedResponse<ActivityLog> {
  users?: ActivityLogUser[];
}

export const activityLogsApi = {
  getLogs: async (params?: ActivityLogParams): Promise<ActivityLogsResponse> => {
    const { data } = await apiClient.get("/activity-logs", { params });
    return data;
  }
};
