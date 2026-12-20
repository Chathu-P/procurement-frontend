import type { DashboardOverview } from "../../features/dashboard/types/dashboard";

const applicant: DashboardOverview = {
  user: {
    fullName: "Kavindi Jayawardena",
    department: "Engineering",
    designation: "Lecturer",
  },
  statistics: [
    {
      id: "my-requests",
      title: "My requests",
      value: 7,
      description: "Across all workflow stages",
      requiredPermissions: ["MOCK_REQUEST_VIEW"],
      destination: "/workflow/1",
    },
    {
      id: "returned",
      title: "Returned for modification",
      value: 1,
      requiredPermissions: ["MOCK_REQUEST_CREATE"],
      destination: "/workflow/1",
    },
  ],
  pendingActions: [
    {
      id: "action-request-21",
      reference: "PR-2026-021",
      title: "Laboratory equipment renewal",
      phase: "Request",
      action: "Update request",
      assignedAt: "2026-12-18T08:30:00Z",
      deadline: "2026-12-23T12:00:00Z",
      requiredPermission: "MOCK_REQUEST_CREATE",
      destination: "/workflow/1",
    },
    {
      id: "action-verify-35",
      reference: "PR-2026-035",
      title: "Departmental laptops for software lab",
      phase: "Verify and review",
      action: "Verify quotation draft",
      assignedAt: "2026-12-19T14:20:00Z",
      deadline: "2026-12-30T12:00:00Z",
      requiredPermission: "MOCK_TECHNICAL_COMMENT",
      destination: "/workflow/4",
    },
    {
      id: "action-confirm-delivery-12",
      reference: "PR-2026-012",
      title: "Oscilloscope calibration probes",
      phase: "Completion",
      action: "Confirm delivery arrived",
      assignedAt: "2026-12-19T11:30:00Z",
      deadline: "2026-12-26T12:00:00Z",
      requiredPermission: "MOCK_REQUEST_CREATE",
      destination: "/workflow/6",
    },
    {
      id: "action-comment-17",
      reference: "PR-2026-017",
      title: "Engineering workshop supplies",
      phase: "Verify and review",
      action: "Add technical comments",
      assignedAt: "2026-12-19T10:00:00Z",
      requiredPermission: "MOCK_TECHNICAL_COMMENT",
      destination: "/workflow/4",
    },
  ],
  workflowSummary: [
    {
      id: "request",
      name: "Request",
      active: 3,
      awaitingAction: 1,
      completed: 4,
      requiredPermissions: ["MOCK_REQUEST_VIEW"],
    },
    {
      id: "review",
      name: "Review and approval",
      active: 2,
      awaitingAction: 0,
      completed: 3,
      requiredPermissions: ["MOCK_REQUEST_VIEW"],
    },
    {
      id: "verify",
      name: "Verify and review",
      active: 1,
      awaitingAction: 1,
      completed: 0,
      requiredPermissions: ["MOCK_TECHNICAL_COMMENT"],
    },
  ],
  recentActivities: [
    {
      id: "activity-21",
      description: "Request returned for modification",
      reference: "PR-2026-021",
      timestamp: "2026-12-19T09:10:00Z",
      status: "Returned for Modification",
      requiredPermissions: ["MOCK_REQUEST_VIEW"],
    },
    {
      id: "activity-17",
      description: "Technical review requested",
      reference: "PR-2026-017",
      timestamp: "2026-12-18T13:40:00Z",
      status: "Under Review",
      requiredPermissions: ["MOCK_TECHNICAL_COMMENT"],
    },
  ],
  quickActions: [
    {
      id: "create-request",
      label: "Create procurement request",
      destination: "/workflow/1",
      requiredPermissions: ["MOCK_REQUEST_CREATE"],
    },
    {
      id: "view-requests",
      label: "View my requests",
      destination: "/workflow/1",
      requiredPermissions: ["MOCK_REQUEST_VIEW"],
    },
  ],
};

