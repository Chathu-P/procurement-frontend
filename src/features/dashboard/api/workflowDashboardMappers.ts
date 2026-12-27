import type { AuthUser, PermissionCode } from "../../../shared/types/auth";
import type { ProcurementRequest } from "../../workflow/types/workflow";
import type {
  DashboardOverview,
  DashboardQuickAction,
  DashboardStat,
  PendingAction,
  RecentActivity,
} from "../types/dashboard";
import { getBudgetCheckStatus } from "../../workflow/utils/budgetCheckStatus";

const APPLICANT_PERMISSION: PermissionCode = "REQUEST_CREATE";
const SAB_PERMISSION: PermissionCode = "BUDGET_CHECK";
const COMMITTEE_PERMISSION: PermissionCode = "COMMITTEE_DECIDE";

function recentActivitiesFor(requests: ProcurementRequest[]): RecentActivity[] {
  return requests
    .flatMap((request) =>
      request.comments.map((comment) => ({
        id: `${request.id}-${comment.id}`,
        description: comment.message,
        reference: request.reference,
        timestamp: comment.timestamp,
        status: request.status,
        actorName: comment.authorName,
        requiredPermissions: [] as PermissionCode[],
      })),
    )
    .sort((left, right) => right.timestamp.localeCompare(left.timestamp))
    .slice(0, 6);
}

export function buildApplicantDashboardOverview(
  user: AuthUser,
  requests: ProcurementRequest[],
): DashboardOverview {
  const statistics: DashboardStat[] = [
    {
      id: "my-requests",
      title: "My requests",
      value: requests.length,
      description: "Requests submitted by you",
      requiredPermissions: [APPLICANT_PERMISSION],
      destination: "/workflow/1",
    },
    {
      id: "awaiting-review",
      title: "Awaiting review",
      value: requests.filter((request) => request.status === "Awaiting Review")
        .length,
      requiredPermissions: [APPLICANT_PERMISSION],
      destination: "/workflow/1",
    },
    {
      id: "recalled-requests",
      title: "Recalled requests",
      value: requests.filter((request) => request.status === "Recalled").length,
      description: "Submit corrections as a new request",
      requiredPermissions: [APPLICANT_PERMISSION],
      destination: "/workflow/1",
    },
  ];

  const pendingActions: PendingAction[] = requests
    .filter((request) => request.status === "Recalled")
    .map((request) => ({
      id: `${request.id}-resubmit`,
      reference: request.reference,
      title: request.title,
      phase: "Request",
      action: "Submit a corrected request",
      assignedAt: request.updatedAt,
      deadline: request.deadline,
      requiredPermission: APPLICANT_PERMISSION,
      destination: "/workflow/1",
    }));

  const quickActions: DashboardQuickAction[] = [
    {
      id: "create-request",
      label: "Create procurement request",
      destination: "/workflow/1",
      requiredPermissions: [APPLICANT_PERMISSION],
    },
  ];

  return {
    user: {
      fullName: user.fullName,
      department: user.department,
      designation: user.designation,
    },
    statistics,
    pendingActions,
    workflowSummary: [],
    recentActivities: recentActivitiesFor(requests),
    quickActions,
  };
}

