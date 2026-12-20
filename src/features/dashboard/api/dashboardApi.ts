import { apiClient } from "../../../shared/api/axiosClient";
import type { DashboardOverview } from "../types/dashboard";

export async function getDashboardOverview() {
  const response = await apiClient.get<DashboardOverview>(
    "/dashboard/overview",
  );
  return response.data;
}