const committee: DashboardOverview = {
  user: {
    fullName: "Saman Wijesinghe",
    department: "Science",
    designation: "Department Chair",
  },
  statistics: [
    {
      id: "reviews",
      title: "Requests awaiting review",
      value: 4,
      requiredPermissions: ["MOCK_REQUEST_REVIEW"],
      destination: "/workflow/2",
    },
    {
      id: "budget",
      title: "Budget checks pending",
      value: 2,
      requiredPermissions: ["MOCK_BUDGET_REVIEW"],
      destination: "/workflow/2",
    },
    {
      id: "approved",
      title: "Approved this month",
      value: 8,
      requiredPermissions: ["MOCK_REQUEST_APPROVE"],
      destination: "/workflow/2",
    },
  ],
  pendingActions: [
    {
      id: "committee-review",
      reference: "PR-2026-032",
      title: "Chemistry teaching laboratory upgrade",
      phase: "Review and approval",
      action: "Review request",
      assignedAt: "2026-12-19T07:15:00Z",
      deadline: "2026-12-22T12:00:00Z",
      requiredPermission: "MOCK_REQUEST_REVIEW",
      destination: "/workflow/2",
    },
    {
      id: "budget-check",
      reference: "PR-2026-028",
      title: "Field research instruments",
      phase: "Review and approval",
      action: "Check budget",
      assignedAt: "2026-12-18T14:00:00Z",
      requiredPermission: "MOCK_BUDGET_REVIEW",
      destination: "/workflow/2",
    },
  ],
  workflowSummary: [
    {
      id: "review",
      name: "Review and approval",
      active: 6,
      awaitingAction: 4,
      completed: 8,
      requiredPermissions: ["MOCK_REQUEST_REVIEW"],
    },
    {
      id: "quotation",
      name: "Supplier quotations",
      active: 3,
      awaitingAction: 1,
      completed: 4,
      requiredPermissions: ["MOCK_REQUEST_APPROVE"],
    },
  ],
  recentActivities: [
    {
      id: "committee-activity-1",
      description: "Request approved by committee",
      reference: "PR-2026-025",
      timestamp: "2026-12-19T08:05:00Z",
      status: "Approved",
      actorName: "Committee",
      requiredPermissions: ["MOCK_REQUEST_APPROVE"],
    },
    {
      id: "committee-activity-2",
      description: "Budget availability confirmed",
      reference: "PR-2026-023",
      timestamp: "2026-12-18T11:25:00Z",
      status: "Approved",
      requiredPermissions: ["MOCK_BUDGET_REVIEW"],
    },
  ],
  quickActions: [
    {
      id: "review-requests",
      label: "Review pending requests",
      destination: "/workflow/2",
      requiredPermissions: ["MOCK_REQUEST_REVIEW"],
    },
    {
      id: "budget-checks",
      label: "Check budget availability",
      destination: "/workflow/2",
      requiredPermissions: ["MOCK_BUDGET_REVIEW"],
    },
  ],
};

const procurementOfficer: DashboardOverview = {
  user: {
    fullName: "Chamara de Silva",
    department: "Procurement",
    designation: "Procurement Officer",
  },
  statistics: [
    {
      id: "quotations",
      title: "Quotations in progress",
      value: 6,
      requiredPermissions: ["MOCK_QUOTATION_VIEW"],
      destination: "/workflow/3",
    },
    {
      id: "verification",
      title: "Awaiting verification",
      value: 2,
      requiredPermissions: ["MOCK_QUOTATION_VERIFY"],
      destination: "/workflow/4",
    },
    {
      id: "orders",
      title: "Purchase orders to issue",
      value: 1,
      requiredPermissions: ["MOCK_PURCHASE_ORDER_MANAGE"],
      destination: "/workflow/6",
    },
    {
      id: "deliveries",
      title: "Deliveries to inspect",
      value: 3,
      requiredPermissions: ["MOCK_DELIVERY_INSPECT"],
      destination: "/workflow/6",
    },
  ],
  pendingActions: [
    {
      id: "verify-quotation",
      reference: "PR-2026-014",
      title: "Network equipment procurement",
      phase: "Verify and review",
      action: "Verify draft data",
      assignedAt: "2026-12-19T06:30:00Z",
      deadline: "2026-12-21T12:00:00Z",
      requiredPermission: "MOCK_QUOTATION_VERIFY",
      destination: "/workflow/4",
    },
    {
      id: "inspect-delivery",
      reference: "PR-2026-009",
      title: "Office furniture replacement",
      phase: "Completion",
      action: "Inspect delivery",
      assignedAt: "2026-12-17T09:00:00Z",
      requiredPermission: "MOCK_DELIVERY_INSPECT",
      destination: "/workflow/6",
    },
  ],
  workflowSummary: [
    {
      id: "quotations",
      name: "Supplier quotations",
      active: 6,
      awaitingAction: 2,
      completed: 9,
      requiredPermissions: ["MOCK_QUOTATION_VIEW"],
    },
    {
      id: "verify",
      name: "Verify and review",
      active: 3,
      awaitingAction: 2,
      completed: 7,
      requiredPermissions: ["MOCK_QUOTATION_VERIFY"],
    },
    {
      id: "completion",
      name: "Completion",
      active: 4,
      awaitingAction: 3,
      completed: 12,
      requiredPermissions: ["MOCK_DELIVERY_INSPECT"],
    },
  ],
  recentActivities: [
    {
      id: "procurement-activity-1",
      description: "Scanned postal quotation uploaded; manually entered values remain a draft",
      reference: "PR-2026-014",
      timestamp: "2026-12-19T07:00:00Z",
      status: "Draft - unverified",
      requiredPermissions: ["MOCK_QUOTATION_VERIFY"],
    },
    {
      id: "procurement-activity-2",
      description: "Purchase order issued",
      reference: "PR-2026-011",
      timestamp: "2026-12-18T08:30:00Z",
      status: "In Progress",
      requiredPermissions: ["MOCK_PURCHASE_ORDER_MANAGE"],
    },
  ],
  quickActions: [
    {
      id: "manage-quotations",
      label: "Manage supplier quotations",
      destination: "/workflow/3",
      requiredPermissions: ["MOCK_QUOTATION_MANAGE"],
    },
    {
      id: "verify-quotations",
      label: "Verify quotation data",
      destination: "/workflow/4",
      requiredPermissions: ["MOCK_QUOTATION_VERIFY"],
    },
    {
      id: "purchase-orders",
      label: "Manage purchase orders",
      destination: "/workflow/6",
      requiredPermissions: ["MOCK_PURCHASE_ORDER_MANAGE"],
    },
  ],
};

