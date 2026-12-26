import { authApiClient } from "../../../shared/api/axiosClient";
import type { LoginResponse, PermissionCode } from "../../../shared/types/auth";
import { isRoleCode } from "../../../shared/utils/permissions";

export interface LoginCredentials {
  email: string;
  password: string;
}

interface BackendLoginResponse {
  accessToken: string;
  tokenType: string;
  user: {
    id: number;
    email: string;
    fullName: string;
    employeeNo?: string | null;
    designation?: string | null;
    phone?: string | null;
    department?: { id: number; code: string; name: string } | null;
    role?: { id: number; code: string; name: string } | null;
    mustChangePassword?: boolean;
    permissions: string[];
  };
}

/** Maps the Spring Boot AuthResponse DTO to the frontend LoginResponse shape. */
function mapBackendLoginResponse(data: BackendLoginResponse): LoginResponse {
  return {
    accessToken: data.accessToken,
    user: {
      id: String(data.user.id),
      fullName: data.user.fullName,
      email: data.user.email,
      employeeNumber: data.user.employeeNo ?? undefined,
      designation: data.user.designation ?? undefined,
      department:
        data.user.department?.name ?? data.user.department?.code ?? undefined,
      phone: data.user.phone ?? undefined,
      role: isRoleCode(data.user.role?.code) ? data.user.role.code : null,
      mustChangePassword: data.user.mustChangePassword ?? false,
      permissions: (data.user.permissions ?? []) as PermissionCode[],
    },
  };
}

/** Authenticates a user against the backend `/auth/login` endpoint. */
export async function loginUser(
  credentials: LoginCredentials,
): Promise<LoginResponse> {
  const response = await authApiClient.post<BackendLoginResponse>(
    "/auth/login",
    credentials,
  );
  return mapBackendLoginResponse(response.data);
}

let inFlightRefresh: Promise<LoginResponse> | null = null;

/** Restores or refreshes the session using the HttpOnly refresh cookie. */
export async function refreshSession(): Promise<LoginResponse> {
  if (!inFlightRefresh) {
    inFlightRefresh = authApiClient
      .post<BackendLoginResponse>("/auth/refresh")
      .then((response) => mapBackendLoginResponse(response.data))
      .finally(() => {
        inFlightRefresh = null;
      });
  }
  return inFlightRefresh;
}

/** Revokes the refresh token and clears the backend refresh cookie. */
export async function logoutUser(): Promise<void> {
  await authApiClient.post("/auth/logout");
}

/** Requests a password reset link for the given email. */
export async function requestPasswordReset(email: string): Promise<string> {
  const response = await authApiClient.post<{ message: string }>(
    "/auth/forgot-password",
    { email },
  );
  return response.data.message;
}

/** Completes password reset using a one-time reset token. */
export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<string> {
  const response = await authApiClient.post<{ message: string }>(
    "/auth/reset-password",
    { token, newPassword },
  );
  return response.data.message;
}

/** Activates a new account and sets its initial password using an invitation token. */
export async function activateAccount(
  token: string,
  password: string,
): Promise<string> {
  const response = await authApiClient.post<{ message: string }>(
    "/auth/activate",
    { token, password },
  );
  return response.data.message;
}

/** Changes the password for the currently authenticated user. */
export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<string> {
  const response = await authApiClient.post<{ message: string }>(
    "/auth/change-password",
    { currentPassword, newPassword },
  );
  return response.data.message;
}
