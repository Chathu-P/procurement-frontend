import { useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setAccessToken } from "../../../shared/api/axiosClient";
import type {
  AuthUser,
  LoginResponse,
  PermissionCode,
} from "../../../shared/types/auth";
import { AuthContext } from "./authContextInstance";

interface AuthContextValue {
  user: AuthUser | null;
  login: (response: LoginResponse) => void;
  logout: () => void;
  clearMustChangePassword: () => void;
  hasPermission: (permission: PermissionCode) => boolean;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const queryClient = useQueryClient();

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      login: (response) => {
        queryClient.clear();
        setAccessToken(response.accessToken);
        setUser(response.user);
      },
      logout: () => {
        queryClient.clear();
        setAccessToken(null);
        setUser(null);
      },
      clearMustChangePassword: () => {
        setUser((current) =>
          current ? { ...current, mustChangePassword: false } : null,
        );
      },
      hasPermission: (permission) =>
        Boolean(user?.permissions.includes(permission)),
    }),
    [queryClient, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
