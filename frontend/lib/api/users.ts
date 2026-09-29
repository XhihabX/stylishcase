import { adminClient } from "./adminClient";
import type {
  PaginatedResponse,
  ApiResponse,
  User,
  CreateUserPayload,
  UpdateUserPayload,
} from "@/types";

export const usersApi = {
  list: async (params?: {
    search?: string;
    status?: string;
    page?: number;
    per_page?: number;
  }): Promise<PaginatedResponse<User>> => {
    const { data } = await adminClient.get("/users", { params });
    return data;
  },

  get: async (id: number): Promise<User> => {
    const { data } = await adminClient.get<ApiResponse<User>>(`/users/${id}`);
    return data.data;
  },

  create: async (payload: CreateUserPayload): Promise<User> => {
    const { data } = await adminClient.post<ApiResponse<User>>("/users", payload);
    return data.data;
  },

  update: async (id: number, payload: UpdateUserPayload): Promise<User> => {
    const { data } = await adminClient.put<ApiResponse<User>>(
      `/users/${id}`,
      payload
    );
    return data.data;
  },

  updateStatus: async (
    id: number,
    status: "active" | "inactive"
  ): Promise<User> => {
    const { data } = await adminClient.put<ApiResponse<User>>(
      `/users/${id}/status`,
      { status }
    );
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await adminClient.delete(`/users/${id}`);
  },
};
