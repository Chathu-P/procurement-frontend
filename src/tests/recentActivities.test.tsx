import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { expect, test } from "vitest";
import { RecentActivities } from "../features/dashboard/components/RecentActivities";
import { AuthContext } from "../features/auth/context/authContextInstance";
import type { RecentActivity } from "../features/dashboard/types/dashboard";
import type { PermissionCode } from "../shared/types/auth";

const activity: RecentActivity = {
  id: "request-1-comment-1",
  description: "APPROVE: Approved by committee.",
  reference: "PR-2026-001",
  timestamp: "2026-12-27T15:00:00Z",
  status: "Quotations Open",
  actorName: "Committee Chair",
  requiredPermissions: [],
};

function CurrentLocation() {
  const location = useLocation();
  return (
    <div data-testid="location">
      {location.pathname}
      {location.search}
    </div>
  );
}

test("activity click uses a workflow phase the committee chair can access", () => {
  const permissions: PermissionCode[] = ["COMMITTEE_DECIDE"];

  render(
    <MemoryRouter initialEntries={["/"]}>
      <AuthContext.Provider
        value={{
          user: {
            id: "chair-1",
            fullName: "Committee Chair",
            email: "chair@example.edu",
            role: "PC_CHAIR",
            permissions,
          },
          isInitializing: false,
          login: () => undefined,
          logout: async () => undefined,
          hasPermission: (permission) => permissions.includes(permission),
        }}
      >
        <RecentActivities activities={[activity]} />
        <CurrentLocation />
      </AuthContext.Provider>
    </MemoryRouter>,
  );

  fireEvent.click(screen.getByText(activity.description));

  expect(screen.getByTestId("location")).toHaveTextContent(
    "/workflow/2?ref=PR-2026-001",
  );
});
