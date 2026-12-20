export type PermissionCode =
  | "USER_VIEW"
  | "USER_CREATE"
  | "USER_UPDATE"
  | "USER_SUSPEND"
  | "USER_RESET_CREDENTIALS"
  | "PERMISSION_ASSIGN"
  | "ROLE_VIEW"
  | "MOCK_REQUEST_VIEW"
  | "MOCK_REQUEST_CREATE"
  | "MOCK_REQUEST_REVIEW"
  | "MOCK_BUDGET_REVIEW"
  | "MOCK_REQUEST_APPROVE"
  | "MOCK_QUOTATION_VIEW"
  | "MOCK_QUOTATION_MANAGE"
  | "MOCK_QUOTATION_DRAFT_ENTRY"
  | "MOCK_QUOTATION_VERIFY"
  | "MOCK_SUPPLIER_MANAGE"
  | "MOCK_TECHNICAL_COMMENT"
  | "MOCK_TECHNICAL_EVALUATE"
  | "MOCK_EVALUATION_REVIEW"
  | "MOCK_PURCHASE_ORDER_MANAGE"
  | "MOCK_DELIVERY_INSPECT";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  employeeNumber?: string;
  designation?: string;
  department?: string;
  phone?: string;
  permissions: PermissionCode[];
  mustChangePassword: boolean;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}
