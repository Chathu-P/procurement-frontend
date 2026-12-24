import { http, HttpResponse } from "msw";
import type {
  AuthUser,
  LoginResponse,
  PermissionCode,
  RoleCode,
} from "../shared/types/auth";
import type { UserRecord } from "../features/admin/users/types/user";
import type {
  CreateSupplierPayload,
  SupplierRecord,
} from "../features/suppliers/types/supplier";
import type {
  CreateProcurementPayload,
  DeliveryInspectionInfo,
  DraftQuotationPayload,
  ProcurementRequest,
  ReviewDecision,
  SupplierQuotation,
  VerifyQuotationPayload,
} from "../features/workflow/types/workflow";
import { getRoleLabel, isRoleCode } from "../shared/utils/permissions";
import { canActOnWorkflow } from "../shared/utils/workflowAccess";
import { buildDashboardOverview, visibleRequests } from "./data/dashboardBuilder";
import { initialSuppliers } from "./data/supplierFixtures";
import { initialWorkflowRequests } from "./data/workflowFixtures";
import { createSeedAccounts, type SeedAccount } from "./data/userFixtures";

interface MockAccount extends SeedAccount {
  /** Seeded demo accounts keep their password on an admin reset so the demo stays usable. */
  seeded: boolean;
}

interface CreateUserBody {
  fullName?: string;
  email?: string;
  employeeNumber?: string;
  designation?: string;
  department?: string;
  phone?: string;
  role?: RoleCode | null;
  permissionIds?: PermissionCode[];
}

const accounts: MockAccount[] = createSeedAccounts().map((account) => ({
  ...account,
  seeded: true,
}));

let workflowStore: ProcurementRequest[] = structuredClone(initialWorkflowRequests);
let supplierStore: SupplierRecord[] = structuredClone(initialSuppliers);

function tokenOf(request: Request): string | undefined {
  return request.headers.get("Authorization")?.replace(/^Bearer /, "");
}

function accountFromRequest(request: Request): MockAccount | undefined {
  const token = tokenOf(request);
  return token ? accounts.find((a) => a.accessToken === token) : undefined;
}

function actorName(request: Request): string {
  return accountFromRequest(request)?.record.fullName ?? "University Staff";
}

function actorRole(request: Request): string {
  return getRoleLabel(accountFromRequest(request)?.record.role);
}

function actorHas(request: Request, permission: PermissionCode): boolean {
  return Boolean(accountFromRequest(request)?.record.permissions.includes(permission));
}

function forbidden(message = "You do not have permission to perform this action.") {
  return HttpResponse.json({ status: 403, message }, { status: 403 });
}

