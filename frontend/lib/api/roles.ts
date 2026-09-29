import { adminClient } from "./adminClient";
import type {
  PaginatedResponse,
  ApiResponse,
  Role,
  PermissionGroup,
  CreateRolePayload,
  UpdateRolePayload,
} from "@/types";

export const rolesApi = {
  list: async (params?: {
    page?: number;
    per_page?: number;
  }): Promise<PaginatedResponse<Role>> => {
    const { data } = await adminClient.get("/roles", { params });
    return data;
  },

  get: async (id: number): Promise<Role> => {
    const { data } = await adminClient.get<ApiResponse<Role>>(`/roles/${id}`);
    return data.data;
  },

  create: async (payload: CreateRolePayload): Promise<Role> => {
    const { data } = await adminClient.post<ApiResponse<Role>>("/roles", payload);
    return data.data;
  },

  update: async (id: number, payload: UpdateRolePayload): Promise<Role> => {
    const { data } = await adminClient.put<ApiResponse<Role>>(
      `/roles/${id}`,
      payload
    );
    return data.data;
  },

  delete: async (id: number): Promise<void> => {
    await adminClient.delete(`/roles/${id}`);
  },

  getPermissions: async (): Promise<PermissionGroup[]> => {
    const { data } = await adminClient.get<ApiResponse<PermissionGroup[]>>(
      "/permissions"
    );
    return data.data;
  },
};
