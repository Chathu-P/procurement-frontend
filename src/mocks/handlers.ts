import { http, HttpResponse } from "msw";
import type {
  AuthUser,
  LoginResponse,
  PermissionCode,
} from "../shared/types/auth";
import type { UserRecord } from "../features/admin/users/types/user";
import type { DashboardOverview } from "../features/dashboard/types/dashboard";
import type {
  CreateSupplierPayload,
  SupplierRecord,
} from "../features/suppliers/types/supplier";
import type {
  CreateProcurementPayload,
  DeliveryInspectionInfo,
  DraftQuotationPayload,
  ProcurementRequest,
  SupplierQuotation,
  VerifyQuotationPayload,
} from "../features/workflow/types/workflow";
import { dashboardFixtures } from "./data/dashboardFixtures";
import { initialSuppliers } from "./data/supplierFixtures";
import { initialWorkflowRequests } from "./data/workflowFixtures";

interface CreatedMockAccount {
  accessToken: string;
  password: string;
  user: AuthUser;
}

interface CreateUserBody {
  fullName?: string;
  email?: string;
  employeeNumber?: string;
  designation?: string;
  department?: string;
  phone?: string;
  permissionIds?: PermissionCode[];
  initialPassword?: string;
  mustChangePassword?: boolean;
}

const createdMockAccounts: CreatedMockAccount[] = [];
const updatedDemoPasswords = new Map<string, string>();

const seedDirectoryUsers: UserRecord[] = [
  {
    id: "usr-001",
    fullName: "Aisha Perera",
    email: "aisha.perera@university.edu",
    employeeNumber: "EMP-001",
    designation: "System Administrator",
    department: "Engineering",
    phone: "+94 77 123 4567",
    status: "ACTIVE",
    permissions: [
      "USER_VIEW",
      "USER_CREATE",
      "USER_UPDATE",
      "USER_SUSPEND",
      "USER_RESET_CREDENTIALS",
      "PERMISSION_ASSIGN",
      "ROLE_VIEW",
    ],
    credentialStatus: "ACTIVE",
  },
  {
    id: "usr-002",
    fullName: "Nimal Fernando",
    email: "nimal.fernando@university.edu",
    employeeNumber: "EMP-014",
    designation: "Head of Department",
    department: "Engineering",
    phone: "+94 77 234 5678",
    status: "ACTIVE",
    permissions: ["USER_VIEW"],
    credentialStatus: "ACTIVE",
  },
  {
    id: "usr-003",
    fullName: "Kamala Silva",
    email: "kamala.silva@university.edu",
    employeeNumber: "EMP-027",
    designation: "Finance Officer",
    department: "Finance",
    phone: "+94 77 345 6789",
    status: "SETUP_PENDING",
    permissions: ["MOCK_REQUEST_VIEW", "MOCK_BUDGET_REVIEW"],
    credentialStatus: "SETUP_PENDING",
  },
  {
    id: "usr-004",
    fullName: "Ruwan Jayasinghe",
    email: "ruwan.jayasinghe@university.edu",
    employeeNumber: "EMP-041",
    designation: "Procurement Officer",
    department: "Procurement",
    phone: "+94 77 456 7890",
    status: "SUSPENDED",
    permissions: ["MOCK_QUOTATION_VIEW"],
    credentialStatus: "EXPIRED",
  },
];

let workflowStore: ProcurementRequest[] = structuredClone(initialWorkflowRequests);
let supplierStore: SupplierRecord[] = structuredClone(initialSuppliers);

