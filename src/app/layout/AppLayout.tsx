import { useEffect, useState, type MouseEvent } from "react";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Popover,
  Slide,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useScrollTrigger,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import PolicyIcon from "@mui/icons-material/Policy";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import uniLogo from "../../assets/logo.jpg";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/context/useAuth";
import { useDashboard } from "../../features/dashboard/hooks/useDashboard";
import { strings } from "../../shared/i18n/strings";
import { useThemeMode } from "../../shared/context/useThemeMode";
import { useConfirm } from "../../shared/context/useConfirm";
import { getInitials } from "../../shared/utils/formatters";
import { CommandPalette } from "../components/CommandPalette";
import { canAccessPhase } from "../../shared/utils/workflowAccess";

const drawerWidth = 288;

const workflowPhases = [
  { phase: 1, label: "1 · Request", path: "/workflow/1", icon: DescriptionOutlinedIcon },
  { phase: 2, label: "2 · Review and approval", path: "/workflow/2", icon: FactCheckOutlinedIcon },
  { phase: 3, label: "3 · Supplier quotations", path: "/workflow/3", icon: StorefrontOutlinedIcon },
  { phase: 4, label: "4 · Verify and review", path: "/workflow/4", icon: VerifiedOutlinedIcon },
  { phase: 5, label: "5 · Evaluate and decide", path: "/workflow/5", icon: AssessmentOutlinedIcon },
  { phase: 6, label: "6 · Completion", path: "/workflow/6", icon: LocalShippingOutlinedIcon },
] as const;

