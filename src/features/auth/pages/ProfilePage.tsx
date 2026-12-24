import { useMemo, useState } from "react";
import {
  Avatar,
  Box,
  Chip,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import SearchIcon from "@mui/icons-material/Search";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import { useAuth } from "../context/useAuth";
import { ChangePasswordForm } from "../components/ChangePasswordForm";
import { useToast } from "../../../shared/context/useToast";
import { getInitials } from "../../../shared/utils/formatters";
import { PERMISSION_MAP, getRoleLabel } from "../../../shared/utils/permissions";

export function ProfilePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [permQuery, setPermQuery] = useState("");

  const filteredPermissions = useMemo(() => {
    if (!user) return [];
    const q = permQuery.trim().toLowerCase();
    if (!q) return user.permissions;
    return user.permissions.filter((code) => {
      const meta = PERMISSION_MAP[code];
      return (
        code.toLowerCase().includes(q) ||
        meta?.label.toLowerCase().includes(q) ||
        meta?.description.toLowerCase().includes(q)
      );
    });
  }, [permQuery, user]);

  if (!user) return null;

  const copyValue = async (label: string, value?: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied to clipboard`, "info");
    } catch {
      showToast(`Unable to copy ${label.toLowerCase()}`, "warning");
    }
  };

  const details: Array<{ label: string; value?: string; copyable?: boolean }> = [
    { label: "Account ID", value: user.id, copyable: true },
    { label: "Full name", value: user.fullName },
    { label: "Institutional email", value: user.email, copyable: true },
    { label: "Employee number", value: user.employeeNumber, copyable: true },
    { label: "Role", value: getRoleLabel(user.role) },
    { label: "Designation", value: user.designation },
    { label: "Department", value: user.department },
    { label: "Phone", value: user.phone },
  ];

  return (
    <Stack spacing={3}>
      <Paper
        elevation={1}
        sx={{
          p: { xs: 2.5, sm: 3 },
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Stack direction="row" alignItems="center" gap={2}>
          <Avatar
            sx={{
              width: 60,
              height: 60,
              bgcolor: "primary.main",
              fontSize: "1.25rem",
              fontWeight: 700,
            }}
          >
            {getInitials(user.fullName)}
          </Avatar>
          <Box>
            <Typography variant="h4" component="h1">
              My profile
            </Typography>
            <Typography variant="body1" fontWeight={600}>
              {user.fullName}
            </Typography>
            <Stack direction="row" gap={1} flexWrap="wrap" mt={0.5}>
              {user.role && <Chip size="small" label={getRoleLabel(user.role)} color="primary" />}
              {user.designation && <Chip size="small" label={user.designation} color="primary" variant="outlined" />}
              {user.department && <Chip size="small" label={user.department} variant="outlined" />}
            </Stack>
          </Box>
        </Stack>
        <Chip
          icon={<VerifiedUserOutlinedIcon />}
          label={`${user.permissions.length} direct permission${user.permissions.length === 1 ? "" : "s"}`}
          color={user.permissions.length > 0 ? "success" : "default"}
          variant="outlined"
        />
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h6" component="h2" mb={2}>
          Personal details
        </Typography>
        <Grid container spacing={2}>
          {details.map(({ label, value, copyable }) => (
            <Grid key={label} size={{ xs: 12, sm: 6 }}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: "background.default",
                  border: 1,
                  borderColor: "divider",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                }}
              >
                <Box minWidth={0}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {label}
                  </Typography>
                  <Typography variant="body2" fontWeight={600} noWrap>
                    {value || "Not provided"}
                  </Typography>
                </Box>
                {copyable && value && (
                  <Tooltip title={`Copy ${label.toLowerCase()}`}>
                    <IconButton
                      size="small"
                      aria-label={`Copy ${label}`}
                      onClick={() => void copyValue(label, value)}
                    >
                      <ContentCopyIcon fontSize="inherit" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Grid>
          ))}
        </Grid>
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ sm: "center" }}
          gap={1.5}
          mb={2}
        >
          <Box>
            <Typography variant="h6" component="h2">
              Assigned permissions
            </Typography>
            <Typography color="text.secondary" variant="body2">
              These permissions are assigned directly to your account.
            </Typography>
          </Box>
          {user.permissions.length > 0 && (
            <TextField
              size="small"
              placeholder="Filter permissions..."
              value={permQuery}
              onChange={(e) => setPermQuery(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        </Stack>
        {user.permissions.length ? (
          filteredPermissions.length ? (
            <Stack direction="row" gap={1} flexWrap="wrap">
              {filteredPermissions.map((permission) => {
                const meta = PERMISSION_MAP[permission];
                return (
                  <Tooltip
                    key={permission}
                    title={meta ? `${meta.label} — ${meta.description}` : permission}
                    arrow
                  >
                    <Chip label={permission} variant="outlined" color="primary" />
                  </Tooltip>
                );
              })}
            </Stack>
          ) : (
            <Typography color="text.secondary" variant="body2">
              No permissions match &ldquo;{permQuery}&rdquo;.
            </Typography>
          )
        ) : (
          <Typography color="text.secondary">
            No permissions are currently assigned.
          </Typography>
        )}
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack direction="row" alignItems="center" gap={1} mb={1}>
          <LockResetOutlinedIcon color="primary" />
          <Typography variant="h6" component="h2">
            Change password
          </Typography>
        </Stack>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Update your password regularly to keep your procurement account secure.
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Box maxWidth={520}>
          <ChangePasswordForm />
        </Box>
      </Paper>
    </Stack>
  );
}
