import { useQuery } from "@tanstack/react-query";
import { activityLogsApi, ActivityLogParams } from "@/lib/api/activityLogs";

export function useActivityLogs(params?: ActivityLogParams) {
  return useQuery({
    queryKey: ["activity_logs", params],
    queryFn: () => activityLogsApi.getLogs(params),
  });
}
