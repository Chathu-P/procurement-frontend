import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import { apiClient } from "../../../../shared/api/axiosClient";
import { LoadingState } from "../../../../shared/components/LoadingState";
import { PasswordStrengthIndicator } from "../../../../shared/components/PasswordStrengthIndicator";
import { useToast } from "../../../../shared/context/useToast";
import { useConfirm } from "../../../../shared/context/useConfirm";
import { getInitials } from "../../../../shared/utils/formatters";
import {
  PERMISSION_CATALOG,
  ROLE_TEMPLATES,
} from "../../../../shared/utils/permissions";
import type { PermissionCode } from "../../../../shared/types/auth";
import { useAuth } from "../../../auth/context/useAuth";
import type { UserRecord } from "../types/user";

export function UserDetailPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const canUpdate = hasPermission("USER_UPDATE");
  const canAssignPerms = hasPermission("PERMISSION_ASSIGN");
  const canSuspend = hasPermission("USER_SUSPEND");
  const canResetCreds = hasPermission("USER_RESET_CREDENTIALS");

  const [record, setRecord] = useState<UserRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("Engineering");
  const [phone, setPhone] = useState("");
  const [permissions, setPermissions] = useState<PermissionCode[]>([]);
  const [template, setTemplate] = useState("");

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [tempPassword, setTempPassword] = useState("");
  const [showTempPassword, setShowTempPassword] = useState(false);

  const loadUser = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError("");
    try {
      const response = await apiClient.get<UserRecord>(`/admin/users/${userId}`);
      const u = response.data;
      setRecord(u);
      setFullName(u.fullName);
      setDesignation(u.designation);
      setDepartment(u.department);
      setPhone(u.phone);
      setPermissions(u.permissions);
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
      message: `Update profile details and assigned permissions for ${record.fullName}?`,
      confirmLabel: "Save changes",
    });
    if (!ok) return;
    setSaving(true);
    try {
      const response = await apiClient.patch<UserRecord>(
        `/admin/users/${record.id}`,
        {
          fullName: fullName.trim(),
          designation: designation.trim(),
          department,
          phone: phone.trim(),
          permissions,
        },
      );
      setRecord(response.data);
      showToast("User profile and permissions updated", "success");
    } catch {
      showToast("Failed to save user changes", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!record) return;
    const nextStatus = record.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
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
      const response = await apiClient.post<UserRecord>(
        `/admin/users/${record.id}/status`,
        { status: nextStatus },
      );
      setRecord(response.data);
      showToast(
        nextStatus === "SUSPENDED"
          ? `${record.fullName} suspended`
          : `${record.fullName} reactivated`,
        nextStatus === "SUSPENDED" ? "warning" : "success",
      );
    } catch {
      showToast("Unable to change user status", "error");
    }
  };

  const handleResetPassword = async () => {
    if (!record || tempPassword.length < 12) return;
    const ok = await confirm({
      title: "Reset user credentials?",
      message: `Issue a new temporary password for ${record.fullName}? They will be required to change it at their next sign-in.`,
      confirmLabel: "Confirm reset",
      confirmColor: "warning",
    });
    if (!ok) return;
    try {
      const response = await apiClient.post<UserRecord>(
        `/admin/users/${record.id}/reset-password`,
        { temporaryPassword: tempPassword },
      );
      setRecord(response.data);
      setResetDialogOpen(false);
      setTempPassword("");
      showToast("Temporary password reset. User must change it on next sign-in.", "success");
    } catch {
      showToast("Unable to reset temporary password", "error");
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

  const adminPerms = PERMISSION_CATALOG.filter((p) => p.category === "Administration");
  const workflowPerms = PERMISSION_CATALOG.filter(
    (p) => p.category === "Procurement Workflow",
  );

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
                onClick={() => setResetDialogOpen(true)}
              >
                Reset credentials
              </Button>
            )}
            {canSuspend && (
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
              value={department}
              disabled={!canUpdate}
              onChange={(e) => setDepartment(e.target.value)}
            >
              {["Engineering", "Finance", "Science", "Procurement", "Administration"].map(
                (dept) => (
                  <MenuItem key={dept} value={dept}>
                    {dept}
                  </MenuItem>
                ),
              )}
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
            <Typography variant="h6">Direct permissions</Typography>
            <Typography variant="body2" color="text.secondary">
              {permissions.length} permission{permissions.length === 1 ? "" : "s"} selected
            </Typography>
          </Box>
          {canAssignPerms && (
            <Stack direction="row" gap={1} alignItems="center">
              <TextField
                select
                size="small"
                label="Apply template"
                value={template}
                onChange={(e) => {
                  const chosen = e.target.value;
                  setTemplate(chosen);
                  const found = ROLE_TEMPLATES.find((t) => t.name === chosen);
                  if (found) setPermissions([...found.permissions]);
                }}
                sx={{ minWidth: 210 }}
              >
                {ROLE_TEMPLATES.map((t) => (
                  <MenuItem key={t.name} value={t.name}>
                    {t.name}
                  </MenuItem>
                ))}
              </TextField>
              <Button size="small" onClick={() => setPermissions([])}>
                Clear
              </Button>
            </Stack>
          )}
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Typography variant="subtitle2" color="text.secondary" mb={1}>
          Administration
        </Typography>
        <Grid container spacing={1} mb={2.5}>
          {adminPerms.map((perm) => (
            <Grid key={perm.code} size={{ xs: 12, sm: 6, md: 4 }}>
              <Tooltip title={perm.description} arrow>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={permissions.includes(perm.code)}
                      disabled={!canAssignPerms}
                      onChange={() => togglePermission(perm.code)}
                    />
                  }
                  label={perm.label}
                />
              </Tooltip>
            </Grid>
          ))}
        </Grid>

        <Typography variant="subtitle2" color="text.secondary" mb={1}>
          Procurement workflow
        </Typography>
        <Grid container spacing={1}>
          {workflowPerms.map((perm) => (
            <Grid key={perm.code} size={{ xs: 12, sm: 6, md: 4 }}>
              <Tooltip title={perm.description} arrow>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={permissions.includes(perm.code)}
                      disabled={!canAssignPerms}
                      onChange={() => togglePermission(perm.code)}
                    />
                  }
                  label={perm.label}
                />
              </Tooltip>
            </Grid>
          ))}
        </Grid>
      </Paper>

      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/admin/users")}
        >
          Back to users
        </Button>
        {(canUpdate || canAssignPerms) && (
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

      <Dialog
        open={resetDialogOpen}
        onClose={() => setResetDialogOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Reset temporary password</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Provide a temporary password for {record.fullName}. They will be prompted to
            change it after signing in.
          </Typography>
          <TextField
            label="New temporary password"
            type={showTempPassword ? "text" : "password"}
            fullWidth
            value={tempPassword}
            onChange={(e) => setTempPassword(e.target.value)}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showTempPassword ? "Hide password" : "Show password"
                      }
                      onClick={() => setShowTempPassword((v) => !v)}
                      edge="end"
                      size="small"
                    >
                      {showTempPassword ? (
                        <VisibilityOffOutlinedIcon fontSize="small" />
                      ) : (
                        <VisibilityOutlinedIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <PasswordStrengthIndicator password={tempPassword} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={tempPassword.length < 12}
            onClick={() => void handleResetPassword()}
          >
            Confirm reset
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