export function AppLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const hideHeader = useScrollTrigger({ threshold: 40 });
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [accountMenuAnchor, setAccountMenuAnchor] = useState<HTMLElement | null>(null);
  const [notifAnchor, setNotifAnchor] = useState<HTMLElement | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, hasPermission } = useAuth();
  const visibleWorkflowPhases = workflowPhases.filter((p) =>
    canAccessPhase(hasPermission, p.phase),
  );
  const { mode, toggleMode } = useThemeMode();
  const { confirm } = useConfirm();
  const { data: dashboard } = useDashboard();

  const pendingNotifications = (dashboard?.pendingActions ?? []).filter((a) =>
    hasPermission(a.requiredPermission),
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigateTo = (path: string) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

  const handleToggleDrawer = () => {
    if (isMobile) {
      setMobileOpen((prev) => !prev);
    } else {
      setDesktopOpen((prev) => !prev);
    }
  };

  const handleOpenAccountMenu = (event: MouseEvent<HTMLElement>) => {
    setAccountMenuAnchor(event.currentTarget);
  };

  const isSelected = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const drawerContent = (
    <Box
      component="nav"
      aria-label="Main navigation"
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        px: 2,
        py: 2.5,
      }}
    >
      <List disablePadding>
        <ListItemButton
          selected={isSelected("/")}
          onClick={() => navigateTo("/")}
          sx={{
            "&.Mui-selected": {
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: "primary.main",
              "& .MuiListItemIcon-root": { color: "primary.main" },
              "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.14) },
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 38 }}>
            <DashboardIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Dashboard"
            primaryTypographyProps={{
              fontWeight: isSelected("/") ? 700 : 500,
              fontSize: "0.9rem",
            }}
          />
        </ListItemButton>
      </List>

      {hasPermission("USER_VIEW") && (
        <Box mt={3}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ px: 1.5, fontWeight: 700, letterSpacing: "0.06em" }}
          >
            ADMINISTRATION
          </Typography>
          <List dense sx={{ mt: 0.5 }} disablePadding>
            <ListItemButton
              selected={isSelected("/admin/users")}
              onClick={() => navigateTo("/admin/users")}
              sx={{
                "&.Mui-selected": {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: "primary.main",
                  "& .MuiListItemIcon-root": { color: "primary.main" },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>
                <PeopleIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Users"
                primaryTypographyProps={{
                  fontWeight: isSelected("/admin/users") ? 700 : 500,
                  fontSize: "0.9rem",
                }}
              />
            </ListItemButton>
            {hasPermission("ROLE_VIEW") && (
              <ListItemButton
                selected={isSelected("/admin/roles")}
                onClick={() => navigateTo("/admin/roles")}
                sx={{
                  "&.Mui-selected": {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: "primary.main",
                    "& .MuiListItemIcon-root": { color: "primary.main" },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 38 }}>
                  <PolicyIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary="Role templates"
                  primaryTypographyProps={{
                    fontWeight: isSelected("/admin/roles") ? 700 : 500,
                    fontSize: "0.9rem",
                  }}
                />
              </ListItemButton>
            )}
          </List>
        </Box>
      )}

      {visibleWorkflowPhases.length > 0 && (
      <Box mt={3}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ px: 1.5, fontWeight: 700, letterSpacing: "0.06em" }}
        >
          PROCUREMENT WORKFLOW
        </Typography>
        <List dense sx={{ mt: 0.5 }} disablePadding>
          {visibleWorkflowPhases.map((phase) => {
            const PhaseIcon = phase.icon;
            const active = isSelected(phase.path);
            return (
              <ListItemButton
                key={phase.path}
                selected={active}
                onClick={() => navigateTo(phase.path)}
                sx={{
                  "&.Mui-selected": {
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: "primary.main",
                    "& .MuiListItemIcon-root": { color: "primary.main" },
                    "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.14) },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 38 }}>
                  <PhaseIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText
                  primary={phase.label}
                  primaryTypographyProps={{
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.875rem",
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>
      )}

      {hasPermission("SUPPLIER_VIEW") && (
        <Box mt={3}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ px: 1.5, fontWeight: 700, letterSpacing: "0.06em" }}
          >
            MASTER RECORDS
          </Typography>
          <List dense sx={{ mt: 0.5 }} disablePadding>
            <ListItemButton
              selected={isSelected("/suppliers")}
              onClick={() => navigateTo("/suppliers")}
              sx={{
                "&.Mui-selected": {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: "primary.main",
                  "& .MuiListItemIcon-root": { color: "primary.main" },
                  "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.14) },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 38 }}>
                <BusinessOutlinedIcon fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary="Suppliers"
                primaryTypographyProps={{
                  fontWeight: isSelected("/suppliers") ? 700 : 500,
                  fontSize: "0.875rem",
                }}
              />
            </ListItemButton>
          </List>
        </Box>
      )}

      <Box sx={{ mt: "auto", pt: 2 }}>
        <Divider sx={{ mb: 1.5 }} />
        <Box
          onClick={() => setPaletteOpen(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setPaletteOpen(true);
            }
          }}
          sx={{
            p: 1.25,
            borderRadius: "6px",
            border: 1,
            borderColor: "divider",
            bgcolor: "action.hover",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            "&:hover": { borderColor: "primary.main" },
          }}
        >
          <Stack direction="row" alignItems="center" gap={1}>
            <SearchIcon fontSize="small" color="action" />
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              Quick search
            </Typography>
          </Stack>
          <Chip
            label="Ctrl+K"
            size="small"
            variant="outlined"
            sx={{ height: 20, fontSize: "0.68rem" }}
          />
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Slide appear={false} direction="down" in={!hideHeader}>
        <AppBar
          position="fixed"
          color="default"
          sx={{
            zIndex: (t) => t.zIndex.drawer + 1,
            bgcolor: alpha(theme.palette.background.paper, 0.85),
            backdropFilter: "blur(14px)",
            borderBottom: 1,
            borderColor: "divider",
            color: "text.primary",
          }}
        >
        <Toolbar sx={{ gap: 1.5, minHeight: { xs: 64, sm: 72 }, px: { xs: 2, sm: 3 } }}>
          <IconButton
            color="inherit"
            onClick={handleToggleDrawer}
            aria-label="Toggle navigation"
            edge="start"
          >
            <MenuIcon />
          </IconButton>
          <Stack
            direction="row"
            alignItems="center"
            gap={1.25}
            onClick={() => navigateTo("/")}
            sx={{ cursor: "pointer", mr: 2 }}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: "6px",
                bgcolor: "#FFFFFF",
                border: 1,
                borderColor: "divider",
                p: 0.35,
                display: "grid",
                placeItems: "center",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              <Box
                component="img"
                src={uniLogo}
                alt="Uva Wellassa University logo"
                sx={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </Box>
            <Box>
              <Typography
                variant="subtitle1"
                fontWeight={700}
                lineHeight={1.15}
                noWrap
              >
                {strings.appName}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: { xs: "none", sm: "block" } }}
              >
                {strings.institutionName}
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ flexGrow: 1 }} />

          <Button
            variant="outlined"
            size="small"
            startIcon={<SearchIcon fontSize="small" />}
            onClick={() => setPaletteOpen(true)}
            aria-label="Open quick command palette"
            sx={{
              display: { xs: "none", sm: "inline-flex" },
              color: "text.secondary",
              borderColor: "divider",
              bgcolor: "background.default",
              px: 1.5,
              gap: 1,
            }}
          >
            <span>Quick jump</span>
            <Chip
              label="Ctrl+K"
              size="small"
              sx={{ height: 20, fontSize: "0.68rem" }}
            />
          </Button>

          <Tooltip title={mode === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
            <IconButton
              color="inherit"
              onClick={toggleMode}
              aria-label="Toggle color theme"
            >
              {mode === "dark" ? (
                <LightModeOutlinedIcon fontSize="small" />
              ) : (
                <DarkModeOutlinedIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>

          <Tooltip title="Pending notifications">
            <IconButton
              color="inherit"
              onClick={(e) => setNotifAnchor(e.currentTarget)}
              aria-label="Open notifications"
            >
              <Badge
                badgeContent={pendingNotifications.length}
                color="error"
                max={9}
              >
                <NotificationsNoneIcon fontSize="small" />
              </Badge>
            </IconButton>
          </Tooltip>

          <Button
            color="inherit"
            onClick={handleOpenAccountMenu}
            aria-label="Open profile"
            endIcon={<KeyboardArrowDownIcon fontSize="small" />}
            sx={{
              textTransform: "none",
              px: 1,
              py: 0.5,
              borderRadius: 2,
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Avatar
              sx={{
                width: 30,
                height: 30,
                mr: { xs: 0, sm: 1 },
                bgcolor: "primary.main",
                fontSize: "0.78rem",
                fontWeight: 700,
              }}
            >
              {getInitials(user?.fullName)}
            </Avatar>
            <Box
              textAlign="left"
              sx={{ display: { xs: "none", md: "block" } }}
            >
              <Typography variant="body2" fontWeight={600} lineHeight={1.15}>
                {user?.fullName}
              </Typography>
              {user?.designation && (
                <Typography variant="caption" color="text.secondary" lineHeight={1}>
                  {user.designation}
                </Typography>
              )}
            </Box>
          </Button>
        </Toolbar>
      </AppBar>
      </Slide>

      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": { width: drawerWidth, boxSizing: "border-box" },
          }}
        >
          <Toolbar sx={{ minHeight: { xs: 64, sm: 72 } }} />
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="persistent"
          open={desktopOpen}
          sx={{
            width: desktopOpen ? drawerWidth : 0,
            flexShrink: 0,
            transition: "width 200ms ease",
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
              borderRight: 1,
              borderColor: "divider",
            },
          }}
        >
          <Toolbar sx={{ minHeight: { xs: 64, sm: 72 } }} />
          {drawerContent}
        </Drawer>
      )}

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          p: { xs: 2.5, sm: 4, lg: 5 },
          transition: "all 200ms ease",
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 64, sm: 72 } }} />
        <Box sx={{ maxWidth: 1320, mx: "auto" }}>
          <Outlet />
        </Box>
      </Box>

      <Menu
        anchorEl={accountMenuAnchor}
        open={Boolean(accountMenuAnchor)}
        onClose={() => setAccountMenuAnchor(null)}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{ paper: { sx: { minWidth: 220, mt: 1 } } }}
      >
        <Box px={2} py={1}>
          <Typography variant="subtitle2" fontWeight={700}>
            {user?.fullName}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            {user?.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            setAccountMenuAnchor(null);
            navigateTo("/profile");
          }}
        >
          <ListItemIcon>
            <AccountCircleIcon fontSize="small" />
          </ListItemIcon>
          My profile & permissions
        </MenuItem>
        <Divider />
        <MenuItem
          onClick={async () => {
            setAccountMenuAnchor(null);
            const ok = await confirm({
              title: "Sign out of portal?",
              message:
                "Are you sure you want to sign out? Any unsaved form changes will be lost.",
              confirmLabel: strings.logout,
              confirmColor: "error",
            });
            if (!ok) return;
            logout();
            navigate("/login");
          }}
        >
          <ListItemIcon>
            <LogoutIcon fontSize="small" color="error" />
          </ListItemIcon>
          <Typography color="error.main" variant="body2" fontWeight={600}>
            {strings.logout}
          </Typography>
        </MenuItem>
      </Menu>

      <Popover
        open={Boolean(notifAnchor)}
        anchorEl={notifAnchor}
        onClose={() => setNotifAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { width: 340, maxWidth: "92vw", mt: 1, p: 1.5 } } }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" px={1} pb={1}>
          <Typography variant="subtitle2" fontWeight={700}>
            Pending Actions
          </Typography>
          <Chip size="small" label={pendingNotifications.length} color="primary" />
        </Stack>
        <Divider />
        {pendingNotifications.length === 0 ? (
          <Box py={3} textAlign="center">
            <Typography variant="body2" color="text.secondary">
              You are all caught up. No pending actions.
            </Typography>
          </Box>
        ) : (
          <List dense disablePadding sx={{ mt: 0.5 }}>
            {pendingNotifications.map((item) => (
              <ListItemButton
                key={item.id}
                onClick={() => {
                  setNotifAnchor(null);
                  navigateTo(`${item.destination}?ref=${encodeURIComponent(item.reference)}`);
                }}
                sx={{ borderRadius: 1.5, alignItems: "flex-start", py: 1 }}
              >
                <ListItemText
                  primary={
                    <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                      <Typography variant="body2" fontWeight={600} noWrap>
                        {item.title}
                      </Typography>
                    </Stack>
                  }
                  secondary={
                    <Stack direction="row" alignItems="center" justifyContent="space-between" mt={0.25}>
                      <Typography variant="caption" color="text.secondary">
                        {item.reference} · {item.action}
                      </Typography>
                      <ArrowForwardIcon sx={{ fontSize: 14 }} color="action" />
                    </Stack>
                  }
                />
              </ListItemButton>
            ))}
          </List>
        )}
      </Popover>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </Box>
  );
}
