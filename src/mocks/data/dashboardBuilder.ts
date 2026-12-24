import type { UserRecord } from "../../features/admin/users/types/user";
import type {
  DashboardOverview,
  DashboardQuickAction,
  DashboardStat,
  PendingAction,
  RecentActivity,
  WorkflowPhaseSummary,
} from "../../features/dashboard/types/dashboard";
import type { ProcurementRequest } from "../../features/workflow/types/workflow";
import type { PermissionCode } from "../../shared/types/auth";
import {
  PHASE_ACCESS_PERMISSIONS,
  accessiblePhases,
  type WorkflowPhase,
} from "../../shared/utils/workflowAccess";

const PHASE_META: Record<WorkflowPhase, { id: string; name: string }> = {
  1: { id: "request", name: "Request" },
  2: { id: "review", name: "Review and approval" },
  3: { id: "quotations", name: "Supplier quotations" },
  4: { id: "verify", name: "Verify and review" },
  5: { id: "evaluate", name: "Evaluate and decide" },
  6: { id: "completion", name: "Completion" },
};

const FINISHED_STATUSES = new Set(["Rejected", "Recalled", "Accepted"]);

/**
 * The requests a user may see, following the scope in the permission code
 * (matrix design rules): _ALL, _DEPARTMENT, _FACULTY or _OWN. The mock has no
 * department-to-faculty data, so _FACULTY shows every request here; the real
 * backend compares departments.faculty.
 */
export function visibleRequests(
  user: Pick<UserRecord, "fullName" | "department" | "permissions">,
  requests: ProcurementRequest[],
): ProcurementRequest[] {
  const has = (p: PermissionCode) => user.permissions.includes(p);
  if (has("REQUEST_VIEW_ALL") || has("PROCUREMENT_VIEW_FACULTY")) return requests;
  return requests.filter(
    (r) =>
      (has("PROCUREMENT_VIEW_DEPARTMENT") && r.department === user.department) ||
      (has("REQUEST_VIEW_OWN") && r.requesterName === user.fullName),
  );
}

function pendingActionsFor(
  user: UserRecord,
  requests: ProcurementRequest[],
): PendingAction[] {
  const has = (p: PermissionCode) => user.permissions.includes(p);
  const actions: PendingAction[] = [];
  const add = (
    req: ProcurementRequest,
    action: string,
    permission: PermissionCode,
    phase: WorkflowPhase,
  ) =>
    actions.push({
      id: `${req.id}-${permission}`,
      reference: req.reference,
      title: req.title,
      phase: PHASE_META[phase].name,
      action,
      assignedAt: req.updatedAt,
      deadline: req.deadline,
      requiredPermission: permission,
      destination: `/workflow/${phase}`,
    });

  for (const req of requests) {
    const own = req.requesterName === user.fullName;
    const open = !FINISHED_STATUSES.has(req.status);

    if (req.phase === 1 && req.status === "Recalled" && own && has("REQUEST_CREATE")) {
      add(req, "Submit the corrections as a new application", "REQUEST_CREATE", 1);
    }
    if (req.phase === 2 && open) {
      if (!req.budgetAvailable && has("BUDGET_CHECK")) {
        add(req, "Verify budget availability", "BUDGET_CHECK", 2);
      }
      if (has("COMMITTEE_DECIDE")) {
        add(req, "Review and record committee decision", "COMMITTEE_DECIDE", 2);
      }
    }
    if (req.phase === 3 && req.quotations.length === 0 && has("QUOTATION_UPLOAD")) {
      add(req, "Upload scanned quotations", "QUOTATION_UPLOAD", 3);
    }
    if (req.phase === 3 || req.phase === 4) {
      const needsEntry = req.quotations.some(
        (q) =>
          q.verificationStatus === "DRAFT_UNVERIFIED" ||
          q.verificationStatus === "DISCREPANCY_FLAGGED",
      );
      const pendingVerification = req.quotations.some(
        (q) => q.verificationStatus === "PENDING_VERIFICATION",
      );
      if (needsEntry && has("QUOTATION_ENTER")) {
        add(req, "Complete draft quotation and submit for verification", "QUOTATION_ENTER", 4);
      }
      if (pendingVerification && has("QUOTATION_VERIFY")) {
        add(req, "Verify quotation data", "QUOTATION_VERIFY", 4);
      }
      if (req.phase === 4 && own && has("TECH_REVIEW_SUBMIT")) {
        add(req, "Give technical comments on quotations", "TECH_REVIEW_SUBMIT", 4);
      }
    }
    if (req.phase === 5 && has("EVALUATION_TECHNICAL")) {
      add(req, "Evaluate bids", "EVALUATION_TECHNICAL", 5);
    }
    if (req.phase === 6) {
      if (!req.purchaseOrder && has("PO_ISSUE")) {
        add(req, "Prepare and issue purchase order", "PO_ISSUE", 6);
      }
      if (req.purchaseOrder && !req.deliveryInspection && has("INSPECTION_RECORD")) {
        add(req, "Record inspection result", "INSPECTION_RECORD", 6);
      }
      if (
        own &&
        req.deliveryInspection?.accepted &&
        !req.acceptanceReport &&
        has("ACCEPTANCE_SUBMIT")
      ) {
        add(req, "Submit acceptance report", "ACCEPTANCE_SUBMIT", 6);
      }
    }
  }
  return actions;
}

