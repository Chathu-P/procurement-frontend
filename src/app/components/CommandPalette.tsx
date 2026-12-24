import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import DashboardIcon from "@mui/icons-material/Dashboard";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import PeopleIcon from "@mui/icons-material/People";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import PolicyIcon from "@mui/icons-material/Policy";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import AssignmentIcon from "@mui/icons-material/Assignment";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth/context/useAuth";
import { canAccessPhase } from "../../shared/utils/workflowAccess";
import { useDashboard } from "../../features/dashboard/hooks/useDashboard";

interface CommandItem {
  id: string;
  label: string;
  subtitle: string;
  category: "Navigation" | "Procurement Workflow" | "Pending Actions";
  path: string;
  icon: "dashboard" | "profile" | "users" | "createUser" | "roles" | "workflow" | "action";
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

const WORKFLOW_PHASES = [
  { phase: 1, title: "1 · Request", subtitle: "Create, submit, and track procurement requests" },
  { phase: 2, title: "2 · Review and approval", subtitle: "Budget checks, committee decisions, and recalls" },
  { phase: 3, title: "3 · Supplier quotations", subtitle: "Upload scanned postal quotations and enter quotation data" },
  { phase: 4, title: "4 · Verify and review", subtitle: "Verify quotation data against the original documents" },
  { phase: 5, title: "5 · Evaluate and decide", subtitle: "Evaluate bids and submit award recommendations" },
  { phase: 6, title: "6 · Completion", subtitle: "Purchase orders, inspection, and acceptance" },
];

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const { data: dashboard } = useDashboard();

  const items = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [
      {
        id: "nav-dashboard",
        label: "Dashboard",
        subtitle: "Overview, metrics, and pending actions",
        category: "Navigation",
        path: "/",
        icon: "dashboard",
      },
      {
        id: "nav-profile",
        label: "My Profile & Password",
        subtitle: "Account details, direct permissions, and security",
        category: "Navigation",
        path: "/profile",
        icon: "profile",
      },
    ];

    if (hasPermission("SUPPLIER_VIEW")) {
      list.push({
        id: "nav-suppliers",
        label: "Supplier Directory",
        subtitle: "Vendor master records (no supplier login role)",
        category: "Navigation",
        path: "/suppliers",
        icon: "workflow",
      });
    }

    if (hasPermission("USER_VIEW")) {
      list.push({
        id: "nav-users",
        label: "Users Directory",
        subtitle: "Search, inspect, and manage university staff accounts",
        category: "Navigation",
        path: "/admin/users",
        icon: "users",
      });
    }
    if (hasPermission("USER_CREATE") && hasPermission("PERMISSION_ASSIGN")) {
      list.push({
        id: "nav-users-new",
        label: "Create User",
        subtitle: "Provision a new account and email a password setup link",
        category: "Navigation",
        path: "/admin/users/new",
        icon: "createUser",
      });
    }
    if (hasPermission("ROLE_VIEW")) {
      list.push({
        id: "nav-roles",
        label: "Role Templates",
        subtitle: "Compare and apply permission templates",
        category: "Navigation",
        path: "/admin/roles",
        icon: "roles",
      });
    }

    for (const item of WORKFLOW_PHASES.filter((p) =>
      canAccessPhase(hasPermission, p.phase),
    )) {
      list.push({
        id: `wf-${item.phase}`,
        label: item.title,
        subtitle: item.subtitle,
        category: "Procurement Workflow",
        path: `/workflow/${item.phase}`,
        icon: "workflow",
      });
    }

    if (dashboard?.pendingActions) {
      for (const action of dashboard.pendingActions) {
        if (hasPermission(action.requiredPermission)) {
          list.push({
            id: `act-${action.id}`,
            label: `${action.reference} · ${action.title}`,
            subtitle: `${action.action} (${action.phase})`,
            category: "Pending Actions",
            path: `${action.destination}?ref=${encodeURIComponent(action.reference)}`,
            icon: "action",
          });
        }
      }
    }

    return list;
  }, [dashboard, hasPermission]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const clampedIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  const selectItem = (item: CommandItem) => {
    onClose();
    navigate(item.path);
  };

  const renderIcon = (icon: CommandItem["icon"]) => {
    switch (icon) {
      case "dashboard":
        return <DashboardIcon fontSize="small" />;
      case "profile":
        return <AccountCircleIcon fontSize="small" />;
      case "users":
        return <PeopleIcon fontSize="small" />;
      case "createUser":
        return <PersonAddIcon fontSize="small" />;
      case "roles":
        return <PolicyIcon fontSize="small" />;
      case "action":
        return <AssignmentIcon fontSize="small" color="primary" />;
      default:
        return <AccountTreeIcon fontSize="small" />;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-label="Quick command palette"
    >
      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
          <TextField
            autoFocus
            fullWidth
            size="small"
            placeholder="Jump to page, workflow phase, or procurement reference..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActiveIndex((prev) =>
                  filtered.length ? (prev + 1) % filtered.length : 0,
                );
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActiveIndex((prev) =>
                  filtered.length
                    ? (prev - 1 + filtered.length) % filtered.length
                    : 0,
                );
              } else if (event.key === "Enter" && filtered[clampedIndex]) {
                event.preventDefault();
                selectItem(filtered[clampedIndex]);
              }
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Chip label="ESC" size="small" variant="outlined" />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>
        <List sx={{ maxHeight: 380, overflow: "auto", p: 1 }}>
          {filtered.length === 0 ? (
            <Box py={5} textAlign="center">
              <Typography color="text.secondary" variant="body2">
                No matching destinations or procurement items found.
              </Typography>
            </Box>
          ) : (
            filtered.map((item, idx) => (
              <ListItemButton
                key={item.id}
                selected={idx === clampedIndex}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => selectItem(item)}
                sx={{ borderRadius: 1.5, mb: 0.5 }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {renderIcon(item.icon)}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  secondary={item.subtitle}
                  primaryTypographyProps={{ fontWeight: 600, fontSize: "0.9rem" }}
                  secondaryTypographyProps={{ fontSize: "0.78rem" }}
                />
                <Chip
                  label={item.category}
                  size="small"
                  variant="outlined"
                  sx={{ fontSize: "0.7rem", height: 22 }}
                />
              </ListItemButton>
            ))
          )}
        </List>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{
            px: 2,
            py: 1,
            borderTop: 1,
            borderColor: "divider",
            bgcolor: "action.hover",
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Use ↑↓ to navigate, Enter to open
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Shortcut: Ctrl+K / ⌘K
          </Typography>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
