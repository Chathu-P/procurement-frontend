import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Grid,
  Skeleton,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import InsightsOutlinedIcon from "@mui/icons-material/InsightsOutlined";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/useAuth";
import { EmptyState } from "../../../shared/components/EmptyState";
import type { DashboardStat } from "../types/dashboard";

interface DashboardStatsProps {
  statistics: DashboardStat[];
  loading?: boolean;
}

function iconForStat(id: string) {
  if (id.includes("user")) return <PeopleOutlineIcon fontSize="small" />;
  if (id.includes("verif") || id.includes("eval"))
    return <VerifiedOutlinedIcon fontSize="small" />;
  if (id.includes("deliver")) return <LocalShippingOutlinedIcon fontSize="small" />;
  if (id.includes("order") || id.includes("quotation"))
    return <ReceiptLongOutlinedIcon fontSize="small" />;
  if (id.includes("budget") || id.includes("approved"))
    return <InsightsOutlinedIcon fontSize="small" />;
  return <AssignmentOutlinedIcon fontSize="small" />;
}

export function DashboardStats({
  statistics,
  loading = false,
}: DashboardStatsProps) {
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const visibleStatistics = statistics.filter((stat) =>
    stat.requiredPermissions.every(hasPermission),
  );

  if (loading) {
    return (
      <Grid container spacing={2} aria-label="Loading dashboard statistics">
        {[0, 1, 2, 3].map((item) => (
          <Grid key={item} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Skeleton variant="rounded" height={120} />
          </Grid>
        ))}
      </Grid>
    );
  }

  if (!visibleStatistics.length) {
    return <EmptyState title="No summary statistics available" />;
  }

  return (
    <Grid container spacing={3}>
      {visibleStatistics.map((stat) => (
        <Grid key={stat.id} size={{ xs: 12, sm: 6, lg: 3 }}>
          <Card
            variant="outlined"
            sx={{
              height: "100%",
              "&:hover": stat.destination
                ? {
                    transform: "translateY(-2px)",
                    borderColor: "primary.main",
                    boxShadow: (theme) =>
                      `0 6px 20px ${alpha(theme.palette.primary.main, 0.12)}`,
                  }
                : undefined,
            }}
          >
            <CardActionArea
              disabled={!stat.destination}
              onClick={() => stat.destination && navigate(stat.destination)}
              aria-label={
                stat.destination ? `${stat.title}: ${stat.value}` : stat.title
              }
              sx={{ height: "100%", display: "flex", alignItems: "stretch" }}
            >
              <CardContent sx={{ width: "100%", p: 3 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  mb={1.5}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: 2,
                      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                      color: "primary.main",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {iconForStat(stat.id)}
                  </Box>
                  {stat.destination && (
                    <ArrowOutwardIcon
                      fontSize="small"
                      sx={{ color: "text.secondary", opacity: 0.7 }}
                    />
                  )}
                </Stack>
                <Typography color="text.secondary" variant="body2" fontWeight={500}>
                  {stat.title}
                </Typography>
                <Typography variant="h4" component="p" fontWeight={700} mt={0.5}>
                  {stat.value}
                </Typography>
                {stat.description && (
                  <Typography color="text.secondary" variant="caption" mt={0.5} display="block">
                    {stat.description}
                  </Typography>
                )}
              </CardContent>
            </CardActionArea>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
