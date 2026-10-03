"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { workersApi, type Worker } from "@/lib/api/workers";

const WORKERS_KEY     = "workers";
const ATTENDANCE_KEY  = "attendance";
const WORK_ORDERS_KEY = "work-orders";
const SALARY_KEY      = "salary-records";

// ── Workers ───────────────────────────────────────────────────────────────────

export function useWorkers(params?: { search?: string; status?: string; page?: number }) {
  return useQuery({
    queryKey: [WORKERS_KEY, params],
    queryFn: () => workersApi.list(params),
  });
}

export function useWorkersList(locationId?: number) {
  return useQuery({
    queryKey: [WORKERS_KEY, "all", locationId],
    queryFn: () => workersApi.listAll(locationId),
    staleTime: 5 * 60 * 1000,
  });
}

export function useWorkerMonthlyLedger(workerId: number, year?: number, month?: number) {
  return useQuery({
    queryKey: [WORKERS_KEY, "monthly-ledger", workerId, year, month],
    queryFn: () => workersApi.getMonthlyLedger(workerId, year, month),
    enabled: !!workerId,
  });
}

export function useWorkerCategories() {
  return useQuery({
    queryKey: [WORKERS_KEY, "categories"],
    queryFn: () => workersApi.getCategories(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateWorker() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Worker> & { location_id: number; daily_rate: number; salary_type: string }) =>
      workersApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [WORKERS_KEY] }),
  });
}

export function useUpdateWorker() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: number; payload: Partial<Worker> }) => workersApi.update(args.id, args.payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [WORKERS_KEY] }),
  });
}

export function useLogWorkerDailyEntry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      workerId: number;
      payload: {
        date: string;
        product_id?: number | null;
        product_variant_id?: number | null;
        product_name?: string | null;
        work_type?: string;
        unit_rate: number;
        units_completed?: number;
        earned_amount?: number;
        advance_taken?: number;
        update_worker_default_rate?: boolean;
        notes?: string;
      };
    }) => workersApi.logDailyEntry(args.workerId, args.payload),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: [WORKERS_KEY] });
      qc.invalidateQueries({ queryKey: [WORKERS_KEY, "monthly-ledger", variables.workerId] });
      qc.invalidateQueries({ queryKey: ["recycle-bin"] });
    },
  });
}

export function useDeleteWorker() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => workersApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [WORKERS_KEY] });
      qc.invalidateQueries({ queryKey: ["recycle-bin"] });
    },
  });
}

// ── Attendance ────────────────────────────────────────────────────────────────

export function useAttendance(date?: string, locationId?: number) {
  return useQuery({
    queryKey: [ATTENDANCE_KEY, date, locationId],
    queryFn: () => workersApi.getAttendance(date, locationId),
    staleTime: 30 * 1000, // refresh every 30s on attendance page
  });
}

export function useBulkMarkAttendance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof workersApi.bulkMarkAttendance>[0]) =>
      workersApi.bulkMarkAttendance(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [ATTENDANCE_KEY] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
  });
}

// ── Salary ────────────────────────────────────────────────────────────────────

export function useSalaryRecords(params?: { status?: string; page?: number }) {
  return useQuery({
    queryKey: [SALARY_KEY, params],
    queryFn: () => workersApi.getSalaryRecords(params),
  });
}

export function useGenerateSalary() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { location_id: number; period_start: string; period_end: string }) =>
      workersApi.generateSalary(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [SALARY_KEY] }),
  });
}

export function useMarkSalaryPaid() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => workersApi.markSalaryPaid(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [SALARY_KEY] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      qc.invalidateQueries({ queryKey: ["finance_summary"] });
    },
  });
}

export function useDeleteSalaryRecord() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => workersApi.deleteSalaryRecord(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [SALARY_KEY] }),
  });
}

// ── Work Orders ───────────────────────────────────────────────────────────────

export function useWorkOrders(params?: { status?: string; page?: number }) {
  return useQuery({
    queryKey: [WORK_ORDERS_KEY, params],
    queryFn: () => workersApi.listWorkOrders(params),
  });
}

export function useWorkOrder(id: number) {
  return useQuery({
    queryKey: [WORK_ORDERS_KEY, id],
    queryFn: () => workersApi.getWorkOrder(id),
    enabled: !!id,
  });
}

export function useCreateWorkOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof workersApi.createWorkOrder>[0]) =>
      workersApi.createWorkOrder(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY] }),
  });
}

export function useStartWorkOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => workersApi.startWorkOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY] }),
  });
}

export function useCompleteWorkOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Parameters<typeof workersApi.completeWorkOrder>[1] }) =>
      workersApi.completeWorkOrder(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY] });
      qc.invalidateQueries({ queryKey: ["materials"] }); // refresh stock after consumption
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
  });
}

export function useCancelWorkOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => workersApi.cancelWorkOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY] }),
  });
}

export function usePauseWorkOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => workersApi.pauseWorkOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY] }),
  });
}

export function useResumeWorkOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => workersApi.resumeWorkOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY] }),
  });
}

export function useDeleteWorkOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => workersApi.deleteWorkOrder(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY] }),
  });
}

export function useAssignWorker() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ workOrderId, workerId }: { workOrderId: number; workerId: number }) =>
      workersApi.assignWorker(workOrderId, workerId),
    onSuccess: (_d, { workOrderId }) => {
      qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY] });
      qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY, workOrderId] });
    },
  });
}

export function useUnassignWorker() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ workOrderId, workerId }: { workOrderId: number; workerId: number }) =>
      workersApi.unassignWorker(workOrderId, workerId),
    onSuccess: (_d, { workOrderId }) => {
      qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY] });
      qc.invalidateQueries({ queryKey: [WORK_ORDERS_KEY, workOrderId] });
    },
  });
}

export function useUpdateWorkerMonthlyLedger() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      workerId,
      payload,
    }: {
      workerId: number;
      payload: Parameters<typeof workersApi.updateMonthlyLedger>[1];
    }) => workersApi.updateMonthlyLedger(workerId, payload),
    onSuccess: (_data, { workerId }) => {
      qc.invalidateQueries({ queryKey: [WORKERS_KEY, "monthly-ledger", workerId] });
      qc.invalidateQueries({ queryKey: [WORKERS_KEY] });
      qc.invalidateQueries({ queryKey: ["dashboard-summary"] });
      qc.invalidateQueries({ queryKey: ["finance_summary"] });
    },
  });
}
