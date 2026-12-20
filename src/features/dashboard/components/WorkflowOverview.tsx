import {
  Box,
  Chip,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/useAuth";
import { EmptyState } from "../../../shared/components/EmptyState";
import type { WorkflowPhaseSummary } from "../types/dashboard";

const PHASE_ROUTE_BY_ID: Record<string, string> = {
  request: "/workflow/1",
  review: "/workflow/2",
  quotation: "/workflow/3",
  quotations: "/workflow/3",
  verify: "/workflow/4",
  evaluate: "/workflow/5",
  completion: "/workflow/6",
};

export function WorkflowOverview({
  phases,
}: {
  phases: WorkflowPhaseSummary[];
}) {
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const visiblePhases = phases.filter((phase) =>
    phase.requiredPermissions.every(hasPermission),
  );

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Box>
          <Typography variant="h6" component="h2">
            Procurement Workflow
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Select any phase to inspect active requests and actions
          </Typography>
        </Box>
      </Stack>

      {visiblePhases.length === 0 ? (
        <EmptyState title="Workflow overview unavailable" />
      ) : (
        <Grid container spacing={3}>
          {visiblePhases.map((phase, idx) => {
            const total = phase.active + phase.completed;
            const completionPct =
              total > 0 ? Math.round((phase.completed / total) * 100) : 0;
            const destination = PHASE_ROUTE_BY_ID[phase.id] ?? `/workflow/${idx + 1}`;

            return (
              <Grid key={phase.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Paper
                  variant="outlined"
                  onClick={() => navigate(destination)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate(destination);
                    }
                  }}
                  sx={{
                    p: 2.5,
                    height: "100%",
                    cursor: "pointer",
                    transition: "all 160ms ease",
                    "&:hover": {
                      borderColor: "primary.main",
                      transform: "translateY(-2px)",
                      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.025),
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    mb={1}
                  >
                    <Typography variant="subtitle2" fontWeight={700}>
                      {phase.name}
                    </Typography>
                    <ArrowForwardIcon fontSize="small" color="action" />
                  </Stack>

                  <Stack direction="row" gap={0.75} flexWrap="wrap" mb={1.5}>
                    <Chip
                      size="small"
                      label={`${phase.active} active`}
                      variant="outlined"
                    />
                    {phase.awaitingAction > 0 && (
                      <Chip
                        size="small"
                        label={`${phase.awaitingAction} awaiting action`}
                        color="warning"
                      />
                    )}
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={completionPct}
                    sx={{ height: 6, borderRadius: 3, mb: 0.75 }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {phase.completed} completed ({completionPct}%)
                  </Typography>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Paper>
  );
}
