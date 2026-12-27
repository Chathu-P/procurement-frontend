import { apiClient } from "../../../shared/api/axiosClient";
import type { AuthUser } from "../../../shared/types/auth";
import { getWorkflowRequests } from "../../workflow/api/workflowApi";
import type { DashboardOverview } from "../types/dashboard";
import {
  buildApplicantDashboardOverview,
  buildCommitteeChairDashboardOverview,
  buildSabDashboardOverview,
} from "./workflowDashboardMappers";

export async function getDashboardOverview(user?: AuthUser) {
  if (
    user?.role === "APPLICANT" ||
    user?.role === "SAB" ||
    user?.role === "PC_CHAIR"
  ) {
    const requests = await getWorkflowRequests();
    if (user.role === "APPLICANT") {
      return buildApplicantDashboardOverview(user, requests);
    }
    if (user.role === "SAB") {
      return buildSabDashboardOverview(user, requests);
    }
    return buildCommitteeChairDashboardOverview(user, requests);
  }

  const response = await apiClient.get<DashboardOverview>(
    "/dashboard/overview",
  );
  return response.data;
}
