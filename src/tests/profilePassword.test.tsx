import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";
import type { ReactNode } from "react";
import { AuthContext } from "../features/auth/context/authContextInstance";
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
  role: "APPLICANT",
  permissions: ["REQUEST_CREATE", "TECH_REVIEW_SUBMIT"],
};

function renderWithUser(content: ReactNode, currentUser = user) {
  return render(
    <AuthContext.Provider
      value={{
        user: currentUser,
        login: () => undefined,
        logout: async () => undefined,
        hasPermission: (permission) =>
          currentUser.permissions.includes(permission),
      }}
    >
      <MemoryRouter>{content}</MemoryRouter>
    </AuthContext.Provider>,
  );
}

test("profile shows user details, the role and the direct permissions", () => {
  renderWithUser(<ProfilePage />);

  expect(screen.getAllByText("Kavindi Jayawardena").length).toBeGreaterThan(0);
  expect(screen.queryByText("Account ID")).not.toBeInTheDocument();
  expect(screen.getAllByText("Lecturer")).toHaveLength(1);
  expect(screen.getByText("EMP-101")).toBeInTheDocument();
  expect(screen.getAllByText("Engineering").length).toBeGreaterThan(0);
  expect(screen.getAllByText("Applicant (Requester)").length).toBeGreaterThan(0);
  expect(screen.getByText("REQUEST_CREATE")).toBeInTheDocument();
  expect(screen.getByText("TECH_REVIEW_SUBMIT")).toBeInTheDocument();
});
