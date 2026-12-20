import { useQuery } from "@tanstack/react-query";
import { getDashboardOverview } from "../api/dashboardApi";

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard", "overview"],
    queryFn: getDashboardOverview,
  });
}
