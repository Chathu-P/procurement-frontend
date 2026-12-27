import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";
import { AuthContext } from "../features/auth/context/authContextInstance";
import { RequestDetailDrawer } from "../features/workflow/components/RequestDetailDrawer";
import type { ProcurementRequest } from "../features/workflow/types/workflow";
import { initialWorkflowRequests } from "../mocks/data/workflowFixtures";
import type { RoleCode } from "../shared/types/auth";
import { ROLE_TEMPLATE_MAP } from "../shared/utils/permissions";

function requestByRef(reference: string): ProcurementRequest {
  return structuredClone(initialWorkflowRequests.find((r) => r.reference === reference)!);
}

function renderDrawerAs(role: RoleCode, request: ProcurementRequest) {
  const permissions = ROLE_TEMPLATE_MAP[role].permissions;
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext.Provider
        value={{
          user: { id: "u", fullName: "Test User", email: "t@university.edu", role, permissions },
          login: () => undefined,
          logout: async () => undefined,
          hasPermission: (p) => permissions.includes(p),
        }}
      >
        <MemoryRouter>
          <RequestDetailDrawer
            request={request}
            onClose={() => undefined}
            onStartNewApplication={() => undefined}
          />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

test("the Procurement Committee Chair can approve, recall or reject a submitted request", () => {
  renderDrawerAs("PC_CHAIR", requestByRef("PR-2026-032"));
  expect(screen.getByRole("button", { name: "Approve & advance" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Recall request" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Reject" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Confirm budget" })).not.toBeInTheDocument();
});

test("the Senior Assistant Bursar checks the budget but records no committee decision", () => {
  renderDrawerAs("SAB", requestByRef("PR-2026-032"));
  expect(screen.getByRole("button", { name: "Confirm budget" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Approve & advance" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Recall request" })).not.toBeInTheDocument();
});

test("shows an unavailable budget after the SAB records the check", () => {
  const request = requestByRef("PR-2026-032");
  request.budgetAvailable = false;
  request.comments.unshift({
    id: "budget-unavailable",
    authorName: "Senior Assistant Bursar",
    authorRole: "Senior Assistant Bursar",
    timestamp: new Date().toISOString(),
    message: "Budget unavailable under budget vote CSI-2026-01.",
    type: "SYSTEM",
  });

  renderDrawerAs("SAB", request);

  expect(screen.getByText("Unavailable")).toBeInTheDocument();
  expect(screen.queryByText("Pending check")).not.toBeInTheDocument();
});

test("a recalled request stays locked and the applicant starts a new application", () => {
  renderDrawerAs("APPLICANT", requestByRef("PR-2026-021"));
  expect(screen.getByText(/stays\s+locked and cannot be edited or resubmitted/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Start new application" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /resubmit/i })).not.toBeInTheDocument();
});

test("the Management Assistant submits drafts for verification and the Senior Assistant Bursar verifies", () => {
  const request = requestByRef("PR-2026-014");

  const ma = renderDrawerAs("MA", request);
  expect(screen.getAllByRole("button", { name: "Submit for verification" }).length).toBeGreaterThan(0);
  expect(screen.queryByRole("button", { name: "Verify side-by-side" })).not.toBeInTheDocument();
  ma.unmount();

  renderDrawerAs("SAB", request);
  expect(screen.getAllByRole("button", { name: "Verify side-by-side" }).length).toBeGreaterThan(0);
  expect(screen.queryByRole("button", { name: "Submit for verification" })).not.toBeInTheDocument();
});

test("the applicant may only view quotations and cannot verify them", () => {
  renderDrawerAs("APPLICANT", requestByRef("PR-2026-035"));
  expect(screen.queryByRole("button", { name: "Verify side-by-side" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: /View scan/ })).toBeInTheDocument();
});

test("the Technical Evaluator records the inspection; the Senior Assistant Bursar does not", () => {
  const request = requestByRef("PR-2026-009");

  const te = renderDrawerAs("TECH_EVALUATOR", request);
  expect(screen.getByRole("button", { name: "Record inspection result" })).toBeInTheDocument();
  te.unmount();

  renderDrawerAs("SAB", request);
  expect(screen.queryByRole("button", { name: "Record inspection result" })).not.toBeInTheDocument();
});

test("the applicant submits the acceptance report only after a passed inspection", () => {
  renderDrawerAs("APPLICANT", requestByRef("PR-2026-012"));
  expect(screen.getByLabelText("Acceptance date")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Submit acceptance report" })).toBeInTheDocument();

  const failed = requestByRef("PR-2026-012");
  failed.deliveryInspection = { ...failed.deliveryInspection!, accepted: false };
  renderDrawerAs("APPLICANT", failed);
  expect(
    screen.getByText("The inspection failed, so an acceptance report cannot be submitted."),
  ).toBeInTheDocument();
});

test("Head of Department and Dean have read-only access", () => {
  for (const role of ["HOD", "DEAN"] as const) {
    const view = renderDrawerAs(role, requestByRef("PR-2026-032"));
    expect(screen.queryByRole("button", { name: "Confirm budget" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve & advance" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Timeline/ }));
    expect(screen.queryByRole("button", { name: "Post" })).not.toBeInTheDocument();
    view.unmount();
  }
});
