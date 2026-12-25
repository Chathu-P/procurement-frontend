import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Collapse,
  Grid,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PersonAddOutlinedIcon from "@mui/icons-material/PersonAddOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { useQuery } from "@tanstack/react-query";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { EmptyState } from "../../../../shared/components/EmptyState";
import { LoadingState } from "../../../../shared/components/LoadingState";
import {
  PERMISSION_MAP,
  ROLE_TEMPLATE_MAP,
  isRoleCode,
} from "../../../../shared/utils/permissions";
import type { PermissionCode } from "../../../../shared/types/auth";
import { useAuth } from "../../../auth/context/useAuth";
import {
  fetchPermissions,
  fetchRoles,
  type PermissionOption,
} from "../../users/api/userService";

export function RoleTemplatesPage() {
  const [search, setSearch] = useState("");
  const [expandedRoles, setExpandedRoles] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canCreateUsers =
    hasPermission("USER_CREATE") && hasPermission("PERMISSION_ASSIGN");

  const {
    data: roles = [],
    isLoading: loadingRoles,
    isError: rolesError,
  } = useQuery({
    queryKey: ["backend", "roles"],
    queryFn: fetchRoles,
  });

  const {
    data: permissions = [],
    isLoading: loadingPermissions,
    isError: permissionsError,
  } = useQuery({
    queryKey: ["backend", "permissions"],
    queryFn: fetchPermissions,
  });

  const permissionById = useMemo(
    () => new Map<number, PermissionOption>(permissions.map((p) => [p.id, p])),
    [permissions],
  );

  const enrichedRoles = useMemo(
    () =>
      roles.map((role) => {
        const resolvedPermissions = role.permissionIds
          .map((id) => permissionById.get(id))
          .filter((p): p is PermissionOption => Boolean(p));
        const phases = isRoleCode(role.code)
          ? ROLE_TEMPLATE_MAP[role.code].phases
          : null;
        return {
          ...role,
          phases,
          permissions: resolvedPermissions,
        };
      }),
    [permissionById, roles],
  );

  const toggleExpanded = (roleCode: string) => {
    setExpandedRoles((prev) => ({ ...prev, [roleCode]: !prev[roleCode] }));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return enrichedRoles;
    return enrichedRoles.filter(
      (role) =>
        role.code.toLowerCase().includes(q) ||
        role.name.toLowerCase().includes(q) ||
        role.description.toLowerCase().includes(q) ||
        role.permissions.some((p) => p.code.toLowerCase().includes(q)),
    );
  }, [enrichedRoles, search]);

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 1.5 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Typography color="text.primary" fontWeight={600}>
          Role templates
        </Typography>
      </Breadcrumbs>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        gap={2}
        mb={2.5}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Role templates
          </Typography>
          <Typography color="text.secondary" variant="body2" mt={0.5}>
            A role is a template. Each user stores one role, and choosing it pre-fills
            these permissions, which can still be adjusted. Access always comes from the
            user&apos;s own permissions, never from the role.
          </Typography>
        </Box>
        <TextField
          size="small"
          placeholder="Filter templates or permissions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 260 }}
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
      </Stack>

      {loadingRoles || loadingPermissions ? (
        <LoadingState />
      ) : rolesError || permissionsError ? (
        <Alert severity="error">
          Unable to load role templates and permissions from the backend.
        </Alert>
      ) : filtered.length === 0 ? (
        <Paper variant="outlined">
          <EmptyState
            title="No matching templates"
            description="Try searching with a different role name or permission code."
          />
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {filtered.map((role) => (
            <Grid key={role.id} size={{ xs: 12, md: 6 }}>
              <Paper
                variant="outlined"
                sx={{
                  p: 2.5,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                <Box>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    gap={1}
                    mb={0.5}
                  >
                    <Box>
                      <Typography variant="h6">{role.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {role.code}
                        {role.phases && role.phases.length > 0
                          ? ` · Workflow phases: ${
                              role.phases.length === 6
                                ? "All"
                                : role.phases.join(", ")
                            }`
                          : ""}
                      </Typography>
                    </Box>
                    <Chip
                      size="small"
                      label={`${role.permissions.length} permissions`}
                      color="primary"
                      variant="outlined"
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" mt={1} mb={1.5}>
                    {role.description}
                  </Typography>
                  <Button
                    size="small"
                    variant="text"
                    onClick={() => toggleExpanded(role.code)}
                    endIcon={
                      expandedRoles[role.code] ? (
                        <ExpandLessIcon />
                      ) : (
                        <ExpandMoreIcon />
                      )
                    }
                    sx={{
                      px: 0.75,
                      color: "text.secondary",
                      fontSize: "0.8125rem",
                      fontWeight: 600,
                      textTransform: "none",
                    }}
                  >
                    {expandedRoles[role.code]
                      ? "Hide permissions"
                      : `Show permissions (${role.permissions.length})`}
                  </Button>
                  <Collapse in={Boolean(expandedRoles[role.code])}>
                    <Stack direction="row" gap={0.75} flexWrap="wrap" mt={1.5}>
                      {role.permissions.map((permission) => {
                        const meta =
                          PERMISSION_MAP[permission.code as PermissionCode];
                        const tooltip = meta
                          ? `${meta.label} — ${permission.description || meta.description}`
                          : permission.description || permission.code;
                        return (
                          <Tooltip key={permission.id} title={tooltip} arrow>
                            <Chip
                              label={permission.code}
                              size="small"
                              variant="outlined"
                            />
                          </Tooltip>
                        );
                      })}
                    </Stack>
                  </Collapse>
                </Box>

                {canCreateUsers && (
                  <Box>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<PersonAddOutlinedIcon />}
                      onClick={() =>
                        navigate(
                          `/admin/users/new?template=${encodeURIComponent(role.code)}`,
                        )
                      }
                    >
                      Create user with this role
                    </Button>
                  </Box>
                )}
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
