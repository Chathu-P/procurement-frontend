import { expect, test } from "vitest";
import type { ProcurementRequest } from "../features/workflow/types/workflow";
import { getBudgetCheckStatus } from "../features/workflow/utils/budgetCheckStatus";

const request: Pick<ProcurementRequest, "budgetAvailable" | "comments"> = {
  budgetAvailable: false,
  comments: [
    {
      id: "comment-1",
      authorName: "Applicant",
      authorRole: "Applicant",
      timestamp: "2026-12-27T14:00:00Z",
      message:
        "Procurement request submitted for review and budget verification.",
      type: "SYSTEM",
    },
  ],
};

test("keeps an unchecked budget as pending", () => {
  expect(getBudgetCheckStatus(request)).toBe("PENDING");
});

test("shows a checked unavailable budget as unavailable", () => {
  expect(
    getBudgetCheckStatus({
      ...request,
      comments: [
        {
          ...request.comments[0]!,
          id: "comment-2",
          timestamp: "2026-12-27T15:00:00Z",
          message: "Budget unavailable under budget vote CSI-2026-01.",
        },
      ],
    }),
  ).toBe("UNAVAILABLE");
});

test("uses the current available budget value", () => {
  expect(
    getBudgetCheckStatus({
      ...request,
      budgetAvailable: true,
    }),
  ).toBe("AVAILABLE");
});
