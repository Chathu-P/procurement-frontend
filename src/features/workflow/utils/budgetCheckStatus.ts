import type { ProcurementRequest } from "../types/workflow";

export type BudgetCheckStatus = "PENDING" | "AVAILABLE" | "UNAVAILABLE";

const BUDGET_CHECK_MESSAGES = [
  "Budget availability confirmed under budget vote ",
  "Budget unavailable under budget vote ",
];

export function getBudgetCheckStatus(
  request: Pick<ProcurementRequest, "budgetAvailable" | "comments">,
): BudgetCheckStatus {
  if (request.budgetAvailable) return "AVAILABLE";

  const latestCheck = request.comments
    .filter(
      (comment) =>
        comment.type === "SYSTEM" &&
        BUDGET_CHECK_MESSAGES.some((prefix) =>
          comment.message.startsWith(prefix),
        ),
    )
    .sort((left, right) => right.timestamp.localeCompare(left.timestamp))[0];

  return latestCheck ? "UNAVAILABLE" : "PENDING";
}
