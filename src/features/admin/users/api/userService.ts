import { authApiClient } from "../../../../shared/api/axiosClient";
import type { PermissionCode } from "../../../../shared/types/auth";
import { isRoleCode } from "../../../../shared/utils/permissions";
import type { PageResponse, UserRecord } from "../types/user";

export interface DepartmentOption {
  id: number;
  code: string;
  name: string;
  faculty: string;
}

export interface RoleOption {
  id: number;
  code: string;
  name: string;
  description: string;
  permissionIds: number[];
}

export interface PermissionOption {
  id: number;
  code: string;
  module: string;
  description: string;
}

export interface CreateUserPayload {
  email: string;
  fullName: string;
  employeeNo: string;
  designation: string;
  departmentId: number;
  roleId: number;
  phone: string;
  permissionIds: number[];
}

export interface UpdateUserPayload {
  fullName: string;
  designation?: string;
  departmentId?: number | null;
  roleId?: number | null;
  phone?: string;
}

export interface BackendUserResponse {
  id: number;
  email: string;
  fullName: string;
  employeeNo: string;
  designation?: string | null;
  phone?: string | null;
  status:
    | "PENDING_VERIFICATION"
    | "VERIFIED"
    | "REJECTED"
    | "SUSPENDED"
    | "DEACTIVATED";
  statusReason?: string | null;
  mustChangePassword: boolean;
  department?: { id: number; code: string; name: string } | null;
  role?: { id: number; code: string; name: string } | null;
  permissions: string[];
}

export interface MappedUserRecord extends UserRecord {
  departmentId: number | null;
  roleId: number | null;
}

function mapUserStatus(
  status: BackendUserResponse["status"],
): UserRecord["status"] {
  if (status === "VERIFIED") return "ACTIVE";
  if (status === "PENDING_VERIFICATION") return "SETUP_PENDING";
  return "SUSPENDED";
}

function mapBackendUser(user: BackendUserResponse): MappedUserRecord {
  const mappedStatus = mapUserStatus(user.status);
  return {
    id: String(user.id),
    fullName: user.fullName,
    email: user.email,
    employeeNumber: user.employeeNo,
    designation: user.designation ?? "",
    department: user.department?.name ?? "",
    departmentId: user.department?.id ?? null,
    phone: user.phone ?? "",
    role: isRoleCode(user.role?.code) ? user.role.code : null,
    roleId: user.role?.id ?? null,
    status: mappedStatus,
    permissions: (user.permissions ?? []) as PermissionCode[],
    credentialStatus:
      mappedStatus === "SETUP_PENDING" ? "SETUP_PENDING" : "ACTIVE",
  };
}

export interface ListUsersParams {
  page: number;
  size: number;
  sort?: string;
  search?: string;
  status?: string;
  departmentId?: number | "";
}

/** Fetches active departments for user provisioning. */
export async function fetchDepartments(): Promise<DepartmentOption[]> {
  const response = await authApiClient.get<DepartmentOption[]>("/departments");
  return response.data;
}

/** Fetches active role templates and their default permission IDs. */
export async function fetchRoles(): Promise<RoleOption[]> {
  const response = await authApiClient.get<RoleOption[]>("/roles");
  return response.data;
}

/** Fetches all available permissions ordered by module and code. */
export async function fetchPermissions(): Promise<PermissionOption[]> {
  const response = await authApiClient.get<PermissionOption[]>("/permissions");
  return response.data;
}

/** Lists paginated users from the backend. */
export async function listUsers(
  params: ListUsersParams,
): Promise<PageResponse<MappedUserRecord>> {
  const backendStatus =
    params.status === "ACTIVE"
      ? "VERIFIED"
      : params.status === "SETUP_PENDING"
        ? "PENDING_VERIFICATION"
        : params.status || undefined;

  const response = await authApiClient.get<PageResponse<BackendUserResponse>>(
    "/users",
    {
      params: {
        page: params.page,
        size: params.size,
        sort: params.sort,
        search: params.search || undefined,
        status: backendStatus,
        departmentId: params.departmentId || undefined,
      },
    },
  );
  return {
    ...response.data,
    content: response.data.content.map(mapBackendUser),
  };
}

/** Fetches a single user by ID from the backend. */
export async function getUser(userId: string | number): Promise<MappedUserRecord> {
  const response = await authApiClient.get<BackendUserResponse>(
    `/users/${userId}`,
  );
  return mapBackendUser(response.data);
}

/** Creates a new user account in the backend and triggers the setup invitation email. */
export async function createUser(payload: CreateUserPayload): Promise<void> {
  await authApiClient.post("/users", payload);
}

/** Updates a user's profile details and/or role in the backend. */
export async function updateUser(
  userId: string | number,
  payload: UpdateUserPayload,
): Promise<MappedUserRecord> {
  const response = await authApiClient.put<BackendUserResponse>(
    `/users/${userId}`,
    payload,
  );
  return mapBackendUser(response.data);
}

/** Updates a user's directly assigned permissions in the backend. */
export async function updateUserPermissions(
  userId: string | number,
  permissionIds: number[],
): Promise<MappedUserRecord> {
  const response = await authApiClient.put<BackendUserResponse>(
    `/users/${userId}/permissions`,
    { permissionIds },
  );
  return mapBackendUser(response.data);
}

/** Suspends or reactivates a user account in the backend. */
export async function updateUserStatus(
  userId: string | number,
  status: "VERIFIED" | "SUSPENDED",
  statusReason?: string,
): Promise<MappedUserRecord> {
  const response = await authApiClient.patch<BackendUserResponse>(
    `/users/${userId}/status`,
    { status, statusReason },
  );
  return mapBackendUser(response.data);
}

/** Resends the account setup invitation email for a pending user. */
export async function resendUserInvitation(
  userId: string | number,
): Promise<void> {
  await authApiClient.post(`/auth/resend-invitation/${userId}`);
}
