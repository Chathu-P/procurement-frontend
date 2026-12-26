import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./layout/AppLayout";
import { StatusPage } from "./pages/StatusPage";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { WorkflowPhasePage } from "../features/workflow/pages/WorkflowPhasePage";
import { RequireAuth } from "../features/auth/components/RequireAuth";
import { RequirePermission } from "../features/auth/components/RequirePermission";
import { RequirePermissions } from "../features/auth/components/RequirePermissions";
import { UsersPage } from "../features/admin/users/pages/UsersPage";
import { UserDetailPage } from "../features/admin/users/pages/UserDetailPage";
import { CreateUserPage } from "../features/admin/users/pages/CreateUserPage";
import { RoleTemplatesPage } from "../features/admin/role-templates/pages/RoleTemplatesPage";
import { ForgotPasswordPage } from "../features/auth/pages/ForgotPasswordPage";
import { SetPasswordPage } from "../features/auth/pages/PasswordPages";
import { ProfilePage } from "../features/auth/pages/ProfilePage";
import { DashboardPage } from "../features/dashboard/pages/DashboardPage";
import { SuppliersPage } from "../features/suppliers/pages/SuppliersPage";

export const appRouter = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/forgot-password", element: <ForgotPasswordPage /> },
  { path: "/set-password", element: <SetPasswordPage /> },
  { path: "/activate", element: <SetPasswordPage /> },
  { path: "/activate-account", element: <SetPasswordPage /> },
  { path: "/reset-password", element: <SetPasswordPage /> },
  { path: "/403", element: <StatusPage code={403} /> },
  { path: "*", element: <StatusPage code={404} /> },
  {
    path: "/",
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "profile", element: <ProfilePage /> },
          {
            path: "suppliers",
            element: (
              <RequirePermission permission="SUPPLIER_VIEW">
                <SuppliersPage />
              </RequirePermission>
            ),
          },
          { path: "workflow/:phase", element: <WorkflowPhasePage /> },
          {
            path: "admin/users",
            element: (
              <RequirePermission permission="USER_VIEW">
                <UsersPage />
              </RequirePermission>
            ),
          },
          {
            path: "admin/users/new",
            element: (
              <RequirePermissions
                permissions={["USER_CREATE", "PERMISSION_ASSIGN"]}
              >
                <CreateUserPage />
              </RequirePermissions>
            ),
          },
          {
            path: "admin/users/:userId",
            element: (
              <RequirePermission permission="USER_VIEW">
                <UserDetailPage />
              </RequirePermission>
            ),
          },
          {
            path: "admin/roles",
            element: (
              <RequirePermission permission="ROLE_VIEW">
                <RoleTemplatesPage />
              </RequirePermission>
            ),
          },
        ],
      },
    ],
  },
]);
