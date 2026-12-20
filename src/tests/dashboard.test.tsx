import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, expect, test, vi } from "vitest";
import { AuthContext } from "../features/auth/context/authContextInstance";
import { DashboardPage } from "../features/dashboard/pages/DashboardPage";
import { getDashboardOverview } from "../features/dashboard/api/dashboardApi";
import {
  adminDashboardFixture,
  applicantDashboardFixture,
  emptyDashboardFixture,
} from "../mocks/data/dashboardFixtures";
import type { DashboardOverview } from "../features/dashboard/types/dashboard";
import type { PermissionCode } from "../shared/types/auth";

vi.mock("../features/dashboard/api/dashboardApi", () => ({
  getDashboardOverview: vi.fn(),
}));

const applicantPermissions: PermissionCode[] = [
  "MOCK_REQUEST_VIEW",
  "MOCK_REQUEST_CREATE",
  "MOCK_TECHNICAL_COMMENT",
];

function LocationText() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}</div>;
}

function renderDashboard(
  permissions: PermissionCode[],
  fixture: DashboardOverview,
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(["dashboard", "overview"], fixture);
  return render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider
        value={{
          user: {
            id: "test-user",
            fullName: fixture.user.fullName,
            email: "test@university.edu",
            permissions,
            mustChangePassword: false,
          },
          login: () => undefined,
          logout: () => undefined,
          clearMustChangePassword: () => undefined,
          hasPermission: (permission) => permissions.includes(permission),
        }}
      >
        <MemoryRouter>
          <DashboardPage />
          <LocationText />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

test("shows only applicant data and permission-authorized actions", () => {
  renderDashboard(applicantPermissions, applicantDashboardFixture);

  expect(
    screen.getByRole("heading", { name: /Kavindi Jayawardena/ }),
  ).toBeInTheDocument();
  expect(screen.getByText("Laboratory equipment renewal")).toBeInTheDocument();
  expect(screen.getByText("Add technical comments")).toBeInTheDocument();
  expect(screen.queryByText("Create user")).not.toBeInTheDocument();
  expect(screen.queryByText(/select supplier/i)).not.toBeInTheDocument();
});

test("combines multiple admin permissions and navigates from quick actions", () => {
  renderDashboard(
    ["USER_VIEW", "USER_CREATE", "PERMISSION_ASSIGN", "ROLE_VIEW"],
    adminDashboardFixture,
  );

  expect(screen.getByText("Registered users")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Create user" }));
  expect(screen.getByTestId("location")).toHaveTextContent("/admin/users/new");
});

test("shows an explicit empty dashboard for users without relevant permissions", () => {
  renderDashboard([], emptyDashboardFixture);

  expect(
    screen.getByText(
      "There are no procurement items or actions available for your account yet.",
    ),
  ).toBeInTheDocument();
  expect(screen.queryByText("Registered users")).not.toBeInTheDocument();
});

test("shows loading while dashboard data is pending", () => {
  vi.mocked(getDashboardOverview).mockImplementation(
    () => new Promise(() => undefined),
  );
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider
        value={{
          user: null,
          login: () => undefined,
          logout: () => undefined,
          clearMustChangePassword: () => undefined,
          hasPermission: () => false,
        }}
      >
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
  expect(
    screen.getByRole("status", { name: "Loading dashboard" }),
  ).toBeInTheDocument();
});

test("shows an error state when dashboard data cannot be retrieved", async () => {
  vi.mocked(getDashboardOverview).mockRejectedValue(new Error("Network error"));
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <AuthContext.Provider
        value={{
          user: null,
          login: () => undefined,
          logout: () => undefined,
          clearMustChangePassword: () => undefined,
          hasPermission: () => false,
        }}
      >
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
  await waitFor(() => {
    expect(
      screen.getByText("Unable to load your dashboard. Please try again."),
    ).toBeInTheDocument();
  });
});
