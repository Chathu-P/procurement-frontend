import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Divider,
  Grid,
  Link,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import {
  fetchDepartments,
  fetchPermissions,
  fetchRoles,
  getUser,
  resendUserInvitation,
  updateUser,
  updateUserPermissions,
  updateUserStatus,
  type MappedUserRecord,
} from "../api/userService";
import { requestPasswordReset } from "../../../auth/api/authService";
import { LoadingState } from "../../../../shared/components/LoadingState";
import { useToast } from "../../../../shared/context/useToast";
import { useConfirm } from "../../../../shared/context/useConfirm";
import { getInitials } from "../../../../shared/utils/formatters";
import {
  ROLE_TEMPLATES,
  ROLE_TEMPLATE_MAP,
  getRoleLabel,
  isRoleCode,
} from "../../../../shared/utils/permissions";
import type { PermissionCode, RoleCode } from "../../../../shared/types/auth";
import { PermissionChecklist } from "../components/PermissionChecklist";
import { useAuth } from "../../../auth/context/useAuth";

export function UserDetailPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { hasPermission, user } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const canUpdate = hasPermission("USER_UPDATE");
  const canAssignPerms = hasPermission("PERMISSION_ASSIGN");
  const canSuspend = hasPermission("USER_SUSPEND");
  const canResetCreds = hasPermission("USER_RESET_CREDENTIALS");

  const [record, setRecord] = useState<MappedUserRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("");
  const [departmentId, setDepartmentId] = useState<number | "">("");
  const [phone, setPhone] = useState("");
  const [permissions, setPermissions] = useState<PermissionCode[]>([]);
  const [role, setRole] = useState<RoleCode | null>(null);

  const { data: departments = [] } = useQuery({
    queryKey: ["backend", "departments"],
    queryFn: fetchDepartments,
  });

  const { data: roles = [] } = useQuery({
    queryKey: ["backend", "roles"],
    queryFn: fetchRoles,
  });

  const { data: backendPermissions = [] } = useQuery({
    queryKey: ["backend", "permissions"],
    queryFn: fetchPermissions,
  });

  const permissionIdByCode = useMemo(
    () => new Map(backendPermissions.map((p) => [p.code, p.id])),
    [backendPermissions],
  );

  const permissionCodeById = useMemo(
    () => new Map(backendPermissions.map((p) => [p.id, p.code])),
    [backendPermissions],
  );

  // Separation of duties, rule 9: administrators cannot change their own
  // permissions or suspend their own account.
  const isSelf = Boolean(user && userId === user.id);
  const canEditAccess = canAssignPerms && !isSelf;
  const canSuspendThis = canSuspend && !isSelf;

  const applyRecord = (u: MappedUserRecord) => {
    setRecord(u);
    setFullName(u.fullName);
    setDesignation(u.designation);
    setDepartmentId(u.departmentId ?? "");
    setPhone(u.phone);
    setPermissions(u.permissions);
    setRole(u.role);
  };

  const loadUser = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const u = await getUser(userId);
      applyRecord(u);
    } catch {
      setError("Unable to load user details.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void loadUser();
  }, [loadUser]);

  const handleSave = async () => {
    if (!record) return;
    const ok = await confirm({
      title: "Save user changes?",
      message: canEditAccess
        ? `Update profile details, role and permissions for ${record.fullName}?`
        : `Update profile details for ${record.fullName}?`,
      confirmLabel: "Save changes",
    });
    if (!ok) return;
    setSaving(true);
    try {
      let updated = record;
      const roleObj = role ? roles.find((r) => r.code === role) : undefined;
      if (canUpdate || (canEditAccess && roleObj && roleObj.id !== record.roleId)) {
        updated = await updateUser(record.id, {
          fullName: fullName.trim() || record.fullName,
          designation: canUpdate ? designation.trim() : record.designation,
          departmentId:
            canUpdate && departmentId !== "" ? departmentId : record.departmentId,
          roleId: canEditAccess && roleObj ? roleObj.id : record.roleId,
          phone: canUpdate ? phone.trim() : record.phone,
        });
      }

      if (canEditAccess) {
        const numericPermissionIds = permissions
          .map((code) => permissionIdByCode.get(code))
          .filter((id): id is number => typeof id === "number");
        updated = await updateUserPermissions(record.id, numericPermissionIds);
      }

      applyRecord(updated);
      showToast(
        canEditAccess ? "User profile, role and permissions updated" : "User profile updated",
        "success",
      );
    } catch (err) {
      const msg =
        isAxiosError<{ message?: string }>(err) && err.response?.data?.message
          ? err.response.data.message
          : "Failed to save user changes";
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!record) return;
    const nextStatus = record.status === "SUSPENDED" ? "VERIFIED" : "SUSPENDED";
    const ok = await confirm({
      title:
        nextStatus === "SUSPENDED"
          ? `Suspend ${record.fullName}?`
          : `Reactivate ${record.fullName}?`,
      message:
        nextStatus === "SUSPENDED"
          ? `${record.fullName} will be unable to sign in until reactivated.`
          : `Restore sign-in access for ${record.fullName}?`,
      confirmLabel: nextStatus === "SUSPENDED" ? "Suspend user" : "Reactivate user",
      confirmColor: nextStatus === "SUSPENDED" ? "warning" : "success",
    });
    if (!ok) return;
    try {
      const updated = await updateUserStatus(record.id, nextStatus);
      applyRecord(updated);
      showToast(
        nextStatus === "SUSPENDED"
          ? `${record.fullName} suspended`
          : `${record.fullName} reactivated`,
        nextStatus === "SUSPENDED" ? "warning" : "success",
      );
    } catch (err) {
      const msg =
        isAxiosError<{ message?: string }>(err) && err.response?.data?.message
          ? err.response.data.message
          : "Unable to change user status";
      showToast(msg, "error");
    }
  };

  const handleResetPassword = async () => {
    if (!record) return;
    const isSetupPending = record.credentialStatus === "SETUP_PENDING";
    const ok = await confirm({
      title: isSetupPending ? "Resend setup invitation?" : "Send password reset email?",
      message: isSetupPending
        ? `Send a new account activation link to ${record.email}?`
        : `Send a password reset link to ${record.email}? ${record.fullName} will choose a new password from the link.`,
      confirmLabel: isSetupPending ? "Resend invitation" : "Send reset email",
      confirmColor: "warning",
    });
    if (!ok) return;
    try {
      if (isSetupPending) {
        await resendUserInvitation(record.id);
        showToast(`Activation invitation resent to ${record.email}`, "success");
      } else {
        await requestPasswordReset(record.email);
        showToast(`Password reset email sent to ${record.email}`, "success");
      }
    } catch {
      showToast("Unable to send the email", "error");
    }
  };

  const togglePermission = (code: PermissionCode) => {
    setPermissions((prev) =>
      prev.includes(code) ? prev.filter((p) => p !== code) : [...prev, code],
    );
  };

  if (loading) return <LoadingState />;
  if (error || !record) {
    return (
      <Stack spacing={2}>
        <Alert severity="error">{error || "User not found."}</Alert>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate("/admin/users")}>
          Back to users
        </Button>
      </Stack>
    );
  }


  return (
    <Stack spacing={3}>
      <Breadcrumbs>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Link component={RouterLink} to="/admin/users" underline="hover" color="inherit">
          Users
        </Link>
        <Typography color="text.primary" fontWeight={600}>
          {record.fullName}
        </Typography>
      </Breadcrumbs>

      <Paper elevation={1} sx={{ p: 3 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ md: "center" }}
          gap={2}
        >
          <Stack direction="row" alignItems="center" gap={2}>
            <Avatar
              sx={{
                width: 56,
                height: 56,
                bgcolor: "primary.main",
                fontWeight: 700,
                fontSize: "1.2rem",
              }}
            >
              {getInitials(record.fullName)}
            </Avatar>
            <Box>
              <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                <Typography variant="h5" component="h1">
                  {record.fullName}
                </Typography>
                <Chip
                  size="small"
                  label={record.status.replace("_", " ")}
                  color={
                    record.status === "ACTIVE"
                      ? "success"
                      : record.status === "SUSPENDED"
                        ? "default"
                        : "warning"
                  }
                />
                <Chip
                  size="small"
                  variant="outlined"
                  label={`Credentials: ${record.credentialStatus.replace("_", " ")}`}
                />
                <Chip size="small" color="primary" label={getRoleLabel(record.role)} />
              </Stack>
              <Typography variant="body2" color="text.secondary" mt={0.5}>
                {record.email} · {record.employeeNumber}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" gap={1} flexWrap="wrap">
            {canResetCreds && (
              <Button
                variant="outlined"
                startIcon={<LockResetOutlinedIcon />}
                onClick={() => void handleResetPassword()}
              >
                {record.credentialStatus === "SETUP_PENDING"
                  ? "Resend invitation"
                  : "Send password reset"}
              </Button>
            )}
            {canSuspendThis && (
              <Button
                variant="outlined"
                color={record.status === "SUSPENDED" ? "success" : "warning"}
                startIcon={
                  record.status === "SUSPENDED" ? (
                    <CheckCircleOutlineIcon />
                  ) : (
                    <BlockOutlinedIcon />
                  )
                }
                onClick={() => void handleToggleStatus()}
              >
                {record.status === "SUSPENDED" ? "Reactivate" : "Suspend"}
              </Button>
            )}
          </Stack>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>
          Account details
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Full name"
              fullWidth
              value={fullName}
              disabled={!canUpdate}
              onChange={(e) => setFullName(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Designation"
              fullWidth
              value={designation}
              disabled={!canUpdate}
              onChange={(e) => setDesignation(e.target.value)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Department"
              fullWidth
              value={departmentId}
              disabled={!canUpdate}
              onChange={(e) => {
                const val = e.target.value;
                setDepartmentId(val === "" ? "" : Number(val));
              }}
            >
              {departments.map((dept) => (
                <MenuItem key={dept.id} value={dept.id}>
                  {dept.name} ({dept.code})
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Phone"
              fullWidth
              value={phone}
              disabled={!canUpdate}
              onChange={(e) => setPhone(e.target.value)}
            />
          </Grid>
        </Grid>
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ sm: "center" }}
          gap={2}
          mb={2}
        >
          <Box>
            <Typography variant="h6">Role and permissions</Typography>
            <Typography variant="body2" color="text.secondary">
              {permissions.length} permission{permissions.length === 1 ? "" : "s"} selected.
              Access comes from these permissions, not from the role.
            </Typography>
          </Box>
          <Stack direction="row" gap={1} alignItems="center">
            <TextField
              select
              size="small"
              label="Role"
              value={role ?? ""}
              disabled={!canEditAccess}
              onChange={(e) => {
                const chosen = e.target.value;
                if (!isRoleCode(chosen)) return;
                setRole(chosen);
                const backendRole = roles.find((r) => r.code === chosen);
                if (backendRole && backendPermissions.length > 0) {
                  const codes = backendRole.permissionIds
                    .map((id) => permissionCodeById.get(id))
                    .filter((c): c is PermissionCode => Boolean(c));
                  if (codes.length > 0) {
                    setPermissions(codes);
                    return;
                  }
                }
                setPermissions([...ROLE_TEMPLATE_MAP[chosen].permissions]);
              }}
              sx={{ minWidth: 260 }}
            >
              {ROLE_TEMPLATES.map((t) => (
                <MenuItem key={t.name} value={t.name}>
                  {t.label}
                </MenuItem>
              ))}
            </TextField>
            {canEditAccess && (
              <Button size="small" onClick={() => setPermissions([])}>
                Clear
              </Button>
            )}
          </Stack>
        </Stack>

        {isSelf && (
          <Alert severity="info" sx={{ mb: 2 }}>
            You cannot change your own role or permissions, or suspend your own account.
          </Alert>
        )}

        <Divider sx={{ mb: 2 }} />

        <PermissionChecklist
          selected={permissions}
          onToggle={togglePermission}
          disabled={!canEditAccess}
        />
      </Paper>

      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/admin/users")}
        >
          Back to users
        </Button>
        {(canUpdate || canEditAccess) && (
          <Button
            variant="contained"
            startIcon={<SaveOutlinedIcon />}
            disabled={saving}
            onClick={() => void handleSave()}
          >
            {saving ? "Saving..." : "Save changes"}
          </Button>
        )}
      </Stack>

    </Stack>
  );
}
