import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";
import type { ReactNode } from "react";
import { AuthContext } from "../features/auth/context/authContextInstance";
import { PasswordChangePrompt } from "../features/auth/components/PasswordChangePrompt";
import { ProfilePage } from "../features/auth/pages/ProfilePage";
import type { AuthUser } from "../shared/types/auth";

const user: AuthUser = {
  id: "user-123",
  fullName: "Kavindi Jayawardena",
  email: "kavindi@university.edu",
  employeeNumber: "EMP-101",
  designation: "Lecturer",
  department: "Engineering",
  phone: "+94 77 101 0101",
  permissions: ["MOCK_REQUEST_CREATE", "MOCK_TECHNICAL_COMMENT"],
  mustChangePassword: false,
};

function renderWithUser(content: ReactNode, currentUser = user) {
  return render(
    <AuthContext.Provider
      value={{
        user: currentUser,
        login: () => undefined,
        logout: () => undefined,
        clearMustChangePassword: () => undefined,
        hasPermission: (permission) =>
          currentUser.permissions.includes(permission),
      }}
    >
      <MemoryRouter>{content}</MemoryRouter>
    </AuthContext.Provider>,
  );
}

test("profile shows user details and direct permissions without a role label", () => {
  renderWithUser(<ProfilePage />);

  expect(screen.getByText("Kavindi Jayawardena")).toBeInTheDocument();
  expect(screen.getByText("EMP-101")).toBeInTheDocument();
  expect(screen.getByText("Engineering")).toBeInTheDocument();
  expect(screen.getByText("MOCK_REQUEST_CREATE")).toBeInTheDocument();
  expect(screen.getByText("MOCK_TECHNICAL_COMMENT")).toBeInTheDocument();
  expect(screen.queryByText("Assigned role")).not.toBeInTheDocument();
});

test("backend-flagged users can skip the temporary-password prompt", async () => {
  renderWithUser(<PasswordChangePrompt />, {
    ...user,
    mustChangePassword: true,
  });

  expect(
    screen.getByText("Change your temporary password"),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Skip for now" }));
  await waitFor(() => {
    expect(
      screen.queryByText("Change your temporary password"),
    ).not.toBeInTheDocument();
  });
});
