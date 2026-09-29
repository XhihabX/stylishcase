"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "@/lib/api/settings";

const SETTINGS_KEY = "settings";

export function useAllSettings() {
  return useQuery({
    queryKey: [SETTINGS_KEY],
    queryFn: () => settingsApi.getAllSettings(),
  });
}

export function useUpdateSettingsGroup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ group, payload }: { group: string, payload: any }) => settingsApi.updateGroup(group, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [SETTINGS_KEY] });
      qc.invalidateQueries({ queryKey: ["storefront_config"] });
    },
  });
}
