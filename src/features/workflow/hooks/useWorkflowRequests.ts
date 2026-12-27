import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/useAuth";
import { LIVE_DATA_REFRESH_INTERVAL_MS } from "../../../shared/constants/liveData";
import { getWorkflowRequests } from "../api/workflowApi";

export function useWorkflowRequests() {
  const { user } = useAuth();
  const isLiveWorkflowUser =
    user?.role === "APPLICANT" ||
    user?.role === "SAB" ||
    user?.role === "PC_CHAIR";

  return useQuery({
    queryKey: ["workflow", "requests", user?.id ?? "anonymous"],
    queryFn: getWorkflowRequests,
    refetchInterval: isLiveWorkflowUser ? LIVE_DATA_REFRESH_INTERVAL_MS : false,
    refetchIntervalInBackground: false,
  });
}
