import { beforeEach, expect, test, vi } from "vitest";
import { apiClient } from "../shared/api/axiosClient";
import { getWorkflowRequests } from "../features/workflow/api/workflowApi";
import { getDashboardOverview } from "../features/dashboard/api/dashboardApi";
import type { AuthUser } from "../shared/types/auth";
import type { ProcurementRequest } from "../features/workflow/types/workflow";

vi.mock("../shared/api/axiosClient", () => ({
  apiClient: { get: vi.fn() },
}));

vi.mock("../features/workflow/api/workflowApi", () => ({
  getWorkflowRequests: vi.fn(),
}));

const applicant: AuthUser = {
  id: "applicant-1",
  fullName: "Applicant One",
  email: "applicant@example.edu",
  role: "APPLICANT",
  permissions: ["REQUEST_CREATE", "REQUEST_VIEW_OWN"],
};

const sab: AuthUser = {
  id: "sab-1",
  fullName: "Senior Assistant Bursar",
  email: "sab@example.edu",
  role: "SAB",
  permissions: ["REQUEST_VIEW_ALL", "BUDGET_CHECK"],
};

const chair: AuthUser = {
  id: "chair-1",
  fullName: "Procurement Committee Chair",
  email: "chair@example.edu",
  role: "PC_CHAIR",
  permissions: ["REQUEST_VIEW_ALL", "COMMITTEE_DECIDE", "REQUEST_RECALL"],
};

const request: ProcurementRequest = {
  id: "1",
  reference: "PR-2026-001",
  title: "Laboratory equipment",
  department: "Engineering",
  requesterName: applicant.fullName,
  phase: 2,
  status: "Awaiting Review",
  estimatedTotal: 1250000,
  budgetAvailable: false,
  justification: "Replace old equipment.",
  createdAt: "2026-12-27T14:00:00Z",
  updatedAt: "2026-12-27T14:00:00Z",
  items: [],
  quotations: [],
  comments: [],
};

beforeEach(() => {
  vi.clearAllMocks();
});

test("loads applicant dashboard counts from live workflow requests", async () => {
  vi.mocked(getWorkflowRequests).mockResolvedValue([request]);

  const dashboard = await getDashboardOverview(applicant);

  expect(getWorkflowRequests).toHaveBeenCalledOnce();
  expect(apiClient.get).not.toHaveBeenCalled();
  expect(dashboard.statistics[0]).toMatchObject({
    id: "my-requests",
    value: 1,
  });
});

test("loads SAB dashboard counts from live workflow requests", async () => {
  vi.mocked(getWorkflowRequests).mockResolvedValue([request]);

  const dashboard = await getDashboardOverview(sab);

  expect(getWorkflowRequests).toHaveBeenCalledOnce();
  expect(apiClient.get).not.toHaveBeenCalled();
  expect(dashboard.statistics[0]).toMatchObject({
    id: "procurement-requests",
    value: 1,
  });
});

test("loads committee chair dashboard counts from live workflow requests", async () => {
  vi.mocked(getWorkflowRequests).mockResolvedValue([request]);

  const dashboard = await getDashboardOverview(chair);

  expect(getWorkflowRequests).toHaveBeenCalledOnce();
  expect(apiClient.get).not.toHaveBeenCalled();
  expect(dashboard.statistics[0]).toMatchObject({
    id: "committee-decisions-pending",
    value: 1,
  });
});
