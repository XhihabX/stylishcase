"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  materialsApi,
  type CreateMaterialPayload,
  type AdjustStockPayload,
} from "@/lib/api/materials";

const MATERIALS_KEY = "materials";
const CATEGORIES_KEY = "material-categories";

export function useMaterials(params?: {
  search?: string;
  category_id?: number;
  low_stock?: string;
  page?: number;
}) {
  return useQuery({
    queryKey: [MATERIALS_KEY, params],
    queryFn: () => materialsApi.list(params),
  });
}

export function useMaterial(id: number) {
  return useQuery({
    queryKey: [MATERIALS_KEY, id],
    queryFn: () => materialsApi.get(id),
    enabled: !!id,
  });
}

export function useMaterialStock(id: number) {
  return useQuery({
    queryKey: [MATERIALS_KEY, id, "stock"],
    queryFn: () => materialsApi.getStock(id),
    enabled: !!id,
  });
}

export function useMaterialMovements(
  id: number,
  params?: { type?: string; page?: number }
) {
  return useQuery({
    queryKey: [MATERIALS_KEY, id, "movements", params],
    queryFn: () => materialsApi.getMovements(id, params),
    enabled: !!id,
  });
}

export function useCreateMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMaterialPayload) =>
      materialsApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [MATERIALS_KEY] }),
  });
}

export function useUpdateMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: number; payload: Partial<CreateMaterialPayload & { is_active: boolean }> }) =>
      materialsApi.update(args.id, args.payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [MATERIALS_KEY] }),
  });
}

export function useDeleteMaterial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => materialsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [MATERIALS_KEY] });
      qc.invalidateQueries({ queryKey: ["recycle-bin"] });
    },
  });
}

export function useAdjustStock(materialId?: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id?: number; location_id: number; quantity_delta?: number; adjustment?: number; reason: string; notes?: string }) => {
      const targetId = args.id ?? materialId;
      if (!targetId) throw new Error("Material ID required for stock adjustment");
      return materialsApi.adjustStock(targetId, {
        location_id: args.location_id,
        adjustment: args.adjustment ?? args.quantity_delta ?? 0,
        reason: args.reason,
      });
    },
    onSuccess: (_, variables) => {
      const targetId = variables.id ?? materialId;
      if (targetId) {
        qc.invalidateQueries({ queryKey: [MATERIALS_KEY, targetId, "stock"] });
      }
      qc.invalidateQueries({ queryKey: [MATERIALS_KEY] });
    },
  });
}

export function useMaterialCategories() {
  return useQuery({
    queryKey: [CATEGORIES_KEY],
    queryFn: () => materialsApi.getCategories(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; parent_id?: number | null }) =>
      materialsApi.createCategory(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [CATEGORIES_KEY] }),
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: number; payload: { name?: string; parent_id?: number | null } }) =>
      materialsApi.updateCategory(args.id, args.payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [CATEGORIES_KEY] }),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => materialsApi.deleteCategory(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [CATEGORIES_KEY] }),
  });
}
