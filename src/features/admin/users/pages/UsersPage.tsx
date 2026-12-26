import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  InputAdornment,
  Link,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useQuery } from "@tanstack/react-query";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import {
  fetchDepartments,
  listUsers,
  type MappedUserRecord,
} from "../api/userService";
import { getRoleLabel } from "../../../../shared/utils/permissions";
import { LoadingState } from "../../../../shared/components/LoadingState";
import { EmptyState } from "../../../../shared/components/EmptyState";
import { getInitials } from "../../../../shared/utils/formatters";
import type { PageResponse } from "../types/user";
import { useAuth } from "../../../auth/context/useAuth";

export function UsersPage() {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canCreateUsers =
    hasPermission("USER_CREATE") && hasPermission("PERMISSION_ASSIGN");

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [departmentId, setDepartmentId] = useState<number | "">("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [data, setData] = useState<PageResponse<MappedUserRecord> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { data: departments = [] } = useQuery({
    queryKey: ["backend", "departments"],
    queryFn: fetchDepartments,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput);
      setPage(0);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    listUsers({
      page,
      size,
      sort: `fullName,${sortDir}`,
      search,
      status,
      departmentId,
    })
      .then((response) => {
        if (active) setData(response);
      })
      .catch(() => {
        if (active) setError("Unable to load users.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, size, search, status, departmentId, sortDir]);

  const sortedUsers = useMemo(() => {
    const rows = [...(data?.content ?? [])];
    rows.sort((a, b) =>
      sortDir === "asc"
        ? a.fullName.localeCompare(b.fullName)
        : b.fullName.localeCompare(a.fullName),
    );
    return rows;
  }, [data, sortDir]);

  const hasFilters = Boolean(searchInput || status || departmentId);

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setDepartmentId("");
    setPage(0);
  };

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 1.5 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Typography color="text.primary" fontWeight={600}>
          Users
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
            Users
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage university staff accounts, credential status, and direct permissions.
          </Typography>
        </Box>
        {canCreateUsers && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/admin/users/new")}
          >
            Create user
          </Button>
        )}
      </Stack>

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          mb: 2,
          display: "flex",
          gap: 1.5,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <TextField
          label="Search"
          placeholder="Name, email, or ID..."
          size="small"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          sx={{ minWidth: 240, flexGrow: 1 }}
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
        <TextField
          select
          label="Status"
          size="small"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">All statuses</MenuItem>
          <MenuItem value="ACTIVE">Active</MenuItem>
          <MenuItem value="SETUP_PENDING">Setup pending</MenuItem>
          <MenuItem value="SUSPENDED">Suspended</MenuItem>
        </TextField>
        <TextField
          select
          label="Department"
          size="small"
          value={departmentId}
          onChange={(event) => {
            const val = event.target.value;
            setDepartmentId(val === "" ? "" : Number(val));
            setPage(0);
          }}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">All departments</MenuItem>
          {departments.map((dept) => (
            <MenuItem key={dept.id} value={dept.id}>
              {dept.name}
            </MenuItem>
          ))}
        </TextField>
        {hasFilters && (
          <Button
            size="small"
            startIcon={<ClearIcon />}
            onClick={clearFilters}
          >
            Clear
          </Button>
        )}
      </Paper>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : sortedUsers.length === 0 ? (
        <Paper variant="outlined">
          <EmptyState
            title="No users found"
            description="Try changing the filters or create a new user."
          />
        </Paper>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table aria-label="Users">
            <TableHead>
              <TableRow>
                <TableCell>
                  <TableSortLabel
                    active
                    direction={sortDir}
                    onClick={() =>
                      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"))
                    }
                  >
                    Name
                  </TableSortLabel>
                </TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Permissions</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Details</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedUsers.map((user) => (
                <TableRow
                  key={user.id}
                  hover
                  onClick={() => navigate(`/admin/users/${user.id}`)}
                  sx={{ cursor: "pointer" }}
                >
                  <TableCell>
                    <Stack direction="row" alignItems="center" gap={1.5}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          bgcolor: "primary.main",
                        }}
                      >
                        {getInitials(user.fullName)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {user.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {user.designation} · {user.employeeNumber}
                        </Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.department}</TableCell>
                  <TableCell>{getRoleLabel(user.role)}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`${user.permissions.length} assigned`}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.status.replace("_", " ")}
                      color={
                        user.status === "ACTIVE"
                          ? "success"
                          : user.status === "SUSPENDED"
                            ? "default"
                            : "warning"
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      endIcon={<ArrowForwardIcon fontSize="inherit" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/admin/users/${user.id}`);
                      }}
                    >
                      Manage
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={data?.totalElements ?? 0}
            page={page}
            onPageChange={(_, nextPage) => setPage(nextPage)}
            rowsPerPage={size}
            onRowsPerPageChange={(event) => {
              setSize(Number(event.target.value));
              setPage(0);
            }}
          />
        </TableContainer>
      )}
    </Box>
  );
}
