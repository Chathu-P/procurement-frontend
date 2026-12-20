export function getInitials(name?: string): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRelativeDeadline(isoDate?: string): {
  label: string;
  urgent: boolean;
  overdue: boolean;
} | null {
  if (!isoDate) return null;
  const target = new Date(isoDate).getTime();
  const now = Date.now();
  const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) {
    return {
      label: `${Math.abs(diffDays)}d overdue`,
      urgent: true,
      overdue: true,
    };
  }
  if (diffDays === 0) {
    return { label: "Due today", urgent: true, overdue: false };
  }
  if (diffDays === 1) {
    return { label: "Due tomorrow", urgent: true, overdue: false };
  }
  if (diffDays <= 3) {
    return { label: `Due in ${diffDays} days`, urgent: true, overdue: false };
  }
  return { label: `Due in ${diffDays} days`, urgent: false, overdue: false };
}

export function formatDateTime(isoDate: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoDate));
}

export function formatDateOnly(isoDate: string): string {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(
    new Date(isoDate),
  );
}
