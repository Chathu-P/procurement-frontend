import { expect, test } from "vitest";
import {
  PERMISSION_CATALOG,
  ROLE_TEMPLATE_MAP,
  ROLE_TEMPLATES,
} from "../shared/utils/permissions";
import { accessiblePhases } from "../shared/utils/workflowAccess";

// Figures from the Roles and Permissions Matrix, sections 2 and 5.
const EXPECTED_PERMISSION_COUNTS = {
  SYSTEM_ADMIN: 42,
  PC_CHAIR: 12,
  SAB: 13,
  MA: 10,
  TECH_EVALUATOR: 9,
  APPLICANT: 6,
  HOD: 1,
  DEAN: 1,
} as const;

const EXPECTED_ROLE_LABELS = {
  SYSTEM_ADMIN: "System Administrator",
  PC_CHAIR: "Procurement Committee Chair",
  SAB: "Senior Assistant Bursar",
  MA: "Management Assistant",
  TECH_EVALUATOR: "Technical Evaluator",
  APPLICANT: "Applicant (Requester)",
  HOD: "Head of Department",
  DEAN: "Dean",
} as const;

test("catalogue has the 43 permissions of the matrix, each once", () => {
  const codes = PERMISSION_CATALOG.map((p) => p.code);
  expect(codes).toHaveLength(43);
  expect(new Set(codes).size).toBe(43);
});

test("there are exactly the 8 roles, with the names from the reference", () => {
  expect(
    Object.fromEntries(ROLE_TEMPLATES.map((t) => [t.name, t.label])),
  ).toEqual(EXPECTED_ROLE_LABELS);
});

test("each role template has the matrix's permission count, 94 rows in total", () => {
  for (const [role, count] of Object.entries(EXPECTED_PERMISSION_COUNTS)) {
    const template = ROLE_TEMPLATE_MAP[role as keyof typeof EXPECTED_PERMISSION_COUNTS];
    expect(new Set(template.permissions).size, role).toBe(count);
  }
  const rows = ROLE_TEMPLATES.reduce((sum, t) => sum + t.permissions.length, 0);
  expect(rows).toBe(94);
});

test("the administrator holds every permission except AUDIT_VIEW", () => {
  const admin = ROLE_TEMPLATE_MAP.SYSTEM_ADMIN.permissions;
  expect(admin).not.toContain("AUDIT_VIEW");
  expect(ROLE_TEMPLATES.some((t) => t.permissions.includes("AUDIT_VIEW"))).toBe(false);
});

test("every template's permissions open exactly the workflow phases the matrix lists", () => {
  for (const template of ROLE_TEMPLATES) {
    const phases = accessiblePhases((p) => template.permissions.includes(p));
    expect(phases, template.name).toEqual([...template.phases]);
  }
});

test("applicants never receive supplier, quotation-editing, evaluation or approval permissions", () => {
  const forbidden = [
    "SUPPLIER_VIEW",
    "SUPPLIER_MANAGE",
    "QUOTATION_UPLOAD",
    "QUOTATION_ENTER",
    "QUOTATION_VERIFY",
    "EVALUATION_TECHNICAL",
    "EVALUATION_FINANCIAL",
    "EVALUATION_SUBMIT",
    "JUSTIFICATION_APPROVE",
    "APPROVAL_FINAL",
  ];
  for (const code of forbidden) {
    expect(ROLE_TEMPLATE_MAP.APPLICANT.permissions).not.toContain(code);
  }
});
