import type { PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { AuthContext } from "../features/auth/context/authContextInstance";
import { getWorkflowRequests } from "../features/workflow/api/workflowApi";
import { useWorkflowRequests } from "../features/workflow/hooks/useWorkflowRequests";
import { initialWorkflowRequests } from "../mocks/data/workflowFixtures";
import type { PermissionCode, RoleCode } from "../shared/types/auth";
import { LIVE_DATA_REFRESH_INTERVAL_MS } from "../shared/constants/liveData";

vi.mock("../features/workflow/api/workflowApi", () => ({
  getWorkflowRequests: vi.fn(),
}));

const liveRoles: RoleCode[] = ["APPLICANT", "SAB", "PC_CHAIR"];
const updatedRequest = structuredClone(initialWorkflowRequests[0]!);

beforeEach(() => {
  vi.clearAllMocks();
});

test.each(liveRoles)(
  "refreshes %s workflow requests when another user updates the database",
  async (role) => {
    vi.mocked(getWorkflowRequests)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([updatedRequest]);

    const permissions: PermissionCode[] =
      role === "APPLICANT"
        ? ["REQUEST_CREATE", "REQUEST_VIEW_OWN"]
        : role === "SAB"
          ? ["REQUEST_VIEW_ALL", "BUDGET_CHECK"]
          : ["REQUEST_VIEW_ALL", "COMMITTEE_DECIDE"];
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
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

    const { result, unmount } = renderHook(() => useWorkflowRequests(), {
      wrapper,
    });
    await waitFor(() => {
      expect(getWorkflowRequests).toHaveBeenCalledTimes(1);
    });
    await waitFor(
      () => {
        expect(getWorkflowRequests).toHaveBeenCalledTimes(2);
      },
      { timeout: LIVE_DATA_REFRESH_INTERVAL_MS + 1000 },
    );
    await waitFor(() => {
      expect(result.current.data).toEqual([updatedRequest]);
    });
    unmount();
    client.clear();
  },
);