const technicalEvaluator: DashboardOverview = {
  user: {
    fullName: "Nadeesha Perera",
    department: "Engineering",
    designation: "Technical Evaluator",
  },
  statistics: [
    {
      id: "technical-evaluation",
      title: "Technical evaluations pending",
      value: 3,
      requiredPermissions: ["MOCK_TECHNICAL_EVALUATE"],
      destination: "/workflow/5",
    },
    {
      id: "quotes-to-review",
      title: "Verified quotations to review",
      value: 5,
      requiredPermissions: ["MOCK_QUOTATION_VIEW"],
      destination: "/workflow/4",
    },
  ],
  pendingActions: [
    {
      id: "evaluate-bids",
      reference: "PR-2026-019",
      title: "Laboratory safety equipment",
      phase: "Evaluate and decide",
      action: "Evaluate technical bids",
      assignedAt: "2026-12-18T10:30:00Z",
      deadline: "2026-12-24T12:00:00Z",
      requiredPermission: "MOCK_TECHNICAL_EVALUATE",
      destination: "/workflow/5",
    },
  ],
  workflowSummary: [
    {
      id: "verify",
      name: "Verify and review",
      active: 5,
      awaitingAction: 1,
      completed: 8,
      requiredPermissions: ["MOCK_QUOTATION_VIEW"],
    },
    {
      id: "evaluate",
      name: "Evaluate and decide",
      active: 3,
      awaitingAction: 3,
      completed: 2,
      requiredPermissions: ["MOCK_TECHNICAL_EVALUATE"],
    },
  ],
  recentActivities: [
    {
      id: "evaluator-activity-1",
      description: "Technical evaluation assigned",
      reference: "PR-2026-019",
      timestamp: "2026-12-18T10:30:00Z",
      status: "Under Review",
      requiredPermissions: ["MOCK_TECHNICAL_EVALUATE"],
    },
  ],
  quickActions: [
    {
      id: "evaluate-bids",
      label: "Open technical evaluations",
      destination: "/workflow/5",
      requiredPermissions: ["MOCK_TECHNICAL_EVALUATE"],
    },
  ],
};

const administrator: DashboardOverview = {
  user: {
    fullName: "Aisha Perera",
    department: "Engineering",
    designation: "System Administrator",
  },
  statistics: [
    {
      id: "users",
      title: "Registered users",
      value: 4,
      requiredPermissions: ["USER_VIEW"],
      destination: "/admin/users",
    },
  ],
  pendingActions: [],
  workflowSummary: [],
  recentActivities: [],
  quickActions: [
    {
      id: "manage-users",
      label: "Manage users",
      destination: "/admin/users",
      requiredPermissions: ["USER_VIEW"],
    },
    {
      id: "create-user",
      label: "Create user",
      destination: "/admin/users/new",
      requiredPermissions: ["USER_CREATE", "PERMISSION_ASSIGN"],
    },
    {
      id: "role-templates",
      label: "View role templates",
      destination: "/admin/roles",
      requiredPermissions: ["ROLE_VIEW"],
    },
  ],
};

const viewOnlyUser: DashboardOverview = {
  user: {
    fullName: "Nimal Fernando",
    department: "Engineering",
    designation: "Head of Department",
  },
  statistics: [
    {
      id: "users",
      title: "Registered users",
      value: 4,
      requiredPermissions: ["USER_VIEW"],
      destination: "/admin/users",
    },
  ],
  pendingActions: [],
  workflowSummary: [],
  recentActivities: [],
  quickActions: [
    {
      id: "manage-users",
      label: "View users",
      destination: "/admin/users",
      requiredPermissions: ["USER_VIEW"],
    },
  ],
};

