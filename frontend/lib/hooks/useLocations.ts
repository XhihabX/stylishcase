"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { locationsApi, type Location } from "@/lib/api/locations";

const LOCATIONS_KEY = "locations";

export function useLocations(params?: { active_only?: boolean; page?: number }) {
  return useQuery({
    queryKey: [LOCATIONS_KEY, params],
    queryFn: () => locationsApi.list(params),
  });
}

export function useLocationsList() {
  return useQuery({
    queryKey: [LOCATIONS_KEY, "all"],
    queryFn: () => locationsApi.listAll(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateLocation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Location>) => locationsApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [LOCATIONS_KEY] }),
  });
}

export function useUpdateLocation(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Location>) => locationsApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [LOCATIONS_KEY] }),
  });
}
