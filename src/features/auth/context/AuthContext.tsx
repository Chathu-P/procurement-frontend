import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { setAccessToken } from "../../../shared/api/axiosClient";
import type {
  AuthUser,
  LoginResponse,
  PermissionCode,
} from "../../../shared/types/auth";
import { logoutUser, refreshSession } from "../api/authService";
import { AuthContext, type AuthContextValue } from "./authContextInstance";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    refreshSession()
      .then((response) => {
        if (!active) return;
        setAccessToken(response.accessToken);
        setUser(response.user);
      })
      .catch(() => {
        if (!active) return;
        setAccessToken(null);
        setUser(null);
      })
      .finally(() => {
        if (active) setIsInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isInitializing,
      login: (response) => {
        queryClient.clear();
        setAccessToken(response.accessToken);
        setUser(response.user);
      },
      logout: async () => {
        try {
          await logoutUser();
        } catch {
          // Clear local session even if the backend logout call fails.
        } finally {
          queryClient.clear();
          setAccessToken(null);
          setUser(null);
        }
      },
      hasPermission: (permission) =>
        Boolean(user?.permissions.includes(permission)),
    }),
    [isInitializing, queryClient, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
