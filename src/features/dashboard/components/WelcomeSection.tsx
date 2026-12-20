import {
  Avatar,
  Box,
  Chip,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import AssignmentLateOutlinedIcon from "@mui/icons-material/AssignmentLateOutlined";
import { getInitials } from "../../../shared/utils/formatters";
import type { DashboardUser } from "../types/dashboard";

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

interface WelcomeSectionProps {
  user: DashboardUser;
  pendingCount?: number;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function WelcomeSection({
  user,
  pendingCount = 0,
  onRefresh,
  refreshing = false,
}: WelcomeSectionProps) {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(now);

  return (
    <Paper
      elevation={1}
      sx={{
        p: { xs: 3, sm: 4 },
        mb: 4,
        position: "relative",
        overflow: "hidden",
        background: (theme) =>
          `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.04)} 0%, ${theme.palette.background.paper} 65%)`,
      }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        gap={2}
      >
        <Stack direction="row" alignItems="center" gap={2}>
          <Avatar
            sx={{
              width: 54,
              height: 54,
              bgcolor: "primary.main",
              fontWeight: 700,
              fontSize: "1.15rem",
              display: { xs: "none", sm: "flex" },
            }}
          >
            {getInitials(user.fullName)}
          </Avatar>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 0.5 }}>
              {greetingForHour(now.getHours())}, {user.fullName}
            </Typography>
            <Typography color="text.secondary" variant="body2">
              Here is an overview of your procurement activities.
            </Typography>
            <Stack direction="row" alignItems="center" flexWrap="wrap" gap={1.5} mt={1.25}>
              {(user.designation || user.department) && (
                <Chip
                  size="small"
                  label={[user.designation, user.department]
                    .filter(Boolean)
                    .join(" · ")}
                  variant="outlined"
                  color="primary"
                />
              )}
              <Stack direction="row" alignItems="center" gap={0.5}>
                <CalendarTodayOutlinedIcon
                  sx={{ fontSize: 14, color: "text.secondary" }}
                />
                <Typography variant="caption" color="text.secondary">
                  {date}
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Stack>

        <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
          {pendingCount > 0 && (
            <Chip
              icon={<AssignmentLateOutlinedIcon />}
              label={`${pendingCount} pending`}
              color="primary"
              size="small"
            />
          )}
          {onRefresh && (
            <Tooltip title="Refresh dashboard">
              <IconButton
                size="small"
                onClick={onRefresh}
                disabled={refreshing}
                aria-label="Refresh dashboard"
                sx={{
                  border: 1,
                  borderColor: "divider",
                  bgcolor: "background.paper",
                }}
              >
                <RefreshIcon
                  fontSize="small"
                  sx={{
                    animation: refreshing ? "spin 1s linear infinite" : "none",
                    "@keyframes spin": {
                      "0%": { transform: "rotate(0deg)" },
                      "100%": { transform: "rotate(360deg)" },
                    },
                  }}
                />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
}
