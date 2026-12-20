import type { PermissionCode } from "../../../shared/types/auth";

export interface DashboardUser {
  fullName: string;
  department?: string;
  designation?: string;
}

export interface DashboardStat {
  id: string;
  title: string;
  value: number;
  description?: string;
  requiredPermissions: PermissionCode[];
  destination?: string;
}

export interface PendingAction {
  id: string;
  reference: string;
  title: string;
  phase: string;
  action: string;
  assignedAt: string;
  deadline?: string;
  requiredPermission: PermissionCode;
  destination: string;
}

export interface WorkflowPhaseSummary {
  id: string;
  name: string;
  active: number;
  awaitingAction: number;
  completed: number;
  requiredPermissions: PermissionCode[];
}

export interface RecentActivity {
  id: string;
  description: string;
  reference: string;
  timestamp: string;
  status: string;
  actorName?: string;
  requiredPermissions: PermissionCode[];
}

export interface DashboardQuickAction {
  id: string;
  label: string;
  destination: string;
  requiredPermissions: PermissionCode[];
}

export interface DashboardOverview {
  user: DashboardUser;
  statistics: DashboardStat[];
  pendingActions: PendingAction[];
  workflowSummary: WorkflowPhaseSummary[];
  recentActivities: RecentActivity[];
  quickActions: DashboardQuickAction[];
}
