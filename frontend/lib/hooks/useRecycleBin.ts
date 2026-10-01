import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";

export interface RecycledItem {
  id: number;
  type: string;
  name: string;
  deleted_at: string;
}

export const recycleBinApi = {
  list: async (type?: string): Promise<RecycledItem[]> => {
    const { data } = await apiClient.get("/recycle-bin", { params: { type } });
    return data.data;
  },
  restore: async (type: string, id: number) => {
    const { data } = await apiClient.post("/recycle-bin/restore", { type, id });
    return data;
  },
  forceDelete: async (type: string, id: number) => {
    const { data } = await apiClient.delete("/recycle-bin/force-delete", { data: { type, id } });
    return data;
  },
};

export function useRecycleBin(type?: string) {
  return useQuery({
    queryKey: ["recycle-bin", type],
    queryFn: () => recycleBinApi.list(type),
  });
}

export function useRestoreItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { type: string; id: number }) => recycleBinApi.restore(args.type, args.id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["recycle-bin"] });
      // Invalidate everything else just in case to refresh counts, though it's expensive
      // We'll let the user refresh or navigate away
    },
  });
}

export function useForceDeleteItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { type: string; id: number }) => recycleBinApi.forceDelete(args.type, args.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["recycle-bin"] }),
  });
}
