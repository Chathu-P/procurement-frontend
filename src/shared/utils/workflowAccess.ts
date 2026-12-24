import type { PermissionCode } from "../types/auth";

export type WorkflowPhase = 1 | 2 | 3 | 4 | 5 | 6;

export const WORKFLOW_PHASES: readonly WorkflowPhase[] = [1, 2, 3, 4, 5, 6];

/**
 * Permissions that give access to each workflow phase. Holding any one of them
 * shows the phase. The sets reproduce the "Workflow phases" column of the
 * roles table (matrix section 2) from the role templates' permissions; view-only
 * permissions such as REQUEST_VIEW_ALL or PO_VIEW do not open a phase on their own.
 */
export const PHASE_ACCESS_PERMISSIONS: Record<WorkflowPhase, readonly PermissionCode[]> = {
  1: ["REQUEST_CREATE", "PROCUREMENT_VIEW_DEPARTMENT", "PROCUREMENT_VIEW_FACULTY"],
  2: [
    "BUDGET_CHECK",
    "COMMITTEE_REVIEW",
    "COMMITTEE_DECIDE",
    "REQUEST_RECALL",
    "PROCUREMENT_VIEW_DEPARTMENT",
    "PROCUREMENT_VIEW_FACULTY",
  ],
  3: ["SUPPLIER_MANAGE", "RFQ_MANAGE", "QUOTATION_UPLOAD", "QUOTATION_ENTER"],
  4: [
    "QUOTATION_UPLOAD",
    "QUOTATION_ENTER",
    "QUOTATION_VERIFY",
    "QUOTATION_VIEW_OWN_REQUEST",
    "TECH_REVIEW_SUBMIT",
    "PROCUREMENT_VIEW_DEPARTMENT",
    "PROCUREMENT_VIEW_FACULTY",
  ],
  5: [
    "EVALUATION_TECHNICAL",
    "EVALUATION_FINANCIAL",
    "EVALUATION_SUBMIT",
    "JUSTIFICATION_SUBMIT",
    "JUSTIFICATION_APPROVE",
    "APPROVAL_FINAL",
  ],
  6: [
    "PO_PREPARE",
    "PO_ISSUE",
    "DELIVERY_RECORD",
    "INSPECTION_RECORD",
    "ACCEPTANCE_SUBMIT",
    "ORDER_RETURN",
    "ASSET_REGISTER",
  ],
};

type HasPermission = (permission: PermissionCode) => boolean;

export function canAccessPhase(hasPermission: HasPermission, phase: number): boolean {
  const required = PHASE_ACCESS_PERMISSIONS[phase as WorkflowPhase];
  return Boolean(required?.some(hasPermission));
}

export function accessiblePhases(hasPermission: HasPermission): WorkflowPhase[] {
  return WORKFLOW_PHASES.filter((phase) => canAccessPhase(hasPermission, phase));
}

/**
 * Procurement permissions that let a user act on a request (as opposed to only
 * viewing it). Users with none of these, such as HOD and Dean, are read-only.
 */
export const WORKFLOW_ACTION_PERMISSIONS: readonly PermissionCode[] = [
  "REQUEST_CREATE",
  "REQUEST_RECALL",
  "BUDGET_CHECK",
  "COMMITTEE_REVIEW",
  "COMMITTEE_DECIDE",
  "SUPPLIER_MANAGE",
  "RFQ_MANAGE",
  "QUOTATION_UPLOAD",
  "QUOTATION_ENTER",
  "QUOTATION_VERIFY",
  "TECH_REVIEW_SUBMIT",
  "EVALUATION_TECHNICAL",
  "EVALUATION_FINANCIAL",
  "EVALUATION_SUBMIT",
  "JUSTIFICATION_SUBMIT",
  "JUSTIFICATION_APPROVE",
  "APPROVAL_FINAL",
  "PO_PREPARE",
  "PO_ISSUE",
  "DELIVERY_RECORD",
  "INSPECTION_RECORD",
  "ACCEPTANCE_SUBMIT",
  "ORDER_RETURN",
  "ASSET_REGISTER",
];

export function canActOnWorkflow(hasPermission: HasPermission): boolean {
  return WORKFLOW_ACTION_PERMISSIONS.some(hasPermission);
}
