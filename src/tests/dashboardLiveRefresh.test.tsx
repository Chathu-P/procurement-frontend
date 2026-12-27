import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { AuthContext } from "../features/auth/context/authContextInstance";
import { getDashboardOverview } from "../features/dashboard/api/dashboardApi";
import { useDashboard } from "../features/dashboard/hooks/useDashboard";
import type { PermissionCode, RoleCode } from "../shared/types/auth";

vi.mock("../features/dashboard/api/dashboardApi", () => ({
  getDashboardOverview: vi.fn(),
}));

const liveRoles: RoleCode[] = ["APPLICANT", "SAB", "PC_CHAIR"];

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

test.each(liveRoles)(
  "automatically refreshes the %s dashboard from the backend",
  async (role) => {
    vi.useFakeTimers();
    vi.mocked(getDashboardOverview).mockResolvedValue({
      user: { fullName: role },
      statistics: [],
      pendingActions: [],
      workflowSummary: [],
      recentActivities: [],
      quickActions: [],
    });

    const permissions: PermissionCode[] =
      role === "APPLICANT"
        ? ["REQUEST_CREATE", "REQUEST_VIEW_OWN"]
        : role === "SAB"
          ? ["REQUEST_VIEW_ALL", "BUDGET_CHECK"]
          : ["REQUEST_VIEW_ALL", "COMMITTEE_DECIDE"];
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    const wrapper = ({ children }: PropsWithChildren) => (
      <QueryClientProvider client={client}>
        <AuthContext.Provider
          value={{
            user: {
              id: role,
              fullName: role,
              email: `${role.toLowerCase()}@example.edu`,
              role,
              permissions,
            },
            isInitializing: false,
            login: () => undefined,
            logout: async () => undefined,
            hasPermission: (permission) => permissions.includes(permission),
          }}
        >
          {children}
        </AuthContext.Provider>
      </QueryClientProvider>
    );

    const { unmount } = renderHook(() => useDashboard(), { wrapper });
    await act(async () => {
      await Promise.resolve();
    });
    expect(getDashboardOverview).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    expect(getDashboardOverview).toHaveBeenCalledTimes(2);
    unmount();
    client.clear();
  },
);
