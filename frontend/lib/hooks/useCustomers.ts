import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { customersApi, type Customer } from "@/lib/api/customers";

const CUSTOMERS_KEY = "customers";

export function useCustomers(params?: { search?: string; page?: number; source?: string; start_date?: string; end_date?: string }) {
  return useQuery({
    queryKey: [CUSTOMERS_KEY, params],
    queryFn: () => customersApi.getCustomers(params),
  });
}

export function useCustomer(id: number) {
  return useQuery({
    queryKey: [CUSTOMERS_KEY, id],
    queryFn: () => customersApi.getCustomer(id),
  });
}

export function useCreateCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Customer>) => customersApi.createCustomer(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [CUSTOMERS_KEY] }),
  });
}

export function useUpdateCustomer(id: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Customer>) => customersApi.updateCustomer(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [CUSTOMERS_KEY] });
      qc.invalidateQueries({ queryKey: [CUSTOMERS_KEY, id] });
    },
  });
}

export function useToggleBlockCustomer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: number; is_blocked: boolean; notes?: string }) => 
      customersApi.toggleBlockCustomer(args.id, args.is_blocked, args.notes),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: [CUSTOMERS_KEY] });
      qc.invalidateQueries({ queryKey: [CUSTOMERS_KEY, variables.id] });
    },
  });
}
