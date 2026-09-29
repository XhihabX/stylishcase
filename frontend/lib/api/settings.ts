import { apiClient } from "./client";
import type { ApiResponse } from "@/types";

export interface SettingsGroup {
  [key: string]: string | null;
}

export interface AllSettings {
  general?: SettingsGroup;
  marketing?: SettingsGroup;
  seo?: SettingsGroup;
  auth?: SettingsGroup;
  couriers?: SettingsGroup;
  [group: string]: SettingsGroup | undefined;
}

export const settingsApi = {
  getAllSettings: async (): Promise<AllSettings> => {
    const { data } = await apiClient.get<ApiResponse<AllSettings>>("/settings");
    return data.data;
  },

  updateGroup: async (group: string, payload: { settings: Record<string, { value: string | null; is_encrypted: boolean }> }): Promise<void> => {
    await apiClient.post(`/settings/${group}`, payload);
  },

  uploadLogo: async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("logo", file);
    const { data } = await apiClient.post<ApiResponse<{ logo_url: string }>>("/settings/upload-logo", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return (data as any).logo_url;
  }
};
