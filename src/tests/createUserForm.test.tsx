import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { CreateUserPage } from "../features/admin/users/pages/CreateUserPage";

test("lists exactly the eight roles by their names", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <CreateUserPage />
    </MemoryRouter>,
  );

  await user.click(screen.getByLabelText("Role"));
  const options = await screen.findAllByRole("option");
  expect(options.map((o) => o.textContent)).toEqual([
    "System Administrator",
    "Procurement Committee Chair",
    "Senior Assistant Bursar",
    "Management Assistant",
    "Technical Evaluator",
    "Applicant (Requester)",
    "Head of Department",
    "Dean",
  ]);
});

test("choosing a role pre-selects its permissions, which can still be changed", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <CreateUserPage />
    </MemoryRouter>,
  );

  await user.click(screen.getByLabelText("Role"));
  await user.click(await screen.findByRole("option", { name: "Senior Assistant Bursar" }));
  expect(screen.getByLabelText("Verify budget availability")).toBeChecked();
  expect(screen.getByLabelText("Verify quotation data")).toBeChecked();
  expect(screen.getByLabelText("View users")).not.toBeChecked();
  await user.click(screen.getByLabelText("Verify budget availability"));
  expect(screen.getByLabelText("Verify budget availability")).not.toBeChecked();
});

test("a role is required to create a user", async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <CreateUserPage />
    </MemoryRouter>,
  );

  await user.click(screen.getByRole("button", { name: "Create user" }));
  expect(await screen.findByText("Select the user's role")).toBeInTheDocument();
});

test("does not ask the administrator for a password", () => {
  render(
    <MemoryRouter>
      <CreateUserPage />
    </MemoryRouter>,
  );

  expect(
    screen.queryByRole("textbox", { name: /password/i }),
  ).not.toBeInTheDocument();
  expect(document.querySelector('input[type="password"]')).toBeNull();
  expect(screen.queryByText(/Password strength/)).not.toBeInTheDocument();
});
