import type { PermissionCode } from "../types/auth";

export interface PermissionMeta {
  code: PermissionCode;
  label: string;
  description: string;
  category: "Administration" | "Procurement Workflow";
}

export const PERMISSION_CATALOG: readonly PermissionMeta[] = [
  {
    code: "USER_VIEW",
    label: "View users",
    description: "Inspect user directory records, status, and department details.",
    category: "Administration",
  },
  {
    code: "USER_CREATE",
    label: "Create users",
    description: "Provision new university staff accounts with temporary credentials.",
    category: "Administration",
  },
  {
    code: "USER_UPDATE",
    label: "Update users",
    description: "Modify user profile details such as designation, department, and phone.",
    category: "Administration",
  },
  {
    code: "USER_SUSPEND",
    label: "Suspend or reactivate users",
    description: "Temporarily disable or restore account sign-in access.",
    category: "Administration",
  },
  {
    code: "USER_RESET_CREDENTIALS",
    label: "Reset credentials",
    description: "Issue a new temporary password and enforce first-login reset.",
    category: "Administration",
  },
  {
    code: "PERMISSION_ASSIGN",
    label: "Assign permissions",
    description: "Grant or revoke direct permission codes on user accounts.",
    category: "Administration",
  },
  {
    code: "ROLE_VIEW",
    label: "View role templates",
    description: "Browse reference role templates for quick permission pre-selection.",
    category: "Administration",
  },
  {
    code: "MOCK_REQUEST_VIEW",
    label: "View procurement requests",
    description: "View submitted procurement requests and track status across phases.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_REQUEST_CREATE",
    label: "Create & update requests",
    description: "Draft, submit, and revise procurement requests returned for modification.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_REQUEST_REVIEW",
    label: "Review requests",
    description: "Perform committee review and send requests back or forward for approval.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_BUDGET_REVIEW",
    label: "Check budget availability",
    description: "Verify departmental budget allocation and sign off financial readiness.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_REQUEST_APPROVE",
    label: "Approve requests",
    description: "Grant committee approval to proceed to supplier quotation solicitation.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_QUOTATION_VIEW",
    label: "View supplier quotations",
    description: "Inspect submitted supplier quotations, pricing, and lead times.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_QUOTATION_MANAGE",
    label: "Manage supplier quotations",
    description: "Record new supplier quotations and update RFQ comparisons.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_QUOTATION_DRAFT_ENTRY",
    label: "Enter draft quotations",
    description: "Upload scanned postal quotations and manually key draft quotation details for verification.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_QUOTATION_VERIFY",
    label: "Verify quotation data",
    description: "Perform side-by-side verification of drafted quotation data against scanned documents.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_SUPPLIER_MANAGE",
    label: "Manage supplier records",
    description: "Add and update vendor master records (suppliers do not have user accounts or login roles).",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_TECHNICAL_COMMENT",
    label: "Add technical comments",
    description: "Provide technical clarifications and specification feedback on items.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_TECHNICAL_EVALUATE",
    label: "Evaluate technical bids",
    description: "Score supplier bids across weighted technical evaluation criteria.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_EVALUATION_REVIEW",
    label: "Review evaluation decisions",
    description: "Review technical evaluation scorecards and confirm award recommendations.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_PURCHASE_ORDER_MANAGE",
    label: "Manage purchase orders",
    description: "Generate and issue official university purchase orders to awarded suppliers.",
    category: "Procurement Workflow",
  },
  {
    code: "MOCK_DELIVERY_INSPECT",
    label: "Inspect deliveries",
    description: "Record goods receipt inspection checks and close out procurements.",
    category: "Procurement Workflow",
  },
] as const;

export const PERMISSION_MAP: Record<PermissionCode, PermissionMeta> =
  Object.fromEntries(
    PERMISSION_CATALOG.map((item) => [item.code, item]),
  ) as Record<PermissionCode, PermissionMeta>;

export interface RoleTemplateDef {
  name: string;
  label: string;
  description: string;
  permissions: PermissionCode[];
}

export const ROLE_TEMPLATES: readonly RoleTemplateDef[] = [
  {
    name: "SYSTEM_ADMIN",
    label: "System Administrator",
    description: "Full user lifecycle management, credential resets, and permission administration.",
    permissions: [
      "USER_VIEW",
      "USER_CREATE",
      "USER_UPDATE",
      "USER_SUSPEND",
      "USER_RESET_CREDENTIALS",
      "PERMISSION_ASSIGN",
      "ROLE_VIEW",
    ],
  },
  {
    name: "APPLICANT",
    label: "Department Applicant",
    description: "Originates departmental procurement requests and responds with technical clarifications.",
    permissions: [
      "MOCK_REQUEST_VIEW",
      "MOCK_REQUEST_CREATE",
      "MOCK_TECHNICAL_COMMENT",
    ],
  },
  {
    name: "HOD",
    label: "Head of Department",
    description: "Reviews departmental requests, monitors budget alignment, and approves submissions.",
    permissions: [
      "MOCK_REQUEST_VIEW",
      "MOCK_REQUEST_REVIEW",
      "MOCK_REQUEST_APPROVE",
    ],
  },
  {
    name: "DEAN",
    label: "Faculty Dean",
    description: "Provides senior faculty-level request review and final committee approval.",
    permissions: [
      "MOCK_REQUEST_VIEW",
      "MOCK_REQUEST_REVIEW",
      "MOCK_REQUEST_APPROVE",
    ],
  },
  {
    name: "FINANCE_OFFICER",
    label: "Finance Officer",
    description: "Verifies departmental budget availability before procurement advances to RFQ.",
    permissions: [
      "MOCK_REQUEST_VIEW",
      "MOCK_BUDGET_REVIEW",
    ],
  },
  {
    name: "PROCUREMENT_OFFICER",
    label: "Procurement Officer",
    description: "Coordinates supplier quotations, manages vendor records, verifies drafts, issues POs, and inspects deliveries.",
    permissions: [
      "MOCK_QUOTATION_VIEW",
      "MOCK_QUOTATION_MANAGE",
      "MOCK_QUOTATION_VERIFY",
      "MOCK_SUPPLIER_MANAGE",
      "MOCK_PURCHASE_ORDER_MANAGE",
      "MOCK_DELIVERY_INSPECT",
    ],
  },
  {
    name: "TECHNICAL_EVALUATOR",
    label: "Technical Evaluator",
    description: "Scores supplier bids against technical criteria and reviews evaluation outcomes.",
    permissions: [
      "MOCK_QUOTATION_VIEW",
      "MOCK_TECHNICAL_EVALUATE",
      "MOCK_EVALUATION_REVIEW",
    ],
  },
  {
    name: "DATA_ENTRY OPERATOR",
    label: "Data Entry Operator",
    description: "Uploads scanned postal quotations, maintains supplier records, manually keys draft quotation details, and sends drafts to applicants for verification.",
    permissions: [
      "MOCK_REQUEST_VIEW",
      "MOCK_QUOTATION_VIEW",
      "MOCK_QUOTATION_DRAFT_ENTRY",
      "MOCK_SUPPLIER_MANAGE",
    ],
  },
];