export function buildSabDashboardOverview(
  user: AuthUser,
  requests: ProcurementRequest[],
): DashboardOverview {
  const phaseTwoRequests = requests.filter(
    (request) => request.phase === 2 && request.status === "Awaiting Review",
  );
  const budgetCheckRequests = phaseTwoRequests.filter(
    (request) => getBudgetCheckStatus(request) === "PENDING",
  );
  const completedPhaseTwoRequests = requests.filter(
    (request) =>
      request.phase > 2 ||
      request.status === "Rejected" ||
      request.status === "Recalled",
  );

  const statistics: DashboardStat[] = [
    {
      id: "procurement-requests",
      title: "Procurement requests",
      value: requests.length,
      requiredPermissions: ["REQUEST_VIEW_ALL"],
      destination: "/workflow/2",
    },
    {
      id: "budget-checks-pending",
      title: "Budget checks pending",
      value: budgetCheckRequests.length,
      requiredPermissions: [SAB_PERMISSION],
      destination: "/workflow/2",
    },
    {
      id: "budget-available",
      title: "Budget available",
      value: requests.filter(
        (request) => getBudgetCheckStatus(request) === "AVAILABLE",
      ).length,
      requiredPermissions: [SAB_PERMISSION],
      destination: "/workflow/2",
    },
    {
      id: "budget-unavailable",
      title: "Budget unavailable",
      value: requests.filter(
        (request) => getBudgetCheckStatus(request) === "UNAVAILABLE",
      ).length,
      requiredPermissions: [SAB_PERMISSION],
      destination: "/workflow/2",
    },
  ];

  const pendingActions: PendingAction[] = budgetCheckRequests.map(
    (request) => ({
      id: `${request.id}-budget-check`,
      reference: request.reference,
      title: request.title,
      phase: "Budget verification",
      action: "Verify budget availability",
      assignedAt: request.updatedAt,
      deadline: request.deadline,
      requiredPermission: SAB_PERMISSION,
      destination: "/workflow/2",
    }),
  );

  const quickActions: DashboardQuickAction[] = [
    {
      id: "budget-check",
      label: "Verify budget availability",
      destination: "/workflow/2",
      requiredPermissions: [SAB_PERMISSION],
    },
  ];

  return {
    user: {
      fullName: user.fullName,
      department: user.department,
      designation: user.designation,
    },
    statistics,
    pendingActions,
    workflowSummary: [
      {
        id: "review",
        name: "Budget verification",
        active: phaseTwoRequests.length,
        awaitingAction: budgetCheckRequests.length,
        completed: completedPhaseTwoRequests.length,
        requiredPermissions: [SAB_PERMISSION],
      },
    ],
    recentActivities: recentActivitiesFor(requests),
    quickActions,
  };
}

export function buildCommitteeChairDashboardOverview(
  user: AuthUser,
  requests: ProcurementRequest[],
): DashboardOverview {
  const pendingDecisions = requests.filter(
    (request) => request.phase === 2 && request.status === "Awaiting Review",
  );
  const completedReviews = requests.filter(
    (request) =>
      request.phase > 2 ||
      request.status === "Rejected" ||
      request.status === "Recalled",
  );
  const pendingBudgetChecks = pendingDecisions.filter(
    (request) => getBudgetCheckStatus(request) === "PENDING",
  );
  const unavailableBudgets = pendingDecisions.filter(
    (request) => getBudgetCheckStatus(request) === "UNAVAILABLE",
  );

  const statistics: DashboardStat[] = [
    {
      id: "committee-decisions-pending",
      title: "Awaiting committee decision",
      value: pendingDecisions.length,
      requiredPermissions: [COMMITTEE_PERMISSION],
      destination: "/workflow/2",
    },
    {
      id: "budget-checks-pending",
      title: "Budget checks pending",
      value: pendingBudgetChecks.length,
      requiredPermissions: [COMMITTEE_PERMISSION],
      destination: "/workflow/2",
    },
    {
      id: "budget-unavailable",
      title: "Budget unavailable",
      value: unavailableBudgets.length,
      requiredPermissions: [COMMITTEE_PERMISSION],
      destination: "/workflow/2",
    },
    {
      id: "committee-reviews-completed",
      title: "Committee reviews completed",
      value: completedReviews.length,
      requiredPermissions: [COMMITTEE_PERMISSION],
      destination: "/workflow/2",
    },
  ];

  const pendingActions: PendingAction[] = pendingDecisions.map((request) => ({
    id: `${request.id}-committee-decision`,
    reference: request.reference,
    title: request.title,
    phase: "Committee review",
    action: "Record committee decision",
    assignedAt: request.updatedAt,
    deadline: request.deadline,
    requiredPermission: COMMITTEE_PERMISSION,
    destination: "/workflow/2",
  }));

  return {
    user: {
      fullName: user.fullName,
      department: user.department,
      designation: user.designation,
    },
    statistics,
    pendingActions,
    workflowSummary: [
      {
        id: "review",
        name: "Committee review",
        active: pendingDecisions.length,
        awaitingAction: pendingDecisions.length,
        completed: completedReviews.length,
        requiredPermissions: [COMMITTEE_PERMISSION],
      },
    ],
    recentActivities: recentActivitiesFor(requests),
    quickActions: [
      {
        id: "committee-review",
        label: "Review procurement requests",
        destination: "/workflow/2",
        requiredPermissions: [COMMITTEE_PERMISSION],
      },
    ],
  };
}