const systemAdmin: LoginResponse = {
  accessToken: "mock-access-token-admin",
  user: {
    id: "usr-001",
    fullName: "Aisha Perera",
    email: "aisha.perera@university.edu",
    employeeNumber: "EMP-001",
    designation: "System Administrator",
    department: "Engineering",
    phone: "+94 77 123 4567",
    mustChangePassword: false,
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
};

function actorNameFromToken(token?: string): string {
  const map: Record<string, string> = {
    "mock-access-token-admin": "Aisha Perera",
    "mock-access-token-viewer": "Nimal Fernando",
    "mock-access-token-applicant": "Kavindi Jayawardena",
    "mock-access-token-committee": "Saman Wijesinghe",
    "mock-access-token-procurement": "Chamara de Silva",
    "mock-access-token-evaluator": "Nadeesha Perera",
    "mock-access-token-data-entry": "Kasun Jayaweera",
  };
  if (token && map[token]) return map[token];
  const created = createdMockAccounts.find((a) => a.accessToken === token);
  return created?.user.fullName ?? "University Staff";
}

function getAllDirectoryUsers(): UserRecord[] {
  return [
    ...seedDirectoryUsers,
    ...createdMockAccounts.map(({ user }) => ({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      employeeNumber: user.employeeNumber ?? "",
      designation: user.designation ?? "",
      department: user.department ?? "",
      phone: user.phone ?? "",
      status: (user.mustChangePassword ? "SETUP_PENDING" : "ACTIVE") as UserRecord["status"],
      permissions: user.permissions,
      credentialStatus: (user.mustChangePassword
        ? "SETUP_PENDING"
        : "ACTIVE") as UserRecord["credentialStatus"],
    })),
  ];
}

function findMutableDirectoryUser(id: string): UserRecord | undefined {
  const seeded = seedDirectoryUsers.find((u) => u.id === id);
  if (seeded) return seeded;
  const created = createdMockAccounts.find((a) => a.user.id === id);
  if (!created) return undefined;
  return {
    id: created.user.id,
    fullName: created.user.fullName,
    email: created.user.email,
    employeeNumber: created.user.employeeNumber ?? "",
    designation: created.user.designation ?? "",
    department: created.user.department ?? "",
    phone: created.user.phone ?? "",
    status: created.user.mustChangePassword ? "SETUP_PENDING" : "ACTIVE",
    permissions: created.user.permissions,
    credentialStatus: created.user.mustChangePassword ? "SETUP_PENDING" : "ACTIVE",
  };
}

export const handlers = [
  http.post("/api/auth/login", async ({ request }) => {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };
    const email = body.email?.trim().toLowerCase();
    if (email === "locked@university.edu") {
      return HttpResponse.json(
        { status: 423, message: "This account is locked." },
        { status: 423 },
      );
    }
    const createdAccount = createdMockAccounts.find(
      (account) => account.user.email === email,
    );
    if (createdAccount) {
      if (body.password !== createdAccount.password) {
        return HttpResponse.json(
          { status: 401, message: "Authentication failed." },
          { status: 401 },
        );
      }
      return HttpResponse.json({
        accessToken: createdAccount.accessToken,
        user: createdAccount.user,
      });
    }
    const expectedPassword = email
      ? (updatedDemoPasswords.get(email) ?? "University!2026")
      : "University!2026";
    if (body.password !== expectedPassword) {
      return HttpResponse.json(
        { status: 401, message: "Authentication failed." },
        { status: 401 },
      );
    }
    if (email === "aisha.perera@university.edu") {
      return HttpResponse.json(systemAdmin);
    }
    if (email === "force-change@university.edu") {
      return HttpResponse.json({
        accessToken: "mock-access-token-force-change",
        user: {
          ...systemAdmin.user,
          fullName: "Force Change User",
          email,
          employeeNumber: "EMP-099",
          designation: "Staff Member",
          department: "Engineering",
          phone: "",
          mustChangePassword: !updatedDemoPasswords.has(email),
          permissions: [],
        },
      });
    }
    if (email === "nimal.fernando@university.edu") {
      return HttpResponse.json({
        accessToken: "mock-access-token-viewer",
        user: {
          ...systemAdmin.user,
          id: "usr-002",
          fullName: "Nimal Fernando",
          email,
          employeeNumber: "EMP-014",
          designation: "Head of Department",
          department: "Engineering",
          phone: "+94 77 234 5678",
          permissions: ["USER_VIEW"],
        },
      });
    }
    const workflowAccounts: Record<
      string,
      {
        accessToken: string;
        fullName: string;
        employeeNumber: string;
        designation: string;
        department: string;
        phone: string;
        permissions: PermissionCode[];
      }
    > = {
      "applicant.kavindi@university.edu": {
        accessToken: "mock-access-token-applicant",
        fullName: "Kavindi Jayawardena",
        employeeNumber: "EMP-101",
        designation: "Lecturer",
        department: "Engineering",
        phone: "+94 77 101 0101",
        permissions: [
          "MOCK_REQUEST_VIEW",
          "MOCK_REQUEST_CREATE",
          "MOCK_QUOTATION_VIEW",
          "MOCK_TECHNICAL_COMMENT",
        ],
      },
      "committee.saman@university.edu": {
        accessToken: "mock-access-token-committee",
        fullName: "Saman Wijesinghe",
        employeeNumber: "EMP-201",
        designation: "Department Chair",
        department: "Science",
        phone: "+94 77 201 0201",
        permissions: [
          "MOCK_REQUEST_REVIEW",
          "MOCK_BUDGET_REVIEW",
          "MOCK_REQUEST_APPROVE",
        ],
      },
      "procurement.chamara@university.edu": {
        accessToken: "mock-access-token-procurement",
        fullName: "Chamara de Silva",
        employeeNumber: "EMP-301",
        designation: "Procurement Officer",
        department: "Procurement",
        phone: "+94 77 301 0301",
        permissions: [
          "MOCK_QUOTATION_VIEW",
          "MOCK_QUOTATION_MANAGE",
          "MOCK_QUOTATION_VERIFY",
          "MOCK_SUPPLIER_MANAGE",
          "MOCK_PURCHASE_ORDER_MANAGE",
          "MOCK_DELIVERY_INSPECT",
        ],
      },
      "dataentry.kasun@university.edu": {
        accessToken: "mock-access-token-data-entry",
        fullName: "Kasun Jayaweera",
        employeeNumber: "EMP-351",
        designation: "Data Entry Operator",
        department: "Procurement",
        phone: "+94 77 351 0351",
        permissions: [
          "MOCK_REQUEST_VIEW",
          "MOCK_QUOTATION_VIEW",
          "MOCK_QUOTATION_DRAFT_ENTRY",
          "MOCK_SUPPLIER_MANAGE",
        ],
      },
      "evaluator.nadeesha@university.edu": {
        accessToken: "mock-access-token-evaluator",
        fullName: "Nadeesha Perera",
        employeeNumber: "EMP-401",
        designation: "Technical Evaluator",
        department: "Engineering",
        phone: "+94 77 401 0401",
        permissions: [
          "MOCK_QUOTATION_VIEW",
          "MOCK_TECHNICAL_EVALUATE",
          "MOCK_EVALUATION_REVIEW",
        ],
      },
      "empty.dashboard@university.edu": {
        accessToken: "mock-access-token-empty",
        fullName: "Demo User",
        employeeNumber: "EMP-501",
        designation: "Staff Member",
        department: "Administration",
        phone: "",
        permissions: [],
      },
    };
    const workflowAccount = email ? workflowAccounts[email] : undefined;
    if (workflowAccount) {
      return HttpResponse.json({
        accessToken: workflowAccount.accessToken,
        user: {
          id: workflowAccount.accessToken,
          fullName: workflowAccount.fullName,
          email: email ?? "",
          employeeNumber: workflowAccount.employeeNumber,
          designation: workflowAccount.designation,
          department: workflowAccount.department,
          phone: workflowAccount.phone,
          mustChangePassword: false,
          permissions: workflowAccount.permissions,
        },
      });
    }
    return HttpResponse.json(
      { status: 401, message: "Authentication failed." },
      { status: 401 },
    );
  }),

  http.get("/api/dashboard/overview", ({ request }) => {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const overview = token ? dashboardFixtures[token] : undefined;
    if (overview) return HttpResponse.json(overview);

    const account = createdMockAccounts.find(
      (createdAccount) => createdAccount.accessToken === token,
    );
    if (account) {
      const { user } = account;
      const has = (permission: PermissionCode) =>
        user.permissions.includes(permission);
      const createdOverview: DashboardOverview = {
        user: {
          fullName: user.fullName,
          department: user.department,
          designation: user.designation,
        },
        statistics: has("USER_VIEW")
          ? [
            {
              id: "users",
              title: "Registered users",
              value: getAllDirectoryUsers().length,
              requiredPermissions: ["USER_VIEW"],
              destination: "/admin/users",
            },
          ]
          : [],
        pendingActions: [],
        workflowSummary: [],
        recentActivities: [],
        quickActions: [
          ...(has("USER_VIEW")
            ? [
              {
                id: "manage-users",
                label: "Manage users",
                destination: "/admin/users",
                requiredPermissions: ["USER_VIEW"] as PermissionCode[],
              },
            ]
            : []),
          ...(has("USER_CREATE") && has("PERMISSION_ASSIGN")
            ? [
              {
                id: "create-user",
                label: "Create user",
                destination: "/admin/users/new",
                requiredPermissions: [
                  "USER_CREATE",
                  "PERMISSION_ASSIGN",
                ] as PermissionCode[],
              },
            ]
            : []),
          ...(has("ROLE_VIEW")
            ? [
              {
                id: "role-templates",
                label: "View role templates",
                destination: "/admin/roles",
                requiredPermissions: ["ROLE_VIEW"] as PermissionCode[],
              },
            ]
            : []),
        ],
      };
      return HttpResponse.json(createdOverview);
    }

    return HttpResponse.json(
      { status: 401, message: "Authentication required." },
      { status: 401 },
    );
  }),

  http.get("/api/admin/users", ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.toLowerCase() ?? "";
    const status = url.searchParams.get("status") ?? "";
    const department = url.searchParams.get("department") ?? "";
    const users = getAllDirectoryUsers().filter(
      (user) =>
        (!search ||
          `${user.fullName} ${user.email} ${user.employeeNumber}`
            .toLowerCase()
            .includes(search)) &&
        (!status || user.status === status) &&
        (!department || user.department === department),
    );
    return HttpResponse.json({
      content: users,
      totalElements: users.length,
      totalPages: 1,
      number: 0,
      size: 10,
    });
  }),

  http.get("/api/admin/users/:id", ({ params }) => {
    const record = findMutableDirectoryUser(String(params.id));
    if (!record) {
      return HttpResponse.json(
        { status: 404, message: "User not found." },
        { status: 404 },
      );
    }
    return HttpResponse.json(record);
  }),

  http.patch("/api/admin/users/:id", async ({ params, request }) => {
    const body = (await request.json()) as Partial<UserRecord>;
    const id = String(params.id);
    const seeded = seedDirectoryUsers.find((u) => u.id === id);
    if (seeded) {
      if (body.fullName !== undefined) seeded.fullName = body.fullName;
      if (body.designation !== undefined) seeded.designation = body.designation;
      if (body.department !== undefined) seeded.department = body.department;
      if (body.phone !== undefined) seeded.phone = body.phone;
      if (body.permissions !== undefined) seeded.permissions = body.permissions;
      return HttpResponse.json(seeded);
    }
    const created = createdMockAccounts.find((a) => a.user.id === id);
    if (created) {
      created.user = {
        ...created.user,
        fullName: body.fullName ?? created.user.fullName,
        designation: body.designation ?? created.user.designation,
        department: body.department ?? created.user.department,
        phone: body.phone ?? created.user.phone,
        permissions: body.permissions ?? created.user.permissions,
      };
      return HttpResponse.json(findMutableDirectoryUser(id));
    }
    return HttpResponse.json({ status: 404 }, { status: 404 });
  }),

  http.post("/api/admin/users/:id/status", async ({ params, request }) => {
    const body = (await request.json()) as { status: UserRecord["status"] };
    const id = String(params.id);
    const seeded = seedDirectoryUsers.find((u) => u.id === id);
    if (seeded) {
      seeded.status = body.status;
      return HttpResponse.json(seeded);
    }
    return HttpResponse.json(findMutableDirectoryUser(id) ?? { status: 404 });
  }),

  http.post("/api/admin/users/:id/reset-password", async ({ params, request }) => {
    const body = (await request.json()) as { temporaryPassword?: string };
    const id = String(params.id);
    const seeded = seedDirectoryUsers.find((u) => u.id === id);
    if (seeded) {
      seeded.status = "SETUP_PENDING";
      seeded.credentialStatus = "SETUP_PENDING";
      if (body.temporaryPassword) {
        updatedDemoPasswords.set(seeded.email, body.temporaryPassword);
      }
      return HttpResponse.json(seeded);
    }
    const created = createdMockAccounts.find((a) => a.user.id === id);
    if (created && body.temporaryPassword) {
      created.password = body.temporaryPassword;
      created.user.mustChangePassword = true;
      return HttpResponse.json(findMutableDirectoryUser(id));
    }
    return HttpResponse.json({ status: 404 }, { status: 404 });
  }),

  http.post("/api/admin/users", async ({ request }) => {
    if (
      request.headers.get("Authorization") !== "Bearer mock-access-token-admin"
    ) {
      return HttpResponse.json(
        { status: 403, message: "You do not have permission to create users." },
        { status: 403 },
      );
    }
    const body = (await request.json()) as CreateUserBody;
    const email = body.email?.trim().toLowerCase();
    const existingEmails = [
      "aisha.perera@university.edu",
      "nimal.fernando@university.edu",
      "kamala.silva@university.edu",
      "ruwan.jayasinghe@university.edu",
      "force-change@university.edu",
      "applicant.kavindi@university.edu",
      "committee.saman@university.edu",
      "procurement.chamara@university.edu",
      "dataentry.kasun@university.edu",
      "evaluator.nadeesha@university.edu",
      "empty.dashboard@university.edu",
      ...createdMockAccounts.map((account) => account.user.email),
    ];
    if (email && existingEmails.includes(email)) {
      return HttpResponse.json(
        {
          status: 409,
          message: "A user with this email already exists.",
          fieldErrors: [],
        },
        { status: 409 },
      );
    }
    if (
      !body.fullName ||
      !email ||
      !body.employeeNumber ||
      !body.designation ||
      !body.department ||
      !body.initialPassword ||
      body.initialPassword.length < 12 ||
      !body.mustChangePassword
    ) {
      return HttpResponse.json(
        {
          status: 400,
          message: "Required user details or temporary password are invalid.",
        },
        { status: 400 },
      );
    }
    const id = `usr-new-${createdMockAccounts.length + 1}`;
    const accessToken = `mock-access-token-${id}`;
    const user: AuthUser = {
      id,
      fullName: body.fullName,
      email,
      employeeNumber: body.employeeNumber,
      designation: body.designation,
      department: body.department,
      phone: body.phone ?? "",
      permissions: body.permissionIds ?? [],
      mustChangePassword: true,
    };
    createdMockAccounts.push({
      accessToken,
      password: body.initialPassword,
      user,
    });
    return HttpResponse.json(
      { id, status: "ACTIVE", mustChangePassword: true },
      { status: 201 },
    );
  }),

  http.post("/api/auth/change-password", async ({ request }) => {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const createdAccount = createdMockAccounts.find(
      (account) => account.accessToken === token,
    );
    if (createdAccount) {
      if (body.currentPassword !== createdAccount.password) {
        return HttpResponse.json(
          { status: 400, message: "Current password is incorrect." },
          { status: 400 },
        );
      }
      if (!body.newPassword || body.newPassword.length < 12) {
        return HttpResponse.json(
          {
            status: 400,
            message: "New password must be at least 12 characters.",
          },
          { status: 400 },
        );
      }
      createdAccount.password = body.newPassword ?? createdAccount.password;
      createdAccount.user = {
        ...createdAccount.user,
        mustChangePassword: false,
      };
      return new HttpResponse(null, { status: 204 });
    }
    const demoEmailByToken: Record<string, string> = {
      "mock-access-token-admin": "aisha.perera@university.edu",
      "mock-access-token-force-change": "force-change@university.edu",
      "mock-access-token-viewer": "nimal.fernando@university.edu",
      "mock-access-token-applicant": "applicant.kavindi@university.edu",
      "mock-access-token-committee": "committee.saman@university.edu",
      "mock-access-token-procurement": "procurement.chamara@university.edu",
      "mock-access-token-data-entry": "dataentry.kasun@university.edu",
      "mock-access-token-evaluator": "evaluator.nadeesha@university.edu",
      "mock-access-token-empty": "empty.dashboard@university.edu",
    };
    const demoEmail = token ? demoEmailByToken[token] : undefined;
    if (
      !demoEmail ||
      body.currentPassword !==
      (updatedDemoPasswords.get(demoEmail) ?? "University!2026")
    ) {
      return HttpResponse.json(
        { status: 400, message: "Current password is incorrect." },
        { status: 400 },
      );
    }
    if (!body.newPassword || body.newPassword.length < 12) {
      return HttpResponse.json(
        {
          status: 400,
          message: "New password must be at least 12 characters.",
        },
        { status: 400 },
      );
    }
    updatedDemoPasswords.set(demoEmail, body.newPassword);
    return new HttpResponse(null, { status: 204 });
  }),

  http.post("/api/auth/forgot-password", () =>
    HttpResponse.json({
      message: "If the account exists, reset instructions were sent.",
    }),
  ),

  // Procurement workflow endpoints
  http.get("/api/workflow/requests", () => HttpResponse.json(workflowStore)),

  http.post("/api/workflow/requests", async ({ request }) => {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const body = (await request.json()) as CreateProcurementPayload;
    const now = new Date().toISOString();
    const num = 40 + workflowStore.length;
    const estimatedTotal = body.items.reduce(
      (sum, item) => sum + item.quantity * item.estimatedUnitPrice,
      0,
    );
    const created: ProcurementRequest = {
      id: `req-0${num}`,
      reference: `PR-2026-0${num}`,
      title: body.title,
      department: body.department,
      requesterName: actorNameFromToken(token),
      phase: 2,
      status: "Awaiting Review",
      estimatedTotal,
      budgetCode: body.budgetCode,
      budgetAvailable: false,
      justification: body.justification,
      deadline: body.deadline,
      createdAt: now,
      updatedAt: now,
      items: body.items.map((item, idx) => ({
        ...item,
        id: `itm-${num}-${idx + 1}`,
      })),
      quotations: [],
      comments: [
        {
          id: `c-${Date.now()}`,
          authorName: actorNameFromToken(token),
          authorRole: "Applicant",
          timestamp: now,
          message: "Procurement request submitted for review and budget verification.",
          type: "SYSTEM",
        },
      ],
    };
    workflowStore = [created, ...workflowStore];
    return HttpResponse.json(created, { status: 201 });
  }),

  http.put("/api/workflow/requests/:id/resubmit", async ({ params, request }) => {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const body = (await request.json()) as CreateProcurementPayload;
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    req.title = body.title;
    req.department = body.department;
    req.budgetCode = body.budgetCode;
    req.deadline = body.deadline;
    req.justification = body.justification;
    req.items = body.items.map((item, idx) => ({
      ...item,
      id: `${req.id}-itm-${idx + 1}`,
    }));
    req.estimatedTotal = body.items.reduce(
      (sum, item) => sum + item.quantity * item.estimatedUnitPrice,
      0,
    );
    req.phase = 2;
    req.status = "Awaiting Review";
    req.updatedAt = now;
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actorNameFromToken(token),
      authorRole: "Applicant",
      timestamp: now,
      message: "Updated specifications and resubmitted for committee review.",
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  http.post("/api/workflow/requests/:id/budget", async ({ params, request }) => {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const body = (await request.json()) as {
      budgetCode: string;
      available: boolean;
    };
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    req.budgetCode = body.budgetCode;
    req.budgetAvailable = body.available;
    req.updatedAt = now;
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actorNameFromToken(token),
      authorRole: "Finance / Committee",
      timestamp: now,
      message: `Budget availability confirmed under vote ${body.budgetCode}.`,
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  http.post("/api/workflow/requests/:id/review", async ({ params, request }) => {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const body = (await request.json()) as {
      decision: "APPROVE" | "RETURN" | "REJECT";
      comment: string;
    };
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    if (body.decision === "APPROVE") {
      req.phase = 3;
      req.status = "Quotations Open";
    } else if (body.decision === "RETURN") {
      req.phase = 1;
      req.status = "Returned for Modification";
    } else {
      req.status = "Rejected";
    }
    req.updatedAt = now;
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actorNameFromToken(token),
      authorRole: "Committee",
      timestamp: now,
      message: `${body.decision}: ${body.comment}`,
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  // Supplier master records (NOT user accounts or login roles)
  http.get("/api/suppliers", () => HttpResponse.json(supplierStore)),

  http.post("/api/suppliers", async ({ request }) => {
    const body = (await request.json()) as CreateSupplierPayload;
    if (!body.companyName?.trim()) {
      return HttpResponse.json(
        { status: 400, message: "Company name is required." },
        { status: 400 },
      );
    }
    const created: SupplierRecord = {
      id: `sup-${Date.now()}`,
      companyName: body.companyName.trim(),
      businessRegNo: body.businessRegNo?.trim() || `PV-${Math.floor(10000 + Math.random() * 89999)}`,
      category: body.category?.trim() || "General Supplies",
      contactPerson: body.contactPerson?.trim() || "",
      email: body.email?.trim() || "",
      phone: body.phone?.trim() || "",
      address: body.address?.trim() || "",
      createdAt: new Date().toISOString(),
    };
    supplierStore = [created, ...supplierStore];
    return HttpResponse.json(created, { status: 201 });
  }),

  http.patch("/api/suppliers/:id", async ({ params, request }) => {
    const body = (await request.json()) as Partial<CreateSupplierPayload>;
    const existing = supplierStore.find((s) => s.id === String(params.id));
    if (!existing) {
      return HttpResponse.json({ status: 404, message: "Supplier not found." }, { status: 404 });
    }
    if (body.companyName !== undefined) existing.companyName = body.companyName.trim();
    if (body.businessRegNo !== undefined) existing.businessRegNo = body.businessRegNo.trim();
    if (body.category !== undefined) existing.category = body.category.trim();
    if (body.contactPerson !== undefined) existing.contactPerson = body.contactPerson.trim();
    if (body.email !== undefined) existing.email = body.email.trim();
    if (body.phone !== undefined) existing.phone = body.phone.trim();
    if (body.address !== undefined) existing.address = body.address.trim();
    return HttpResponse.json(existing);
  }),

  http.post("/api/workflow/requests/:id/quotations", async ({ params, request }) => {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const body = (await request.json()) as DraftQuotationPayload;
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    const sent = Boolean(body.sendToApplicant);
    const actor = actorNameFromToken(token);
    const quote: SupplierQuotation = {
      id: `q-${Date.now()}`,
      supplierId: body.supplierId,
      supplierName: body.supplierName,
      specifications: body.specifications,
      unitPrice: body.unitPrice,
      quantity: body.quantity,
      amount: body.amount,
      leadTimeDays: body.leadTimeDays,
      warrantyMonths: body.warrantyMonths,
      validityDays: body.validityDays,
      receivedDate: body.receivedDate,
      envelopeRef: body.envelopeRef,
      documentName: body.documentName,
      documentType: body.documentType,
      documentUrl: body.documentUrl,
      enteredBy: actor,
      enteredAt: now,
      sentToApplicant: sent,
      sentToApplicantAt: sent ? now : undefined,
      verificationStatus: sent ? "SENT_TO_APPLICANT" : "DRAFT_UNVERIFIED",
      notes: body.notes,
    };
    req.quotations.push(quote);
    if (req.phase < 4) {
      req.phase = 4;
    }
    req.status = sent ? "Draft - sent to applicant" : "Draft - unverified";
    req.updatedAt = now;
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actor,
      authorRole:
        token === "mock-access-token-data-entry"
          ? "Data Entry Operator"
          : "Procurement Officer",
      timestamp: now,
      message: sent
        ? `Entered draft quotation from ${body.supplierName}${body.envelopeRef ? ` (${body.envelopeRef})` : ""} and sent to ${req.requesterName} for side-by-side verification.`
        : `Saved manual draft quotation from ${body.supplierName}${body.envelopeRef ? ` (${body.envelopeRef})` : ""}.`,
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  http.patch(
    "/api/workflow/requests/:id/quotations/:quotationId/draft",
    async ({ params, request }) => {
      const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
      const body = (await request.json()) as DraftQuotationPayload;
      const req = workflowStore.find((r) => r.id === String(params.id));
      const quote = req?.quotations.find((q) => q.id === String(params.quotationId));
      if (!req || !quote) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      const actor = actorNameFromToken(token);
      const sent = Boolean(body.sendToApplicant);
      quote.supplierId = body.supplierId ?? quote.supplierId;
      quote.supplierName = body.supplierName;
      quote.specifications = body.specifications;
      quote.unitPrice = body.unitPrice;
      quote.quantity = body.quantity;
      quote.amount = body.amount;
      quote.leadTimeDays = body.leadTimeDays;
      quote.warrantyMonths = body.warrantyMonths;
      quote.validityDays = body.validityDays;
      quote.receivedDate = body.receivedDate;
      quote.envelopeRef = body.envelopeRef;
      if (body.documentName) quote.documentName = body.documentName;
      if (body.documentType) quote.documentType = body.documentType;
      if (body.documentUrl) quote.documentUrl = body.documentUrl;
      quote.notes = body.notes;
      quote.enteredBy = actor;
      quote.enteredAt = now;
      if (sent) {
        quote.sentToApplicant = true;
        quote.sentToApplicantAt = now;
        quote.verificationStatus = "SENT_TO_APPLICANT";
        req.status = "Draft - sent to applicant";
      } else {
        quote.verificationStatus = "DRAFT_UNVERIFIED";
        req.status = "Draft - unverified";
      }
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actor,
        authorRole:
          token === "mock-access-token-data-entry"
            ? "Data Entry Operator"
            : "Procurement Officer",
        timestamp: now,
        message: sent
          ? `Updated draft quotation from ${body.supplierName} and sent to ${req.requesterName} for verification.`
          : `Updated draft quotation from ${body.supplierName}.`,
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post(
    "/api/workflow/requests/:id/quotations/:quotationId/send-to-applicant",
    ({ params, request }) => {
      const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
      const req = workflowStore.find((r) => r.id === String(params.id));
      const quote = req?.quotations.find((q) => q.id === String(params.quotationId));
      if (!req || !quote) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      const actor = actorNameFromToken(token);
      quote.sentToApplicant = true;
      quote.sentToApplicantAt = now;
      quote.verificationStatus = "SENT_TO_APPLICANT";
      if (req.phase < 4) req.phase = 4;
      req.status = "Draft - sent to applicant";
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actor,
        authorRole:
          token === "mock-access-token-data-entry"
            ? "Data Entry Operator"
            : "Procurement Officer",
        timestamp: now,
        message: `Draft quotation from ${quote.supplierName} sent to applicant ${req.requesterName} for side-by-side verification.`,
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.patch(
    "/api/workflow/requests/:id/quotations/:quotationId/verify",
    async ({ params, request }) => {
      const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
      const body = (await request.json()) as VerifyQuotationPayload;
      const req = workflowStore.find((r) => r.id === String(params.id));
      const quote = req?.quotations.find((q) => q.id === String(params.quotationId));
      if (!req || !quote) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      const actor = actorNameFromToken(token);
      if (body.supplierName !== undefined) quote.supplierName = body.supplierName;
      if (body.specifications !== undefined) quote.specifications = body.specifications;
      if (body.unitPrice !== undefined) quote.unitPrice = body.unitPrice;
      if (body.quantity !== undefined) quote.quantity = body.quantity;
      if (body.amount !== undefined) quote.amount = body.amount;
      if (body.warrantyMonths !== undefined) quote.warrantyMonths = body.warrantyMonths;
      if (body.validityDays !== undefined) quote.validityDays = body.validityDays;
      if (body.fieldVerifications) quote.fieldVerifications = body.fieldVerifications;
      quote.verificationStatus = body.verificationStatus;
      quote.verifiedBy = actor;
      quote.verifiedAt = now;
      quote.verificationNote = body.note;
      req.status =
        body.verificationStatus === "VERIFIED"
          ? "Verified"
          : body.verificationStatus === "DISCREPANCY_FLAGGED"
            ? "Discrepancy Flagged"
            : req.status;
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actor,
        authorRole:
          token === "mock-access-token-applicant"
            ? "Applicant"
            : "Procurement Officer",
        timestamp: now,
        message:
          body.verificationStatus === "VERIFIED"
            ? `Verified quotation from ${quote.supplierName} side-by-side against original scan.${body.note ? ` Note: ${body.note}` : ""}`
            : `Flagged discrepancy on quotation from ${quote.supplierName} and returned for correction.${body.note ? ` Reason: ${body.note}` : ""}`,
        type: token === "mock-access-token-applicant" ? "TECHNICAL" : "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post(
    "/api/workflow/requests/:id/advance-evaluation",
    ({ params, request }) => {
      const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
      const req = workflowStore.find((r) => r.id === String(params.id));
      if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      req.phase = 5;
      req.status = "Evaluation Pending";
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actorNameFromToken(token),
        authorRole: "Procurement Officer",
        timestamp: now,
        message: "Verified quotations forwarded to Technical Evaluation Committee.",
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post(
    "/api/workflow/requests/:id/quotations/:quotationId/evaluate",
    async ({ params, request }) => {
      const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
      const body = (await request.json()) as {
        specs: number;
        warranty: number;
        delivery: number;
        compliance: number;
        recommended: boolean;
      };
      const req = workflowStore.find((r) => r.id === String(params.id));
      const quote = req?.quotations.find((q) => q.id === String(params.quotationId));
      if (!req || !quote) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      const total = Number(
        (
          body.specs * 0.4 +
          body.warranty * 0.25 +
          body.delivery * 0.2 +
          body.compliance * 0.15
        ).toFixed(1),
      );
      if (body.recommended) {
        req.quotations.forEach((q) => {
          if (q.technicalScore) q.technicalScore.recommended = false;
        });
      }
      quote.technicalScore = {
        ...body,
        total,
        evaluatedBy: actorNameFromToken(token),
        evaluatedAt: now,
      };
      if (body.recommended) {
        req.phase = 6;
        req.status = "PO Pending";
      }
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actorNameFromToken(token),
        authorRole: "Technical Evaluator",
        timestamp: now,
        message: `Scored ${quote.supplierName} (${total}/100)${body.recommended ? " and recommended for award." : "."}`,
        type: "TECHNICAL",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post(
    "/api/workflow/requests/:id/purchase-order",
    async ({ params, request }) => {
      const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
      const body = (await request.json()) as {
        supplierName: string;
        totalAmount: number;
        expectedDelivery: string;
      };
      const req = workflowStore.find((r) => r.id === String(params.id));
      if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      const poNumber = `PO-2026-${Math.floor(100 + Math.random() * 899)}`;
      req.purchaseOrder = {
        poNumber,
        supplierName: body.supplierName,
        issuedAt: now,
        totalAmount: body.totalAmount,
        expectedDelivery: body.expectedDelivery,
      };
      req.phase = 6;
      req.status = "Delivery Inspection";
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actorNameFromToken(token),
        authorRole: "Procurement Officer",
        timestamp: now,
        message: `Issued Purchase Order ${poNumber} to ${body.supplierName}.`,
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post("/api/workflow/requests/:id/inspection", async ({ params, request }) => {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const body = (await request.json()) as Omit<
      DeliveryInspectionInfo,
      "inspectedAt" | "inspectorName"
    >;
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    req.deliveryInspection = {
      ...body,
      inspectorName: actorNameFromToken(token),
      inspectedAt: now,
    };
    req.status = body.accepted ? "Awaiting Applicant Confirmation" : "Inspection Hold";
    req.updatedAt = now;
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actorNameFromToken(token),
      authorRole: "Inspector",
      timestamp: now,
      message: `Delivery inspection ${body.accepted ? "passed — awaiting applicant delivery confirmation" : "flagged"}: ${body.notes}`,
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  http.post(
    "/api/workflow/requests/:id/confirm-delivery",
    async ({ params, request }) => {
      const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
      const body = (await request.json()) as {
        arrived: boolean;
        notes?: string;
      };
      const req = workflowStore.find((r) => r.id === String(params.id));
      if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
      if (!body.arrived) {
        return HttpResponse.json(
          { status: 400, message: "Please tick delivery arrived to close the procurement." },
          { status: 400 },
        );
      }
      const now = new Date().toISOString();
      const actor = actorNameFromToken(token);
      req.deliveryReceipt = {
        arrived: true,
        confirmedBy: actor,
        confirmedAt: now,
        notes: body.notes?.trim() || undefined,
      };
      req.phase = 6;
      req.status = "Closed";
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actor,
        authorRole: "Applicant",
        timestamp: now,
        message: `Confirmed that delivery has arrived. Procurement closed.${body.notes?.trim() ? ` Note: ${body.notes.trim()}` : ""}`,
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post("/api/workflow/requests/:id/comments", async ({ params, request }) => {
    const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
    const body = (await request.json()) as {
      message: string;
      type: "COMMENT" | "TECHNICAL";
    };
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actorNameFromToken(token),
      authorRole: body.type === "TECHNICAL" ? "Technical Reviewer" : "Staff",
      timestamp: now,
      message: body.message,
      type: body.type,
    });
    req.updatedAt = now;
    return HttpResponse.json(req);
  }),
];
