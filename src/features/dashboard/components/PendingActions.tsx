import { useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
  alpha,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/useAuth";
import { EmptyState } from "../../../shared/components/EmptyState";
import { formatDateOnly, formatRelativeDeadline } from "../../../shared/utils/formatters";
import type { PendingAction } from "../types/dashboard";

export function PendingActions({ actions }: { actions: PendingAction[] }) {
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const visibleActions = useMemo(
    () => actions.filter((action) => hasPermission(action.requiredPermission)),
    [actions, hasPermission],
  );

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleActions.filter(
      (action) =>
        !q ||
        action.title.toLowerCase().includes(q) ||
        action.reference.toLowerCase().includes(q) ||
        action.phase.toLowerCase().includes(q),
    );
  }, [query, visibleActions]);

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 }, height: "100%" }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        gap={1.5}
        mb={2}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          <Typography variant="h6" component="h2">
            My Pending Actions
          </Typography>
          {visibleActions.length > 0 && (
            <Chip size="small" label={visibleActions.length} color="primary" />
          )}
        </Stack>
      </Stack>

      {visibleActions.length > 1 && (
        <TextField
          size="small"
          fullWidth
          placeholder="Filter by title, reference (e.g. PR-2026), or phase..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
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

      {visibleActions.length === 0 ? (
        <EmptyState
          title="No pending actions"
          description="There are no tasks requiring your attention."
        />
      ) : filteredActions.length === 0 ? (
        <EmptyState
          title="No matching pending actions"
          description="Try clearing your search filter."
        />
      ) : (
        <Stack spacing={2}>
          {filteredActions.map((action) => {
            const deadlineMeta = formatRelativeDeadline(action.deadline);
            return (
              <Paper
                key={action.id}
                variant="outlined"
                sx={{
                  p: 2.5,
                  borderLeft: 3,
                  borderLeftColor: "primary.main",
                  "&:hover": {
                    bgcolor: (theme) => alpha(theme.palette.primary.main, 0.025),
                    borderColor: "primary.main",
                  },
                }}
              >
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ sm: "center" }}
                  gap={1.5}
                >
                  <Box minWidth={0}>
                    <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                      <Typography variant="subtitle1" fontWeight={600}>
                        {action.title}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" color="text.secondary" mt={0.25}>
                      {action.reference} · {action.phase}
                    </Typography>
                    <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap" mt={0.75}>
                      <Typography variant="caption" color="text.secondary">
                        Assigned {formatDateOnly(action.assignedAt)}
                        {action.deadline
                          ? ` · Due ${formatDateOnly(action.deadline)}`
                          : ""}
                      </Typography>
                      {deadlineMeta && (
                        <Chip
                          size="small"
                          icon={<ScheduleOutlinedIcon sx={{ fontSize: "14px !important" }} />}
                          label={deadlineMeta.label}
                          color={deadlineMeta.overdue ? "error" : deadlineMeta.urgent ? "warning" : "default"}
                          variant="outlined"
                          sx={{ height: 20, fontSize: "0.7rem" }}
                        />
                      )}
                    </Stack>
                  </Box>
                  <Button
                    variant="contained"
                    size="small"
                    endIcon={<ArrowForwardIcon />}
                    onClick={() =>
                      navigate(
                        `${action.destination}?ref=${encodeURIComponent(action.reference)}`,
                      )
                    }
                    sx={{ flexShrink: 0 }}
                  >
                    {action.action}
                  </Button>
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      )}
    </Paper>
  );
}
