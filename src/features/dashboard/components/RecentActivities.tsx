import { useMemo, useState } from "react";
import {
  Box,
  Chip,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
  alpha,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import { useNavigate } from "react-router-dom";
import { EmptyState } from "../../../shared/components/EmptyState";
import { useAuth } from "../../auth/context/useAuth";
import { formatDateTime } from "../../../shared/utils/formatters";
import { accessiblePhases } from "../../../shared/utils/workflowAccess";
import type { RecentActivity } from "../types/dashboard";

function statusColor(status: string): "success" | "warning" | "info" | "default" | "error" {
  const s = status.toLowerCase();
  if (s.includes("approved") || s.includes("completed")) return "success";
  if (s.includes("recalled") || s.includes("returned") || s.includes("pending")) return "warning";
  if (s.includes("reject")) return "error";
  if (s.includes("progress") || s.includes("review")) return "info";
  return "default";
}

export function RecentActivities({
  activities,
}: {
  activities: RecentActivity[];
}) {
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const firstAccessiblePhase = accessiblePhases(hasPermission)[0];
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const activityDestination = (reference: string) => {
    if (!firstAccessiblePhase) return "/";
    return `/workflow/${firstAccessiblePhase}?ref=${encodeURIComponent(reference)}`;
  };

  const visibleActivities = useMemo(
    () =>
      activities.filter((activity) =>
        activity.requiredPermissions.every(hasPermission),
      ),
    [activities, hasPermission],
  );

  const statuses = useMemo(
    () => Array.from(new Set(visibleActivities.map((a) => a.status))),
    [visibleActivities],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleActivities.filter((activity) => {
      const matchesStatus =
        statusFilter === "ALL" || activity.status === statusFilter;
      const matchesSearch =
        !q ||
        activity.description.toLowerCase().includes(q) ||
        activity.reference.toLowerCase().includes(q) ||
        (activity.actorName?.toLowerCase().includes(q) ?? false);
      return matchesStatus && matchesSearch;
    });
  }, [search, statusFilter, visibleActivities]);

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        gap={1.5}
        mb={2}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          <HistoryOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="h6" component="h2">
            Recent Procurement Activities
          </Typography>
        </Stack>
        {statuses.length > 1 && (
          <Stack direction="row" gap={0.75} flexWrap="wrap">
            <Chip
              size="small"
              label="All"
              clickable
              color={statusFilter === "ALL" ? "primary" : "default"}
              variant={statusFilter === "ALL" ? "filled" : "outlined"}
              onClick={() => setStatusFilter("ALL")}
            />
            {statuses.map((status) => (
              <Chip
                key={status}
                size="small"
                label={status}
                clickable
                color={statusFilter === status ? "primary" : "default"}
                variant={statusFilter === status ? "filled" : "outlined"}
                onClick={() => setStatusFilter(status)}
              />
            ))}
          </Stack>
        )}
      </Stack>

      {visibleActivities.length > 1 && (
        <TextField
          size="small"
          fullWidth
          placeholder="Search recent activities or reference..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 2 }}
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

      {visibleActivities.length === 0 ? (
        <EmptyState title="No recent activities" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching activities"
          description="Adjust your filter to view other procurement updates."
        />
      ) : (
        <Stack
          component="ul"
          spacing={1.5}
          sx={{ listStyle: "none", p: 0, m: 0 }}
        >
          {filtered.map((activity) => (
            <Box
              component="li"
              key={activity.id}
              onClick={() => navigate(activityDestination(activity.reference))}
              sx={{
                p: 2,
                borderRadius: 2,
                border: 1,
                borderColor: "divider",
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { sm: "center" },
                justifyContent: "space-between",
                gap: 1,
                cursor: "pointer",
                transition: "background-color 140ms ease, border-color 140ms ease",
                "&:hover": {
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.03),
                  borderColor: "primary.main",
                },
              }}
            >
              <Box>
                <Typography fontWeight={600} variant="body2">
                  {activity.description}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {activity.reference} · {formatDateTime(activity.timestamp)}
                  {activity.actorName ? ` · ${activity.actorName}` : ""}
                </Typography>
              </Box>
              <Chip
                size="small"
                label={activity.status}
                color={statusColor(activity.status)}
                variant="outlined"
              />
            </Box>
          ))}
        </Stack>
      )}
    </Paper>
  );
}