/** Builds the dashboard for one user from their permissions and the live mock data. */
export function buildDashboardOverview(
  user: UserRecord,
  allRequests: ProcurementRequest[],
  userCount: number,
): DashboardOverview {
  const has = (p: PermissionCode) => user.permissions.includes(p);
  const requests = visibleRequests(user, allRequests);
  const phases = accessiblePhases(has);
  const pendingActions = pendingActionsFor(user, requests);

  const statistics: DashboardStat[] = [];
  if (has("USER_VIEW")) {
    statistics.push({
      id: "users",
      title: "Registered users",
      value: userCount,
      requiredPermissions: ["USER_VIEW"],
      destination: "/admin/users",
    });
  }
  if (has("REQUEST_CREATE")) {
    const own = requests.filter((r) => r.requesterName === user.fullName);
    statistics.push({
      id: "my-requests",
      title: "My requests",
      value: own.length,
      description: "Across all workflow stages",
      requiredPermissions: ["REQUEST_CREATE"],
      destination: "/workflow/1",
    });
    statistics.push({
      id: "recalled",
      title: "Recalled requests",
      value: own.filter((r) => r.status === "Recalled").length,
      description: "Submit corrections as a new application",
      requiredPermissions: ["REQUEST_CREATE"],
      destination: "/workflow/1",
    });
  }
  if (phases.length > 0) {
    const firstPhase = phases[0]!;
    const scopePermission =
      PHASE_ACCESS_PERMISSIONS[firstPhase].find(has) ?? PHASE_ACCESS_PERMISSIONS[firstPhase][0]!;
    statistics.push({
      id: "in-my-phases",
      title: "Requests in your workflow phases",
      value: requests.filter((r) => phases.includes(r.phase)).length,
      requiredPermissions: [scopePermission],
      destination: `/workflow/${firstPhase}`,
    });
  }

  const workflowSummary: WorkflowPhaseSummary[] = phases.map((phase) => ({
    id: PHASE_META[phase].id,
    name: PHASE_META[phase].name,
    active: requests.filter((r) => r.phase === phase && !FINISHED_STATUSES.has(r.status)).length,
    awaitingAction: pendingActions.filter((a) => a.destination === `/workflow/${phase}`).length,
    completed: requests.filter((r) => r.phase > phase).length,
    requiredPermissions: [PHASE_ACCESS_PERMISSIONS[phase].find(has)!],
  }));

  // Users without a workflow phase (e.g. administrators without procurement
  // permissions) see no procurement activity.
  const recentActivities: RecentActivity[] = (phases.length ? requests : [])
    .flatMap((req) =>
      req.comments.map((comment) => ({
        id: `${req.id}-${comment.id}`,
        description: comment.message,
        reference: req.reference,
        timestamp: comment.timestamp,
        status: req.status,
        actorName: comment.authorName,
        requiredPermissions: [] as PermissionCode[],
      })),
    )
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 6);

  const quickActions: DashboardQuickAction[] = [];
  if (has("REQUEST_CREATE")) {
    quickActions.push({
      id: "create-request",
      label: "Create procurement request",
      destination: "/workflow/1",
      requiredPermissions: ["REQUEST_CREATE"],
    });
  }
  if (has("PROCUREMENT_VIEW_DEPARTMENT")) {
    quickActions.push({
      id: "view-department",
      label: "View department procurement",
      destination: "/workflow/1",
      requiredPermissions: ["PROCUREMENT_VIEW_DEPARTMENT"],
    });
  }
  if (has("PROCUREMENT_VIEW_FACULTY")) {
    quickActions.push({
      id: "view-faculty",
      label: "View faculty procurement",
      destination: "/workflow/1",
      requiredPermissions: ["PROCUREMENT_VIEW_FACULTY"],
    });
  }
  if (has("SUPPLIER_VIEW")) {
    quickActions.push({
      id: "suppliers",
      label: "Supplier directory",
      destination: "/suppliers",
      requiredPermissions: ["SUPPLIER_VIEW"],
    });
  }
  if (has("USER_VIEW")) {
    quickActions.push({
      id: "manage-users",
      label: "Manage users",
      destination: "/admin/users",
      requiredPermissions: ["USER_VIEW"],
    });
  }
  if (has("USER_CREATE") && has("PERMISSION_ASSIGN")) {
    quickActions.push({
      id: "create-user",
      label: "Create user",
      destination: "/admin/users/new",
      requiredPermissions: ["USER_CREATE", "PERMISSION_ASSIGN"],
    });
  }
  if (has("ROLE_VIEW")) {
    quickActions.push({
      id: "role-templates",
      label: "View role templates",
      destination: "/admin/roles",
      requiredPermissions: ["ROLE_VIEW"],
    });
  }

  return {
    user: {
      fullName: user.fullName,
      department: user.department,
      designation: user.designation,
    },
    statistics,
    pendingActions,
    workflowSummary,
    recentActivities,
    quickActions,
  };
}