function toAuthUser(record: UserRecord): AuthUser {
  return {
    id: record.id,
    fullName: record.fullName,
    email: record.email,
    employeeNumber: record.employeeNumber,
    designation: record.designation,
    department: record.department,
    phone: record.phone,
    role: record.role,
    permissions: [...record.permissions],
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
    const account = accounts.find((a) => a.record.email === email);
    if (
      !account ||
      account.password === null ||
      account.record.status !== "ACTIVE" ||
      body.password !== account.password
    ) {
      return HttpResponse.json(
        { status: 401, message: "Authentication failed." },
        { status: 401 },
      );
    }
    const response: LoginResponse = {
      accessToken: account.accessToken,
      user: toAuthUser(account.record),
    };
    return HttpResponse.json(response);
  }),

  http.get("/api/dashboard/overview", ({ request }) => {
    const account = accountFromRequest(request);
    if (!account) {
      return HttpResponse.json(
        { status: 401, message: "Authentication required." },
        { status: 401 },
      );
    }
    return HttpResponse.json(
      buildDashboardOverview(account.record, workflowStore, accounts.length),
    );
  }),

  http.get("/api/admin/users", ({ request }) => {
    if (!actorHas(request, "USER_VIEW")) return forbidden();
    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.toLowerCase() ?? "";
    const status = url.searchParams.get("status") ?? "";
    const department = url.searchParams.get("department") ?? "";
    const users = accounts
      .map((a) => a.record)
      .filter(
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

  http.get("/api/admin/users/:id", ({ params, request }) => {
    if (!actorHas(request, "USER_VIEW")) return forbidden();
    const account = accounts.find((a) => a.record.id === String(params.id));
    if (!account) {
      return HttpResponse.json(
        { status: 404, message: "User not found." },
        { status: 404 },
      );
    }
    return HttpResponse.json(account.record);
  }),

  http.patch("/api/admin/users/:id", async ({ params, request }) => {
    const body = (await request.json()) as Partial<UserRecord>;
    const id = String(params.id);
    const account = accounts.find((a) => a.record.id === id);
    if (!account) return HttpResponse.json({ status: 404 }, { status: 404 });
    const changesAccess = body.permissions !== undefined || body.role !== undefined;
    if (body.fullName !== undefined || body.designation !== undefined ||
      body.department !== undefined || body.phone !== undefined) {
      if (!actorHas(request, "USER_UPDATE")) return forbidden();
    }
    if (changesAccess) {
      if (!actorHas(request, "PERMISSION_ASSIGN")) return forbidden();
      // Separation of duties, rule 9: no one changes their own permissions.
      if (accountFromRequest(request)?.record.id === id) {
        return forbidden("You cannot change your own permissions.");
      }
    }
    const record = account.record;
    if (body.fullName !== undefined) record.fullName = body.fullName;
    if (body.designation !== undefined) record.designation = body.designation;
    if (body.department !== undefined) record.department = body.department;
    if (body.phone !== undefined) record.phone = body.phone;
    if (body.role !== undefined) record.role = isRoleCode(body.role) ? body.role : null;
    if (body.permissions !== undefined) record.permissions = body.permissions;
    return HttpResponse.json(record);
  }),

  http.post("/api/admin/users/:id/status", async ({ params, request }) => {
    const body = (await request.json()) as { status: UserRecord["status"] };
    const id = String(params.id);
    if (!actorHas(request, "USER_SUSPEND")) return forbidden();
    // Separation of duties, rule 9: no one suspends their own account.
    if (accountFromRequest(request)?.record.id === id) {
      return forbidden("You cannot suspend your own account.");
    }
    const account = accounts.find((a) => a.record.id === id);
    if (!account) return HttpResponse.json({ status: 404 }, { status: 404 });
    account.record.status = body.status;
    return HttpResponse.json(account.record);
  }),

  // The real backend issues a single-use token and emails a
  // /reset-password#token=... link; the admin never sees or sets a password.
  http.post("/api/admin/users/:id/reset-password", ({ params, request }) => {
    if (!actorHas(request, "USER_RESET_CREDENTIALS")) return forbidden();
    const account = accounts.find((a) => a.record.id === String(params.id));
    if (!account) return HttpResponse.json({ status: 404 }, { status: 404 });
    account.record.credentialStatus = "SETUP_PENDING";
    // Demo passwords are kept so the seeded accounts stay usable.
    if (!account.seeded) account.password = null;
    return HttpResponse.json(account.record);
  }),

  http.post("/api/admin/users", async ({ request }) => {
    if (!actorHas(request, "USER_CREATE") || !actorHas(request, "PERMISSION_ASSIGN")) {
      return forbidden("You do not have permission to create users.");
    }
    const body = (await request.json()) as CreateUserBody;
    const email = body.email?.trim().toLowerCase();
    if (email && accounts.some((a) => a.record.email === email)) {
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
      !isRoleCode(body.role)
    ) {
      return HttpResponse.json(
        {
          status: 400,
          message: "Required user details are missing.",
        },
        { status: 400 },
      );
    }
    const id = `usr-new-${accounts.length + 1}`;
    // The real backend generates a setup token and emails the
    // /set-password#token=... link; the mock only records the pending account.
    accounts.push({
      accessToken: `mock-access-token-${id}`,
      password: null,
      seeded: false,
      record: {
        id,
        fullName: body.fullName,
        email,
        employeeNumber: body.employeeNumber,
        designation: body.designation,
        department: body.department,
        phone: body.phone ?? "",
        role: body.role,
        permissions: body.permissionIds ?? [],
        status: "SETUP_PENDING",
        credentialStatus: "SETUP_PENDING",
      },
    });
    return HttpResponse.json({ id, status: "SETUP_PENDING" }, { status: 201 });
  }),

  http.post("/api/auth/change-password", async ({ request }) => {
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };
    const account = accountFromRequest(request);
    if (!account || body.currentPassword !== account.password) {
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
    account.password = body.newPassword;
    return new HttpResponse(null, { status: 204 });
  }),

  http.post("/api/auth/forgot-password", () =>
    HttpResponse.json({
      message: "If the account exists, reset instructions were sent.",
    }),
  ),

  // Procurement workflow endpoints
  http.get("/api/workflow/requests", ({ request }) => {
    const account = accountFromRequest(request);
    return HttpResponse.json(account ? visibleRequests(account.record, workflowStore) : []);
  }),

  http.post("/api/workflow/requests", async ({ request }) => {
    if (!actorHas(request, "REQUEST_CREATE")) return forbidden();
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
      requesterName: actorName(request),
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
          authorName: actorName(request),
          authorRole: actorRole(request),
          timestamp: now,
          message: "Procurement request submitted for review and budget verification.",
          type: "SYSTEM",
        },
      ],
    };
    workflowStore = [created, ...workflowStore];
    return HttpResponse.json(created, { status: 201 });
  }),

  http.post("/api/workflow/requests/:id/budget", async ({ params, request }) => {
    if (!actorHas(request, "BUDGET_CHECK")) return forbidden();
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
      authorName: actorName(request),
      authorRole: actorRole(request),
      timestamp: now,
      message: `Budget availability confirmed under vote ${body.budgetCode}.`,
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  http.post("/api/workflow/requests/:id/review", async ({ params, request }) => {
    const body = (await request.json()) as {
      decision: ReviewDecision;
      comment: string;
    };
    const required: PermissionCode =
      body.decision === "RECALL" ? "REQUEST_RECALL" : "COMMITTEE_DECIDE";
    if (!actorHas(request, required)) return forbidden();
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    if (body.decision === "APPROVE") {
      req.phase = 3;
      req.status = "Quotations Open";
    } else if (body.decision === "RECALL") {
      // The recalled request stays locked; the applicant submits the
      // corrections as a new application with a new reference number.
      req.phase = 1;
      req.status = "Recalled";
    } else {
      req.status = "Rejected";
    }
    req.updatedAt = now;
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actorName(request),
      authorRole: actorRole(request),
      timestamp: now,
      message:
        body.decision === "RECALL"
          ? `Recalled: ${body.comment} The request stays locked; submit the corrections as a new application.`
          : `${body.decision === "APPROVE" ? "Approved" : "Rejected"}: ${body.comment}`,
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  // Supplier master records (NOT user accounts or login roles)
  http.get("/api/suppliers", ({ request }) => {
    if (!actorHas(request, "SUPPLIER_VIEW")) return forbidden();
    return HttpResponse.json(supplierStore);
  }),

  http.post("/api/suppliers", async ({ request }) => {
    if (!actorHas(request, "SUPPLIER_MANAGE")) return forbidden();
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
    if (!actorHas(request, "SUPPLIER_MANAGE")) return forbidden();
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
    if (!actorHas(request, "QUOTATION_UPLOAD") || !actorHas(request, "QUOTATION_ENTER")) {
      return forbidden();
    }
    const body = (await request.json()) as DraftQuotationPayload;
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    const submitted = Boolean(body.submitForVerification);
    const actor = actorName(request);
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
      submittedForVerification: submitted,
      submittedForVerificationAt: submitted ? now : undefined,
      verificationStatus: submitted ? "PENDING_VERIFICATION" : "DRAFT_UNVERIFIED",
      notes: body.notes,
    };
    req.quotations.push(quote);
    if (req.phase < 4) {
      req.phase = 4;
    }
    req.status = submitted ? "Pending verification" : "Draft - unverified";
    req.updatedAt = now;
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actor,
      authorRole: actorRole(request),
      timestamp: now,
      message: submitted
        ? `Entered draft quotation from ${body.supplierName}${body.envelopeRef ? ` (${body.envelopeRef})` : ""} and submitted it for verification.`
        : `Saved manual draft quotation from ${body.supplierName}${body.envelopeRef ? ` (${body.envelopeRef})` : ""}.`,
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  http.patch(
    "/api/workflow/requests/:id/quotations/:quotationId/draft",
    async ({ params, request }) => {
      if (!actorHas(request, "QUOTATION_ENTER")) return forbidden();
      const body = (await request.json()) as DraftQuotationPayload;
      const req = workflowStore.find((r) => r.id === String(params.id));
      const quote = req?.quotations.find((q) => q.id === String(params.quotationId));
      if (!req || !quote) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      const actor = actorName(request);
      const submitted = Boolean(body.submitForVerification);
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
      if (submitted) {
        quote.submittedForVerification = true;
        quote.submittedForVerificationAt = now;
        quote.verificationStatus = "PENDING_VERIFICATION";
        req.status = "Pending verification";
      } else {
        quote.verificationStatus = "DRAFT_UNVERIFIED";
        req.status = "Draft - unverified";
      }
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actor,
        authorRole: actorRole(request),
        timestamp: now,
        message: submitted
          ? `Updated draft quotation from ${body.supplierName} and submitted it for verification.`
          : `Updated draft quotation from ${body.supplierName}.`,
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post(
    "/api/workflow/requests/:id/quotations/:quotationId/submit-for-verification",
    ({ params, request }) => {
      if (!actorHas(request, "QUOTATION_ENTER")) return forbidden();
      const req = workflowStore.find((r) => r.id === String(params.id));
      const quote = req?.quotations.find((q) => q.id === String(params.quotationId));
      if (!req || !quote) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      const actor = actorName(request);
      quote.submittedForVerification = true;
      quote.submittedForVerificationAt = now;
      quote.verificationStatus = "PENDING_VERIFICATION";
      if (req.phase < 4) req.phase = 4;
      req.status = "Pending verification";
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actor,
        authorRole: actorRole(request),
        timestamp: now,
        message: `Draft quotation from ${quote.supplierName} submitted to the Senior Assistant Bursar for verification.`,
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.patch(
    "/api/workflow/requests/:id/quotations/:quotationId/verify",
    async ({ params, request }) => {
      if (!actorHas(request, "QUOTATION_VERIFY")) return forbidden();
      const body = (await request.json()) as VerifyQuotationPayload;
      const req = workflowStore.find((r) => r.id === String(params.id));
      const quote = req?.quotations.find((q) => q.id === String(params.quotationId));
      if (!req || !quote) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      const actor = actorName(request);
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
        authorRole: actorRole(request),
        timestamp: now,
        message:
          body.verificationStatus === "VERIFIED"
            ? `Verified quotation from ${quote.supplierName} side-by-side against original scan.${body.note ? ` Note: ${body.note}` : ""}`
            : `Flagged discrepancy on quotation from ${quote.supplierName} and returned for correction.${body.note ? ` Reason: ${body.note}` : ""}`,
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post(
    "/api/workflow/requests/:id/advance-evaluation",
    ({ params, request }) => {
      if (!actorHas(request, "QUOTATION_VERIFY")) return forbidden();
      const req = workflowStore.find((r) => r.id === String(params.id));
      if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
      const now = new Date().toISOString();
      req.phase = 5;
      req.status = "Evaluation Pending";
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actorName(request),
        authorRole: actorRole(request),
        timestamp: now,
        message: "Verified quotations forwarded for technical evaluation.",
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post(
    "/api/workflow/requests/:id/quotations/:quotationId/evaluate",
    async ({ params, request }) => {
      const body = (await request.json()) as {
        specs: number;
        warranty: number;
        delivery: number;
        compliance: number;
        recommended: boolean;
      };
      if (!actorHas(request, "EVALUATION_TECHNICAL")) return forbidden();
      if (body.recommended && !actorHas(request, "EVALUATION_SUBMIT")) return forbidden();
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
        evaluatedBy: actorName(request),
        evaluatedAt: now,
      };
      if (body.recommended) {
        req.phase = 6;
        req.status = "PO Pending";
      }
      req.updatedAt = now;
      req.comments.unshift({
        id: `c-${Date.now()}`,
        authorName: actorName(request),
        authorRole: actorRole(request),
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
      if (!actorHas(request, "PO_PREPARE") || !actorHas(request, "PO_ISSUE")) {
        return forbidden();
      }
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
        authorName: actorName(request),
        authorRole: actorRole(request),
        timestamp: now,
        message: `Issued Purchase Order ${poNumber} to ${body.supplierName}.`,
        type: "SYSTEM",
      });
      return HttpResponse.json(req);
    },
  ),

  http.post("/api/workflow/requests/:id/inspection", async ({ params, request }) => {
    if (!actorHas(request, "INSPECTION_RECORD")) return forbidden();
    const body = (await request.json()) as Omit<
      DeliveryInspectionInfo,
      "inspectedAt" | "inspectorName"
    >;
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    req.deliveryInspection = {
      ...body,
      inspectorName: actorName(request),
      inspectedAt: now,
    };
    req.status = body.accepted ? "Awaiting Acceptance Report" : "Inspection Failed";
    req.updatedAt = now;
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actorName(request),
      authorRole: actorRole(request),
      timestamp: now,
      message: `Delivery inspection ${body.accepted ? "passed — awaiting the applicant's acceptance report" : "failed"}: ${body.notes}`,
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  http.post("/api/workflow/requests/:id/acceptance", async ({ params, request }) => {
    if (!actorHas(request, "ACCEPTANCE_SUBMIT")) return forbidden();
    const body = (await request.json()) as {
      acceptanceDate?: string;
      notes?: string;
    };
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    // Separation of duties, rule 6: acceptance only after a passed inspection.
    if (!req.deliveryInspection?.accepted) {
      return HttpResponse.json(
        { status: 409, message: "An acceptance report needs a passed inspection." },
        { status: 409 },
      );
    }
    if (!body.acceptanceDate) {
      return HttpResponse.json(
        { status: 400, message: "Acceptance date is required." },
        { status: 400 },
      );
    }
    const now = new Date().toISOString();
    const actor = actorName(request);
    req.acceptanceReport = {
      acceptanceDate: body.acceptanceDate,
      submittedBy: actor,
      submittedAt: now,
      notes: body.notes?.trim() || undefined,
    };
    req.phase = 6;
    req.status = "Accepted";
    req.updatedAt = now;
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actor,
      authorRole: actorRole(request),
      timestamp: now,
      message: `Submitted the acceptance report (accepted on ${body.acceptanceDate}).${body.notes?.trim() ? ` Note: ${body.notes.trim()}` : ""}`,
      type: "SYSTEM",
    });
    return HttpResponse.json(req);
  }),

  http.post("/api/workflow/requests/:id/comments", async ({ params, request }) => {
    // HOD and Dean have read-only access.
    if (!canActOnWorkflow((p) => actorHas(request, p))) return forbidden();
    const body = (await request.json()) as {
      message: string;
      type: "COMMENT" | "TECHNICAL";
    };
    const req = workflowStore.find((r) => r.id === String(params.id));
    if (!req) return HttpResponse.json({ status: 404 }, { status: 404 });
    const now = new Date().toISOString();
    req.comments.unshift({
      id: `c-${Date.now()}`,
      authorName: actorName(request),
      authorRole: actorRole(request),
      timestamp: now,
      message: body.message,
      type:
        body.type === "TECHNICAL" && actorHas(request, "TECH_REVIEW_SUBMIT")
          ? "TECHNICAL"
          : "COMMENT",
    });
    req.updatedAt = now;
    return HttpResponse.json(req);
  }),
];
