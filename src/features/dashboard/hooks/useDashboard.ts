import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/useAuth";
import { LIVE_DATA_REFRESH_INTERVAL_MS } from "../../../shared/constants/liveData";
import { getDashboardOverview } from "../api/dashboardApi";

export function useDashboard() {
  const { user } = useAuth();
  const isLiveDashboard =
    user?.role === "APPLICANT" ||
    user?.role === "SAB" ||
    user?.role === "PC_CHAIR";

  return useQuery({
    queryKey: ["dashboard", "overview", user?.id ?? "anonymous"],
    queryFn: () => getDashboardOverview(user ?? undefined),
    refetchInterval: isLiveDashboard ? LIVE_DATA_REFRESH_INTERVAL_MS : false,
    refetchIntervalInBackground: false,
  });
}
