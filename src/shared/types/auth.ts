/**
 * Permission codes from the Roles and Permissions Matrix (section 5).
 * Access always comes from a user's own permissions, never from their role.
 */
export type PermissionCode =
  // 5.1 User management and audit
  | "USER_VIEW"
  | "USER_CREATE"
  | "USER_UPDATE"
  | "USER_SUSPEND"
  | "USER_RESET_CREDENTIALS"
  | "PERMISSION_ASSIGN"
  | "ROLE_VIEW"
  | "AUDIT_VIEW"
  // 5.2 Requests and budget
  | "REQUEST_CREATE"
  | "REQUEST_VIEW_OWN"
  | "REQUEST_VIEW_ALL"
  | "REQUEST_RECALL"
  | "PROCUREMENT_VIEW_DEPARTMENT"
  | "PROCUREMENT_VIEW_FACULTY"
  | "BUDGET_CHECK"
  // 5.3 Committee review
  | "COMMITTEE_REVIEW"
  | "COMMITTEE_DECIDE"
  // 5.4 Suppliers and RFQs
  | "SUPPLIER_VIEW"
  | "SUPPLIER_MANAGE"
  | "RFQ_VIEW"
  | "RFQ_MANAGE"
  // 5.5 Quotations
  | "QUOTATION_UPLOAD"
  | "QUOTATION_ENTER"
  | "QUOTATION_VERIFY"
  | "QUOTATION_VIEW_ALL"
  | "QUOTATION_VIEW_OWN_REQUEST"
  // 5.6 Technical review and evaluation
  | "TECH_REVIEW_SUBMIT"
  | "EVALUATION_VIEW"
  | "EVALUATION_TECHNICAL"
  | "EVALUATION_FINANCIAL"
  | "EVALUATION_SUBMIT"
  | "JUSTIFICATION_SUBMIT"
  // 5.7 Approval
  | "JUSTIFICATION_APPROVE"
  | "APPROVAL_FINAL"
  // 5.8 Purchase orders, delivery and acceptance
  | "PO_VIEW"
  | "PO_PREPARE"
  | "PO_ISSUE"
  | "DELIVERY_RECORD"
  | "INSPECTION_RECORD"
  | "ACCEPTANCE_SUBMIT"
  | "ORDER_RETURN"
  | "ASSET_REGISTER"
  // 5.9 Reports
  | "REPORT_VIEW";

/** Role codes from the Roles and Permissions Matrix (section 2). */
export type RoleCode =
  | "SYSTEM_ADMIN"
  | "PC_CHAIR"
  | "SAB"
  | "MA"
  | "TECH_EVALUATOR"
  | "APPLICANT"
  | "HOD"
  | "DEAN";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  employeeNumber?: string;
  designation?: string;
  department?: string;
  phone?: string;
  /** The user's role label (users.role_id). Access still comes from permissions. */
  role?: RoleCode | null;
  mustChangePassword?: boolean;
  permissions: PermissionCode[];
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}