const noRelevantData: DashboardOverview = {
  user: { fullName: "Demo User" },
  statistics: [],
  pendingActions: [],
  workflowSummary: [],
  recentActivities: [],
  quickActions: [],
};

const dataEntryOperator: DashboardOverview = {
  user: {
    fullName: "Kasun Jayaweera",
    department: "Procurement",
    designation: "Data Entry Operator",
  },
  statistics: [
    {
      id: "open-quotation-requests",
      title: "Requests awaiting quotations",
      value: 2,
      description: "Phase 3 & 4 postal intake",
      requiredPermissions: ["MOCK_QUOTATION_DRAFT_ENTRY"],
      destination: "/workflow/3",
    },
    {
      id: "drafts-entered",
      title: "Draft quotations pending",
      value: 2,
      description: "Ready to verify or send",
      requiredPermissions: ["MOCK_QUOTATION_DRAFT_ENTRY"],
      destination: "/workflow/4",
    },
    {
      id: "sent-to-applicant",
      title: "Sent to applicant",
      value: 1,
      description: "Awaiting applicant check",
      requiredPermissions: ["MOCK_QUOTATION_VIEW"],
      destination: "/workflow/4",
    },
    {
      id: "supplier-records",
      title: "Registered suppliers",
      value: 10,
      description: "Vendor master directory",
      requiredPermissions: ["MOCK_SUPPLIER_MANAGE"],
      destination: "/suppliers",
    },
  ],
  pendingActions: [
    {
      id: "de-send-14",
      reference: "PR-2026-014",
      title: "Network equipment procurement",
      phase: "Verify and review",
      action: "Review & send draft",
      assignedAt: "2026-12-19T07:00:00Z",
      deadline: "2026-12-21T12:00:00Z",
      requiredPermission: "MOCK_QUOTATION_DRAFT_ENTRY",
      destination: "/workflow/4",
    },
    {
      id: "de-enter-25",
      reference: "PR-2026-025",
      title: "High-capacity lecture hall projectors",
      phase: "Supplier quotations",
      action: "Enter draft quotation",
      assignedAt: "2026-12-18T15:10:00Z",
      deadline: "2026-12-29T12:00:00Z",
      requiredPermission: "MOCK_QUOTATION_DRAFT_ENTRY",
      destination: "/workflow/3",
    },
  ],
  workflowSummary: [
    {
      id: "quotations",
      name: "Supplier quotations",
      active: 1,
      awaitingAction: 1,
      completed: 4,
      requiredPermissions: ["MOCK_QUOTATION_VIEW"],
    },
    {
      id: "verify",
      name: "Verify and review",
      active: 3,
      awaitingAction: 2,
      completed: 5,
      requiredPermissions: ["MOCK_QUOTATION_DRAFT_ENTRY"],
    },
  ],
  recentActivities: [
    {
      id: "de-act-1",
      description: "ABC Technologies draft quotation sent to applicant (ENV-2026-1142)",
      reference: "PR-2026-035",
      timestamp: "2026-12-19T14:20:00Z",
      status: "Sent to Applicant",
      actorName: "Kasun Jayaweera",
      requiredPermissions: ["MOCK_QUOTATION_DRAFT_ENTRY"],
    },
    {
      id: "de-act-2",
      description: "Postal quotation keyed manually for Ceylon Enterprise Networks",
      reference: "PR-2026-014",
      timestamp: "2026-12-19T07:00:00Z",
      status: "Draft - unverified",
      actorName: "Kasun Jayaweera",
      requiredPermissions: ["MOCK_QUOTATION_DRAFT_ENTRY"],
    },
  ],
  quickActions: [
    {
      id: "create-draft-quote",
      label: "Open quotation intake (Phase 3)",
      destination: "/workflow/3",
      requiredPermissions: ["MOCK_QUOTATION_DRAFT_ENTRY"],
    },
    {
      id: "view-draft-queue",
      label: "View drafts awaiting verification",
      destination: "/workflow/4",
      requiredPermissions: ["MOCK_QUOTATION_DRAFT_ENTRY"],
    },
    {
      id: "manage-suppliers",
      label: "Manage supplier directory",
      destination: "/suppliers",
      requiredPermissions: ["MOCK_SUPPLIER_MANAGE"],
    },
  ],
};

export const applicantDashboardFixture = applicant;
export const adminDashboardFixture = administrator;
export const emptyDashboardFixture = noRelevantData;

export const dashboardFixtures: Record<string, DashboardOverview> = {
  "mock-access-token-applicant": applicant,
  "mock-access-token-committee": committee,
  "mock-access-token-procurement": procurementOfficer,
  "mock-access-token-evaluator": technicalEvaluator,
  "mock-access-token-data-entry": dataEntryOperator,
  "mock-access-token-admin": administrator,
  "mock-access-token-viewer": viewOnlyUser,
  "mock-access-token-empty": noRelevantData,
};
