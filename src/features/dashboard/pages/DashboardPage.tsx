import {
  Alert,
  Box,
  Button,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useAuth } from "../../auth/context/useAuth";
import { useDashboard } from "../hooks/useDashboard";
import { useToast } from "../../../shared/context/useToast";
import { WelcomeSection } from "../components/WelcomeSection";
import { DashboardStats } from "../components/DashboardStats";
import { PendingActions } from "../components/PendingActions";
import { WorkflowOverview } from "../components/WorkflowOverview";
import { RecentActivities } from "../components/RecentActivities";
import { QuickActions } from "../components/QuickActions";

function DashboardLoading() {
  return (
    <Stack spacing={2} aria-label="Loading dashboard" role="status">
      <Skeleton variant="rounded" height={160} />
      <Stack direction="row" gap={2}>
        {[0, 1, 2, 3].map((item) => (
          <Skeleton
            key={item}
            variant="rounded"
            height={120}
            sx={{ flex: 1 }}
          />
        ))}
      </Stack>
      <Skeleton variant="rounded" height={240} />
      <Skeleton variant="rounded" height={160} />
    </Stack>
  );
}

export function DashboardPage() {
  const { user, hasPermission } = useAuth();
  const { data, isLoading, isError, isFetching, refetch } = useDashboard();
  const { showToast } = useToast();

  if (isLoading) return <DashboardLoading />;
  if (isError || !data) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={() => void refetch()}>
            Retry
          </Button>
        }
      >
        Unable to load your dashboard. Please try again.
      </Alert>
    );
  }

  const isEmpty =
    data.statistics.length === 0 &&
    data.pendingActions.length === 0 &&
    data.workflowSummary.length === 0 &&
    data.recentActivities.length === 0 &&
    data.quickActions.length === 0;

  const visiblePending = data.pendingActions.filter((action) =>
    hasPermission(action.requiredPermission),
  );

  const handleRefresh = async () => {
    await refetch();
    showToast("Dashboard refreshed", "info");
  };

  return (
    <Box>
      <WelcomeSection
        user={{
          fullName: data.user.fullName || user?.fullName || "User",
          department: data.user.department,
          designation: data.user.designation,
        }}
        pendingCount={visiblePending.length}
        onRefresh={() => void handleRefresh()}
        refreshing={isFetching}
      />
      {isEmpty ? (
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" component="h2">
            Your dashboard is ready
          </Typography>
          <Typography color="text.secondary" mt={1}>
            There are no procurement items or actions available for your account
            yet.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={4}>
          <DashboardStats statistics={data.statistics} />
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, lg: 7 }}>
              <PendingActions actions={data.pendingActions} />
            </Grid>
            <Grid size={{ xs: 12, lg: 5 }}>
              <QuickActions actions={data.quickActions} />
            </Grid>
          </Grid>
          {data.workflowSummary.length > 0 && (
            <WorkflowOverview phases={data.workflowSummary} />
          )}
          <RecentActivities activities={data.recentActivities} />
        </Stack>
      )}
    </Box>
  );
}
