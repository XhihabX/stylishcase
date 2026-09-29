"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rolesApi } from "@/lib/api/roles";
import type { CreateRolePayload, UpdateRolePayload } from "@/types";

const ROLES_KEY = "roles";
const PERMISSIONS_KEY = "permissions";

export function useRoles(params?: { page?: number }) {
  return useQuery({
    queryKey: [ROLES_KEY, params],
    queryFn: () => rolesApi.list(params),
  });
}

export function useRole(id: number) {
  return useQuery({
    queryKey: [ROLES_KEY, id],
    queryFn: () => rolesApi.get(id),
    enabled: !!id,
  });
}

export function usePermissions() {
  return useQuery({
    queryKey: [PERMISSIONS_KEY],
    queryFn: () => rolesApi.getPermissions(),
    staleTime: Infinity, // permissions don't change at runtime
  });
}

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRolePayload) => rolesApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [ROLES_KEY] }),
  });
}

export function useUpdateRole(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateRolePayload) => rolesApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [ROLES_KEY] }),
  });
}

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => rolesApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [ROLES_KEY] }),
  });
}
