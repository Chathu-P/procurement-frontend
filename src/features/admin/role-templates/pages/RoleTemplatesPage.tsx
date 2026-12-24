import { useMemo, useState } from "react";
import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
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
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { EmptyState } from "../../../../shared/components/EmptyState";
import {
  PERMISSION_MAP,
  ROLE_TEMPLATES,
} from "../../../../shared/utils/permissions";
import { useAuth } from "../../../auth/context/useAuth";

export function RoleTemplatesPage() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canCreateUsers =
    hasPermission("USER_CREATE") && hasPermission("PERMISSION_ASSIGN");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ROLE_TEMPLATES;
    return ROLE_TEMPLATES.filter(
      (role) =>
        role.name.toLowerCase().includes(q) ||
        role.label.toLowerCase().includes(q) ||
        role.description.toLowerCase().includes(q) ||
        role.permissions.some((p) => p.toLowerCase().includes(q)),
    );
  }, [search]);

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

      {filtered.length === 0 ? (
        <Paper variant="outlined">
          <EmptyState
            title="No matching templates"
            description="Try searching with a different role name or permission code."
          />
        </Paper>
      ) : (
        <Grid container spacing={2}>
          {filtered.map((role) => (
            <Grid key={role.name} size={{ xs: 12, md: 6 }}>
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
                      <Typography variant="h6">{role.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {role.name} · Workflow phases:{" "}
                        {role.phases.length === 6 ? "All" : role.phases.join(", ")}
                      </Typography>
                    </Box>
                    <Chip
                      size="small"
                      label={`${role.permissions.length} permissions`}
                      color="primary"
                      variant="outlined"
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" mt={1} mb={2}>
                    {role.description}
                  </Typography>
                  <Stack direction="row" gap={0.75} flexWrap="wrap">
                    {role.permissions.map((permission) => {
                      const meta = PERMISSION_MAP[permission];
                      return (
                        <Tooltip
                          key={permission}
                          title={meta ? `${meta.label} — ${meta.description}` : permission}
                          arrow
                        >
                          <Chip label={permission} size="small" variant="outlined" />
                        </Tooltip>
                      );
                    })}
                  </Stack>
                </Box>

                {canCreateUsers && (
                  <Box>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<PersonAddOutlinedIcon />}
                      onClick={() =>
                        navigate(
                          `/admin/users/new?template=${encodeURIComponent(role.name)}`,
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
