import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { CreateUserPage } from "../features/admin/users/pages/CreateUserPage";

test("role template pre-selects permissions that can be changed", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <CreateUserPage />
    </MemoryRouter>,
  );

  await user.click(
    screen.getByLabelText("Start from a role template (optional)"),
  );
  await user.click(await screen.findByRole("option", { name: "SYSTEM_ADMIN" }));
  expect(screen.getByLabelText("View users")).toBeChecked();
  await user.click(screen.getByLabelText("View users"));
  expect(screen.getByLabelText("View users")).not.toBeChecked();
});

test("requires an administrator-provided temporary password", () => {
  render(
    <MemoryRouter>
      <CreateUserPage />
    </MemoryRouter>,
  );

  expect(screen.getByLabelText("Temporary password")).toHaveAttribute(
    "type",
    "password",
  );
  expect(screen.getByLabelText("Confirm temporary password")).toHaveAttribute(
    "type",
    "password",
  );
  expect(
    screen.getByText(/Password strength: Not entered/),
  ).toBeInTheDocument();
});
