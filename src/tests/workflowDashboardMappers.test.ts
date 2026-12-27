import { expect, test } from "vitest";
import {
  buildApplicantDashboardOverview,
  buildCommitteeChairDashboardOverview,
  buildSabDashboardOverview,
} from "../features/dashboard/api/workflowDashboardMappers";
import type { ProcurementRequest } from "../features/workflow/types/workflow";
import type { AuthUser } from "../shared/types/auth";

const applicant: AuthUser = {
  id: "applicant-1",
  fullName: "Applicant One",
  email: "applicant@example.edu",
  role: "APPLICANT",
  permissions: ["REQUEST_CREATE", "REQUEST_VIEW_OWN"],
};

const requests: ProcurementRequest[] = [
  {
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
    comments: [
      {
        id: "1",
        authorName: applicant.fullName,
        authorRole: "Applicant",
        timestamp: "2026-12-27T14:00:00Z",
        message: "Request submitted.",
        type: "SYSTEM",
      },
    ],
  },
  {
    id: "2",
    reference: "PR-2026-002",
    title: "Office chairs",
    department: "Engineering",
    requesterName: applicant.fullName,
    phase: 1,
    status: "Recalled",
    estimatedTotal: 300000,
    budgetAvailable: false,
    justification: "Replace damaged chairs.",
    createdAt: "2026-12-26T14:00:00Z",
    updatedAt: "2026-12-27T15:00:00Z",
    items: [],
    quotations: [],
    comments: [],
  },
];

test("builds applicant dashboard counts and activity from backend requests", () => {
  const dashboard = buildApplicantDashboardOverview(applicant, requests);

  expect(dashboard.statistics.map(({ id, value }) => [id, value])).toEqual([
    ["my-requests", 2],
    ["awaiting-review", 1],
    ["recalled-requests", 1],
  ]);
  expect(dashboard.recentActivities[0]).toMatchObject({
    reference: "PR-2026-001",
    description: "Request submitted.",
  });
  expect(dashboard.pendingActions).toMatchObject([
    {
      reference: "PR-2026-002",
      action: "Submit a corrected request",
    },
  ]);
  expect(dashboard.workflowSummary).toEqual([]);
});

test("builds SAB budget dashboard from backend request states", () => {
  const sab: AuthUser = {
    ...applicant,
    id: "sab-1",
    fullName: "Senior Assistant Bursar",
    role: "SAB",
    permissions: ["REQUEST_VIEW_ALL", "BUDGET_CHECK"],
  };
  const availableRequest: ProcurementRequest = {
    ...requests[0]!,
    id: "3",
    reference: "PR-2026-003",
    phase: 3,
    status: "Quotations Open",
    budgetAvailable: true,
  };

  const dashboard = buildSabDashboardOverview(sab, [
    ...requests,
    availableRequest,
  ]);

  expect(dashboard.statistics.map(({ id, value }) => [id, value])).toEqual([
    ["procurement-requests", 3],
    ["budget-checks-pending", 1],
    ["budget-available", 1],
    ["budget-unavailable", 0],
  ]);
  expect(dashboard.pendingActions).toMatchObject([
    {
      reference: "PR-2026-001",
      action: "Verify budget availability",
    },
  ]);
  expect(dashboard.workflowSummary).toMatchObject([
    {
      id: "review",
      active: 1,
      awaitingAction: 1,
      completed: 2,
    },
  ]);
});

test("builds committee chair decision queue from backend request states", () => {
  const chair: AuthUser = {
    ...applicant,
    id: "chair-1",
    fullName: "Procurement Committee Chair",
    role: "PC_CHAIR",
    permissions: ["REQUEST_VIEW_ALL", "COMMITTEE_DECIDE", "REQUEST_RECALL"],
  };
  const approvedRequest: ProcurementRequest = {
    ...requests[0]!,
    id: "3",
    reference: "PR-2026-003",
    phase: 3,
    status: "Quotations Open",
    budgetAvailable: true,
  };

  const dashboard = buildCommitteeChairDashboardOverview(chair, [
    ...requests,
    approvedRequest,
  ]);

  expect(dashboard.statistics.map(({ id, value }) => [id, value])).toEqual([
    ["committee-decisions-pending", 1],
    ["budget-checks-pending", 1],
    ["budget-unavailable", 0],
    ["committee-reviews-completed", 2],
  ]);
  expect(dashboard.pendingActions).toMatchObject([
    {
      reference: "PR-2026-001",
      action: "Record committee decision",
    },
  ]);
  expect(dashboard.workflowSummary).toMatchObject([
    {
      id: "review",
      active: 1,
      awaitingAction: 1,
      completed: 2,
    },
  ]);
});
