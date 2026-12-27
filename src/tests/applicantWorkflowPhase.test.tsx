import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, test, vi } from "vitest";
import { AuthContext } from "../features/auth/context/authContextInstance";
import { WorkflowPhasePage } from "../features/workflow/pages/WorkflowPhasePage";
import { getWorkflowRequests } from "../features/workflow/api/workflowApi";
import type { ProcurementRequest } from "../features/workflow/types/workflow";
import type { PermissionCode } from "../shared/types/auth";
import { ConfirmProvider } from "../shared/context/ConfirmContext";
import { ToastProvider } from "../shared/context/ToastContext";

vi.mock("../features/workflow/api/workflowApi", async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import("../features/workflow/api/workflowApi")
    >();
  return { ...actual, getWorkflowRequests: vi.fn() };
});

const applicantRequest: ProcurementRequest = {
  id: "1",
  reference: "PR-2026-001",
  title: "Laboratory equipment",
  department: "Engineering",
  requesterName: "Applicant One",
  phase: 2,
  status: "Awaiting Review",
  estimatedTotal: 1250000,
  budgetAvailable: false,
  justification: "Replace old equipment.",
  createdAt: "2026-12-27T14:00:00Z",
  updatedAt: "2026-12-27T14:00:00Z",
  items: [],
  quotations: [],
  comments: [],
};

const recalledRequest: ProcurementRequest = {
  ...applicantRequest,
  id: "2",
  reference: "PR-2026-002",
  title: "Office chairs",
  phase: 1,
  status: "Recalled",
};

test("Applicant Phase 1 lists own submitted requests now in Phase 2", async () => {
  vi.mocked(getWorkflowRequests).mockResolvedValue([
    applicantRequest,
    recalledRequest,
  ]);
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const permissions: PermissionCode[] = ["REQUEST_CREATE", "REQUEST_VIEW_OWN"];

  render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider
        value={{
          user: {
            id: "applicant-1",
            fullName: "Applicant One",
            email: "applicant@example.edu",
            role: "APPLICANT",
            permissions,
          },
          isInitializing: false,
          login: () => undefined,
          logout: async () => undefined,
          hasPermission: (permission) => permissions.includes(permission),
        }}
      >
        <ToastProvider>
          <ConfirmProvider>
            <MemoryRouter initialEntries={["/workflow/1"]}>
              <Routes>
                <Route
                  path="/workflow/:phase"
                  element={<WorkflowPhasePage />}
                />
              </Routes>
            </MemoryRouter>
          </ConfirmProvider>
        </ToastProvider>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );

  expect(await screen.findByText("PR-2026-001")).toBeInTheDocument();
  expect(screen.getByText("Phase 2")).toBeInTheDocument();
  expect(screen.getByText("Awaiting Review")).toBeInTheDocument();
  const recalledStatus = screen.getByText("Recalled").closest(".MuiChip-root");
  expect(recalledStatus).not.toBeNull();
  expect(recalledStatus).toHaveClass("MuiChip-colorWarning");
});
