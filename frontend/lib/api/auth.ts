import { apiClient } from "./client";
import type { ApiResponse, User } from "@/types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export const authApi = {
  adminLogin: async (payload: LoginPayload): Promise<LoginResponse> => {
    try {
      const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
        "/auth/admin/login",
        payload
      );
      return data.data;
    } catch (error: any) {
      // If it's a network error (no response) on the first try, wait 1s and retry once
      // This helps with shared hosting cold starts where the first request drops.
      if (!error.response) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
          "/auth/admin/login",
          payload
        );
        return data.data;
      }
      throw error;
    }
  },

  logout: async (): Promise<void> => {
    await apiClient.post("/auth/logout");
  },

  me: async (): Promise<User> => {
    const { data } = await apiClient.get<ApiResponse<User>>("/auth/me");
    return data.data;
  },

  customerLogin: async (payload: LoginPayload): Promise<{ token: string, user: User, customer: any }> => {
    const { data } = await apiClient.post<any>("/storefront/login", payload);
    return {
      token: data.token,
      user: data.data.user,
      customer: data.data.customer,
    };
  },

  customerRegister: async (payload: any): Promise<{ token: string, user: User, customer: any }> => {
    const { data } = await apiClient.post<any>("/storefront/register", payload);
    return {
      token: data.token,
      user: data.data.user,
      customer: data.data.customer,
    };
  },
};
