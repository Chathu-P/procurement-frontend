import type { PermissionCode, RoleCode } from "../types/auth";

/**
 * Source of truth: "Roles and Permissions Matrix – Proposal" (Draft v0.1).
 * Section 5 gives the permissions and their meanings, section 2 the roles.
 */

export type PermissionCategory =
  | "User management and audit"
  | "Requests and budget"
  | "Committee review"
  | "Suppliers and RFQs"
  | "Quotations"
  | "Technical review and evaluation"
  | "Approval"
  | "Purchase orders, delivery and acceptance"
  | "Reports";

/** Categories in the order the matrix lists them (sections 5.1–5.9). */
export const PERMISSION_CATEGORIES: readonly PermissionCategory[] = [
  "User management and audit",
  "Requests and budget",
  "Committee review",
  "Suppliers and RFQs",
  "Quotations",
  "Technical review and evaluation",
  "Approval",
  "Purchase orders, delivery and acceptance",
  "Reports",
];

export interface PermissionMeta {
  code: PermissionCode;
  label: string;
  description: string;
  category: PermissionCategory;
}

export const PERMISSION_CATALOG: readonly PermissionMeta[] = [
  // 5.1 User management and audit
  { code: "USER_VIEW", label: "View users", description: "View users.", category: "User management and audit" },
  { code: "USER_CREATE", label: "Create users", description: "Create users.", category: "User management and audit" },
  { code: "USER_UPDATE", label: "Edit user details", description: "Edit user details.", category: "User management and audit" },
  { code: "USER_SUSPEND", label: "Suspend and reactivate users", description: "Suspend and reactivate users.", category: "User management and audit" },
  { code: "USER_RESET_CREDENTIALS", label: "Send setup or reset link", description: "Send a new setup or reset link.", category: "User management and audit" },
  { code: "PERMISSION_ASSIGN", label: "Assign permissions", description: "Add or remove a user's permissions.", category: "User management and audit" },
  { code: "ROLE_VIEW", label: "View role templates", description: "View role templates and the permission list.", category: "User management and audit" },
  { code: "AUDIT_VIEW", label: "View audit history", description: "View audit history (not assigned to any role yet).", category: "User management and audit" },

  // 5.2 Requests and budget
  {
    code: "REQUEST_CREATE",
    label: "Create and submit own requests",
    description:
      "Create, edit and submit own requests while the status is DRAFT. After submission, the application stays locked, including after recall. Corrections must be submitted as a new application.",
    category: "Requests and budget",
  },
  {
    code: "REQUEST_VIEW_OWN",
    label: "View own requests",
    description: "View own requests and their progress through purchase order, delivery and acceptance.",
    category: "Requests and budget",
  },
  { code: "REQUEST_VIEW_ALL", label: "View all requests", description: "View all requests.", category: "Requests and budget" },
  {
    code: "REQUEST_RECALL",
    label: "Recall/close a request",
    description:
      "Recall/close a submitted request and record the reason. The original application remains locked; the applicant must submit corrections as a new application.",
    category: "Requests and budget",
  },
  {
    code: "PROCUREMENT_VIEW_DEPARTMENT",
    label: "View department procurement",
    description: "View the procurement process of the own department, read-only.",
    category: "Requests and budget",
  },
  {
    code: "PROCUREMENT_VIEW_FACULTY",
    label: "View faculty procurement",
    description: "View the procurement process of the own faculty, read-only.",
    category: "Requests and budget",
  },
  { code: "BUDGET_CHECK", label: "Verify budget availability", description: "Verify budget availability.", category: "Requests and budget" },

  // 5.3 Committee review
  { code: "COMMITTEE_REVIEW", label: "Review requests", description: "Review a request and record comments.", category: "Committee review" },
  {
    code: "COMMITTEE_DECIDE",
    label: "Record committee decision",
    description: "Record the decision: approve, modify, reject, clarify, defer.",
    category: "Committee review",
  },

  // 5.4 Suppliers and RFQs
  { code: "SUPPLIER_VIEW", label: "View suppliers", description: "View suppliers.", category: "Suppliers and RFQs" },
  {
    code: "SUPPLIER_MANAGE",
    label: "Manage suppliers",
    description: "Register suppliers and enter or edit their details.",
    category: "Suppliers and RFQs",
  },
  { code: "RFQ_VIEW", label: "View RFQs", description: "View RFQs and response tracking.", category: "Suppliers and RFQs" },
  {
    code: "RFQ_MANAGE",
    label: "Manage RFQs",
    description: "Prepare RFQs, track dispatch, delivery and responses.",
    category: "Suppliers and RFQs",
  },

  // 5.5 Quotations
  {
    code: "QUOTATION_UPLOAD",
    label: "Upload scanned quotations",
    description: "Upload scanned quotations, record the received date.",
    category: "Quotations",
  },
  {
    code: "QUOTATION_ENTER",
    label: "Enter quotation data",
    description: "Correct the AI draft and enter quotation data.",
    category: "Quotations",
  },
  {
    code: "QUOTATION_VERIFY",
    label: "Verify quotation data",
    description: "Verify the data against the original document.",
    category: "Quotations",
  },
  { code: "QUOTATION_VIEW_ALL", label: "View verified quotations", description: "View verified quotations.", category: "Quotations" },
  {
    code: "QUOTATION_VIEW_OWN_REQUEST",
    label: "View quotations of own requests",
    description: "View the quotations of own requests.",
    category: "Quotations",
  },

  // 5.6 Technical review and evaluation
  {
    code: "TECH_REVIEW_SUBMIT",
    label: "Give technical comments",
    description: "Give technical comments on the quotations of own request.",
    category: "Technical review and evaluation",
  },
  { code: "EVALUATION_VIEW", label: "View evaluation reports", description: "View evaluation reports.", category: "Technical review and evaluation" },
  {
    code: "EVALUATION_TECHNICAL",
    label: "Technical evaluation",
    description: "Record the technical compliance of each bid.",
    category: "Technical review and evaluation",
  },
  {
    code: "EVALUATION_FINANCIAL",
    label: "Financial evaluation",
    description: "Financial evaluation, identify the lowest evaluated responsive bid.",
    category: "Technical review and evaluation",
  },
  {
    code: "EVALUATION_SUBMIT",
    label: "Submit evaluation report",
    description: "Submit the evaluation report and recommendation to the committee.",
    category: "Technical review and evaluation",
  },
  {
    code: "JUSTIFICATION_SUBMIT",
    label: "Submit price justification",
    description: "Submit the justification for a higher-priced bid.",
    category: "Technical review and evaluation",
  },

  // 5.7 Approval
  {
    code: "JUSTIFICATION_APPROVE",
    label: "Approve price justification",
    description: "Approve or reject a price-deviation justification.",
    category: "Approval",
  },
  {
    code: "APPROVAL_FINAL",
    label: "Final approval",
    description: "Approve or decline with the signature, within the delegated limit.",
    category: "Approval",
  },

  // 5.8 Purchase orders, delivery and acceptance
  { code: "PO_VIEW", label: "View purchase orders", description: "View purchase orders.", category: "Purchase orders, delivery and acceptance" },
  { code: "PO_PREPARE", label: "Prepare purchase orders", description: "Prepare a purchase order.", category: "Purchase orders, delivery and acceptance" },
  {
    code: "PO_ISSUE",
    label: "Issue purchase orders",
    description: "Authorise and issue a purchase order.",
    category: "Purchase orders, delivery and acceptance",
  },
  {
    code: "DELIVERY_RECORD",
    label: "Record delivery",
    description: "Record expected and actual delivery.",
    category: "Purchase orders, delivery and acceptance",
  },
  {
    code: "INSPECTION_RECORD",
    label: "Record inspection result",
    description: "Record the inspection result of delivered goods (pass or fail).",
    category: "Purchase orders, delivery and acceptance",
  },
  {
    code: "ACCEPTANCE_SUBMIT",
    label: "Submit acceptance report",
    description: "Submit the acceptance report and the acceptance date after a passed inspection.",
    category: "Purchase orders, delivery and acceptance",
  },
  {
    code: "ORDER_RETURN",
    label: "Return the order",
    description: "Return the order and record the return and its date after a failed inspection.",
    category: "Purchase orders, delivery and acceptance",
  },
  { code: "ASSET_REGISTER", label: "Register assets", description: "Register accepted assets.", category: "Purchase orders, delivery and acceptance" },

  // 5.9 Reports
  {
    code: "REPORT_VIEW",
    label: "View reports",
    description: "View procurement reports and the delay dashboard.",
    category: "Reports",
  },
] as const;

