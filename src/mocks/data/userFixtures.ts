import type { UserRecord } from "../../features/admin/users/types/user";
import type { RoleCode } from "../../shared/types/auth";
import { ROLE_TEMPLATE_MAP } from "../../shared/utils/permissions";

export const DEMO_PASSWORD = "University!2026";

export interface SeedAccount {
  accessToken: string;
  /** null: the account cannot sign in (setup pending, suspended or directory-only). */
  password: string | null;
  record: UserRecord;
}

function seed(
  accessToken: string,
  password: string | null,
  record: Omit<UserRecord, "permissions"> & { role: RoleCode | null },
): SeedAccount {
  return {
    accessToken,
    password,
    record: {
      ...record,
      // Each sample user gets the permissions copied from their role's template.
      permissions: record.role ? [...ROLE_TEMPLATE_MAP[record.role].permissions] : [],
    },
  };
}

/** One sample user per role (matrix section 8), plus accounts for edge cases. */
export function createSeedAccounts(): SeedAccount[] {
  return [
    seed("mock-access-token-admin", DEMO_PASSWORD, {
      id: "usr-001",
      fullName: "Aisha Perera",
      email: "aisha.perera@university.edu",
      employeeNumber: "EMP-001",
      designation: "System Administrator",
      department: "Engineering",
      phone: "+94 77 123 4567",
      role: "SYSTEM_ADMIN",
      status: "ACTIVE",
      credentialStatus: "ACTIVE",
    }),
    seed("mock-access-token-pc-chair", DEMO_PASSWORD, {
      id: "usr-002",
      fullName: "Saman Wijesinghe",
      email: "pcchair.saman@university.edu",
      employeeNumber: "EMP-201",
      designation: "Procurement Committee Chair",
      department: "Science",
      phone: "+94 77 201 0201",
      role: "PC_CHAIR",
      status: "ACTIVE",
      credentialStatus: "ACTIVE",
    }),
    seed("mock-access-token-sab", DEMO_PASSWORD, {
      id: "usr-003",
      fullName: "Chamara de Silva",
      email: "sab.chamara@university.edu",
      employeeNumber: "EMP-301",
      designation: "Senior Assistant Bursar",
      department: "Procurement",
      phone: "+94 77 301 0301",
      role: "SAB",
      status: "ACTIVE",
      credentialStatus: "ACTIVE",
    }),
    seed("mock-access-token-ma", DEMO_PASSWORD, {
      id: "usr-004",
      fullName: "Kasun Jayaweera",
      email: "ma.kasun@university.edu",
      employeeNumber: "EMP-351",
      designation: "Management Assistant",
      department: "Procurement",
      phone: "+94 77 351 0351",
      role: "MA",
      status: "ACTIVE",
      credentialStatus: "ACTIVE",
    }),
    seed("mock-access-token-evaluator", DEMO_PASSWORD, {
      id: "usr-005",
      fullName: "Nadeesha Perera",
      email: "evaluator.nadeesha@university.edu",
      employeeNumber: "EMP-401",
      designation: "Technical Evaluator",
      department: "Engineering",
      phone: "+94 77 401 0401",
      role: "TECH_EVALUATOR",
      status: "ACTIVE",
      credentialStatus: "ACTIVE",
    }),
    seed("mock-access-token-applicant", DEMO_PASSWORD, {
      id: "usr-006",
      fullName: "Kavindi Jayawardena",
      email: "applicant.kavindi@university.edu",
      employeeNumber: "EMP-101",
      designation: "Lecturer",
      department: "Engineering",
      phone: "+94 77 101 0101",
      role: "APPLICANT",
      status: "ACTIVE",
      credentialStatus: "ACTIVE",
    }),
    seed("mock-access-token-hod", DEMO_PASSWORD, {
      id: "usr-007",
      fullName: "Nimal Fernando",
      email: "hod.nimal@university.edu",
      employeeNumber: "EMP-014",
      designation: "Head of Department",
      department: "Engineering",
      phone: "+94 77 234 5678",
      role: "HOD",
      status: "ACTIVE",
      credentialStatus: "ACTIVE",
    }),
    // Placeholder sample user for the Dean role.
    seed("mock-access-token-dean", DEMO_PASSWORD, {
      id: "usr-008",
      fullName: "Prof. Lalith Gunasekara",
      email: "dean.lalith@university.edu",
      employeeNumber: "EMP-002",
      designation: "Dean",
      department: "Engineering",
      phone: "+94 77 202 0202",
      role: "DEAN",
      status: "ACTIVE",
      credentialStatus: "ACTIVE",
    }),
    // A second SAB user: rule 5 (preparer is not issuer) needs at least two.
    seed("mock-access-token-sab-2", null, {
      id: "usr-009",
      fullName: "Kamala Silva",
      email: "kamala.silva@university.edu",
      employeeNumber: "EMP-027",
      designation: "Senior Assistant Bursar",
      department: "Finance",
      phone: "+94 77 345 6789",
      role: "SAB",
      status: "SETUP_PENDING",
      credentialStatus: "SETUP_PENDING",
    }),
    seed("mock-access-token-suspended", null, {
      id: "usr-010",
      fullName: "Ruwan Jayasinghe",
      email: "ruwan.jayasinghe@university.edu",
      employeeNumber: "EMP-041",
      designation: "Management Assistant",
      department: "Procurement",
      phone: "+94 77 456 7890",
      role: "MA",
      status: "SUSPENDED",
      credentialStatus: "EXPIRED",
    }),
    seed("mock-access-token-empty", DEMO_PASSWORD, {
      id: "usr-011",
      fullName: "Demo User",
      email: "empty.dashboard@university.edu",
      employeeNumber: "EMP-501",
      designation: "Staff Member",
      department: "Administration",
      phone: "",
      role: null,
      status: "ACTIVE",
      credentialStatus: "ACTIVE",
    }),
  ];
}
