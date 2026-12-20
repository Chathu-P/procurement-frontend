import { Button, Paper, Stack, Typography } from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import PolicyOutlinedIcon from "@mui/icons-material/PolicyOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/useAuth";
import { EmptyState } from "../../../shared/components/EmptyState";
import type { DashboardQuickAction } from "../types/dashboard";

function iconForQuickAction(id: string) {
  if (id.includes("create")) return <AddCircleOutlineIcon fontSize="small" />;
  if (id.includes("user")) return <PeopleOutlineIcon fontSize="small" />;
  if (id.includes("role")) return <PolicyOutlinedIcon fontSize="small" />;
  if (id.includes("review") || id.includes("budget"))
    return <FactCheckOutlinedIcon fontSize="small" />;
  if (id.includes("quotation")) return <StorefrontOutlinedIcon fontSize="small" />;
  if (id.includes("verify")) return <VerifiedOutlinedIcon fontSize="small" />;
  if (id.includes("evaluate")) return <AssessmentOutlinedIcon fontSize="small" />;
  if (id.includes("purchase") || id.includes("order"))
    return <LocalShippingOutlinedIcon fontSize="small" />;
  return <ArrowForwardIcon fontSize="small" />;
}

export function QuickActions({ actions }: { actions: DashboardQuickAction[] }) {
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const visibleActions = actions.filter((action) =>
    action.requiredPermissions.every(hasPermission),
  );

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3.5 }, height: "100%" }}>
      <Typography variant="h6" component="h2" mb={0.5}>
        Quick Actions
      </Typography>
      <Typography variant="caption" color="text.secondary" display="block" mb={2}>
        Shortcuts tailored to your assigned permissions
      </Typography>
      {visibleActions.length === 0 ? (
        <EmptyState title="No quick actions available" />
      ) : (
        <Stack spacing={1.75}>
          {visibleActions.map((action) => (
            <Button
              key={action.id}
              variant="outlined"
              fullWidth
              startIcon={iconForQuickAction(action.id)}
              endIcon={<ArrowForwardIcon fontSize="small" sx={{ ml: "auto" }} />}
              onClick={() => navigate(action.destination)}
              sx={{
                justifyContent: "flex-start",
                py: 1.25,
                px: 2,
                "& .MuiButton-endIcon": { ml: "auto" },
              }}
            >
              {action.label}
            </Button>
          ))}
        </Stack>
      )}
    </Paper>
  );
}