export const PERMISSION_MAP: Record<PermissionCode, PermissionMeta> =
  Object.fromEntries(
    PERMISSION_CATALOG.map((item) => [item.code, item]),
  ) as Record<PermissionCode, PermissionMeta>;

export interface RoleTemplateDef {
  name: RoleCode;
  label: string;
  description: string;
  /** Workflow phases the role works in, as listed in section 2 of the matrix. */
  phases: readonly number[];
  permissions: PermissionCode[];
}

const ALL_PERMISSIONS_EXCEPT_AUDIT: PermissionCode[] = PERMISSION_CATALOG.map(
  (p) => p.code,
).filter((code) => code !== "AUDIT_VIEW");

/**
 * Role templates. A role is a template: choosing one pre-fills the user's
 * permissions, which the administrator can still adjust one by one.
 */
export const ROLE_TEMPLATES: readonly RoleTemplateDef[] = [
  {
    name: "SYSTEM_ADMIN",
    label: "System Administrator",
    description:
      "Creates users, assigns their permissions and manages accounts. Holds all user-management permissions and all procurement permissions, so the administrator can participate in every workflow phase. All actions remain subject to the separation-of-duties rules.",
    phases: [1, 2, 3, 4, 5, 6],
    permissions: ALL_PERMISSIONS_EXCEPT_AUDIT,
  },
  {
    name: "PC_CHAIR",
    label: "Procurement Committee Chair",
    description:
      "Reviews requests and records committee decisions. Recalls a request when changes are needed; the recalled request stays locked and the applicant submits the corrections as a new application. Approves price-deviation justifications. Gives final approval or decline with the signature.",
    phases: [2, 5],
    permissions: [
      "REQUEST_VIEW_ALL",
      "REQUEST_RECALL",
      "COMMITTEE_REVIEW",
      "COMMITTEE_DECIDE",
      "SUPPLIER_VIEW",
      "RFQ_VIEW",
      "QUOTATION_VIEW_ALL",
      "EVALUATION_VIEW",
      "JUSTIFICATION_APPROVE",
      "APPROVAL_FINAL",
      "PO_VIEW",
      "REPORT_VIEW",
    ],
  },
  {
    name: "SAB",
    label: "Senior Assistant Bursar",
    description:
      "Checks budget, manages suppliers and RFQs, verifies quotation data, prepares and issues purchase orders.",
    phases: [2, 3, 4, 6],
    permissions: [
      "REQUEST_VIEW_ALL",
      "BUDGET_CHECK",
      "SUPPLIER_VIEW",
      "SUPPLIER_MANAGE",
      "RFQ_VIEW",
      "RFQ_MANAGE",
      "QUOTATION_VERIFY",
      "QUOTATION_VIEW_ALL",
      "EVALUATION_VIEW",
      "PO_VIEW",
      "PO_PREPARE",
      "PO_ISSUE",
      "REPORT_VIEW",
    ],
  },
  {
    name: "MA",
    label: "Management Assistant",
    description:
      "Uploads scans, enters quotation data, enters supplier details, records delivery, registers assets.",
    phases: [3, 4, 6],
    permissions: [
      "REQUEST_VIEW_ALL",
      "SUPPLIER_VIEW",
      "SUPPLIER_MANAGE",
      "RFQ_VIEW",
      "QUOTATION_UPLOAD",
      "QUOTATION_ENTER",
      "QUOTATION_VIEW_ALL",
      "PO_VIEW",
      "DELIVERY_RECORD",
      "ASSET_REGISTER",
    ],
  },
  {
    name: "TECH_EVALUATOR",
    label: "Technical Evaluator",
    description:
      "Technical evaluation and evaluation report, views purchase orders, inspects delivered goods.",
    phases: [5, 6],
    permissions: [
      "REQUEST_VIEW_ALL",
      "QUOTATION_VIEW_ALL",
      "EVALUATION_VIEW",
      "EVALUATION_TECHNICAL",
      "EVALUATION_FINANCIAL",
      "EVALUATION_SUBMIT",
      "JUSTIFICATION_SUBMIT",
      "PO_VIEW",
      "INSPECTION_RECORD",
    ],
  },
  {
    name: "APPLICANT",
    label: "Applicant (Requester)",
    description:
      "Creates requests (locked once submitted), reviews the technical review of the quotations for own requests, and after delivery submits the acceptance report or records the return of the order.",
    phases: [1, 4, 6],
    permissions: [
      "REQUEST_CREATE",
      "REQUEST_VIEW_OWN",
      "QUOTATION_VIEW_OWN_REQUEST",
      "TECH_REVIEW_SUBMIT",
      "ACCEPTANCE_SUBMIT",
      "ORDER_RETURN",
    ],
  },
  {
    name: "HOD",
    label: "Head of Department",
    description: "Read-only view of the procurement process of the own department.",
    phases: [1, 2, 4],
    permissions: ["PROCUREMENT_VIEW_DEPARTMENT"],
  },
  {
    name: "DEAN",
    label: "Dean",
    description: "Read-only view of the procurement process of the whole faculty.",
    phases: [1, 2, 4],
    permissions: ["PROCUREMENT_VIEW_FACULTY"],
  },
];

export const ROLE_TEMPLATE_MAP: Record<RoleCode, RoleTemplateDef> =
  Object.fromEntries(ROLE_TEMPLATES.map((t) => [t.name, t])) as Record<
    RoleCode,
    RoleTemplateDef
  >;

export function getRoleLabel(role: RoleCode | null | undefined): string {
  return role ? ROLE_TEMPLATE_MAP[role]?.label ?? role : "No role";
}

export function isRoleCode(value: string | null | undefined): value is RoleCode {
  return Boolean(value && value in ROLE_TEMPLATE_MAP);
}
