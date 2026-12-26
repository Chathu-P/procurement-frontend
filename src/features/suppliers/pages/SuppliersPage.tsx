import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  Link,
  Paper,
  Stack,
  TablePagination,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link as RouterLink } from "react-router-dom";
import { EmptyState } from "../../../shared/components/EmptyState";
import { LoadingState } from "../../../shared/components/LoadingState";
import { useAuth } from "../../auth/context/useAuth";
import { useConfirm } from "../../../shared/context/useConfirm";
import { useToast } from "../../../shared/context/useToast";
import {
  createSupplier,
  getSupplierCategories,
  listSuppliers,
  updateSupplier,
  updateSupplierStatus,
} from "../api/suppliersApi";
import type { CreateSupplierPayload, SupplierRecord } from "../types/supplier";
import { SupplierFormDialog } from "../components/SupplierFormDialog";

export function SuppliersPage() {
  const { hasPermission } = useAuth();
  const { confirm } = useConfirm();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const canManage = hasPermission("SUPPLIER_MANAGE");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(12);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierRecord | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(0);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const activeParam =
    statusFilter === "ALL" ? undefined : statusFilter === "ACTIVE";

  const {
    data: pageData,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: [
      "suppliers",
      "list",
      { page, size, search, categoryFilter, statusFilter },
    ],
    queryFn: () =>
      listSuppliers({
        page,
        size,
        search,
        category: categoryFilter === "ALL" ? undefined : categoryFilter,
        active: activeParam,
      }),
    placeholderData: (prev) => prev,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["suppliers", "categories"],
    queryFn: getSupplierCategories,
  });

  const suppliers = pageData?.content ?? [];
  const totalElements = pageData?.totalElements ?? 0;

  const saveMutation = useMutation({
    mutationFn: (payload: CreateSupplierPayload) =>
      editing ? updateSupplier(editing.id, payload) : createSupplier(payload),
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      showToast(
        editing
          ? `Updated supplier ${saved.companyName}`
          : `Added supplier ${saved.companyName}`,
        "success",
      );
      setEditing(null);
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({
      supplier,
      nextActive,
    }: {
      supplier: SupplierRecord;
      nextActive: boolean;
    }) => updateSupplierStatus(supplier.id, nextActive),
    onSuccess: async (updated) => {
      await queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      showToast(
        updated.active
          ? `Reactivated supplier ${updated.companyName}`
          : `Deactivated supplier ${updated.companyName}`,
        updated.active ? "success" : "warning",
      );
    },
    onError: () => {
      showToast("Unable to update supplier status.", "error");
    },
  });

  const handleToggleStatus = async (supplier: SupplierRecord) => {
    const nextActive = supplier.active === false;
    const ok = await confirm({
      title: nextActive
        ? `Reactivate ${supplier.companyName}?`
        : `Deactivate ${supplier.companyName}?`,
      message: nextActive
        ? "This supplier will be marked active again in the directory."
        : "This supplier will be marked inactive. You can reactivate it anytime.",
      confirmLabel: nextActive ? "Reactivate" : "Deactivate",
      confirmColor: nextActive ? "success" : "warning",
    });
    if (!ok) return;
    statusMutation.mutate({ supplier, nextActive });
  };

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 1.5 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Typography color="text.primary" fontWeight={600}>
          Suppliers
        </Typography>
      </Breadcrumbs>

      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        gap={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Supplier Directory
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Maintain vendor details used when keying postal supplier quotations.
          </Typography>
        </Box>
        {canManage && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            Add supplier
          </Button>
        )}
      </Stack>

      <Alert severity="info" sx={{ mb: 3 }}>
        Suppliers are registered strictly as <strong>vendor master records</strong>{" "}
        for quotation intake and purchase orders. There is{" "}
        <strong>no supplier user role or login account</strong> in the system.
      </Alert>

      <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
        <Stack spacing={2}>
          <TextField
            size="small"
            fullWidth
            placeholder="Search by company name, registration no., contact person, email, or category..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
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
          <Stack direction="row" gap={1} flexWrap="wrap">
            <Chip
              size="small"
              clickable
              label="All statuses"
              color={statusFilter === "ALL" ? "secondary" : "default"}
              variant={statusFilter === "ALL" ? "filled" : "outlined"}
              onClick={() => {
                setStatusFilter("ALL");
                setPage(0);
              }}
            />
            <Chip
              size="small"
              clickable
              label="Active"
              color={statusFilter === "ACTIVE" ? "success" : "default"}
              variant={statusFilter === "ACTIVE" ? "filled" : "outlined"}
              onClick={() => {
                setStatusFilter("ACTIVE");
                setPage(0);
              }}
            />
            <Chip
              size="small"
              clickable
              label="Inactive"
              color={statusFilter === "INACTIVE" ? "warning" : "default"}
              variant={statusFilter === "INACTIVE" ? "filled" : "outlined"}
              onClick={() => {
                setStatusFilter("INACTIVE");
                setPage(0);
              }}
            />
          </Stack>
          <Stack direction="row" gap={1} flexWrap="wrap">
            <Chip
              size="small"
              clickable
              label="All categories"
              color={categoryFilter === "ALL" ? "primary" : "default"}
              variant={categoryFilter === "ALL" ? "filled" : "outlined"}
              onClick={() => {
                setCategoryFilter("ALL");
                setPage(0);
              }}
            />
            {categories.map((cat) => (
              <Chip
                key={cat}
                size="small"
                clickable
                label={cat}
                color={categoryFilter === cat ? "primary" : "default"}
                variant={categoryFilter === cat ? "filled" : "outlined"}
                onClick={() => {
                  setCategoryFilter(cat);
                  setPage(0);
                }}
              />
            ))}
          </Stack>
        </Stack>
      </Paper>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={() => void refetch()}>
              Retry
            </Button>
          }
        >
          Unable to load suppliers.
        </Alert>
      ) : suppliers.length === 0 ? (
        <Paper variant="outlined">
          <EmptyState
            title="No matching suppliers"
            description="Adjust your search filter or register a new supplier record."
          />
        </Paper>
      ) : (
        <>
        <Grid container spacing={3}>
          {suppliers.map((supplier) => (
            <Grid key={supplier.id} size={{ xs: 12, md: 6, lg: 4 }}>
              <Paper
                variant="outlined"
                sx={{
                  p: 3,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 2,
                  opacity: supplier.active === false ? 0.72 : 1,
                  "&:hover": {
                    borderColor: "primary.main",
                    transform: "translateY(-2px)",
                  },
                }}
              >
                <Box>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="flex-start"
                    gap={1}
                    mb={1.5}
                  >
                    <Stack direction="row" alignItems="center" gap={1.25} minWidth={0}>
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: 2,
                          bgcolor: "primary.main",
                          color: "#fff",
                          display: "grid",
                          placeItems: "center",
                          flexShrink: 0,
                        }}
                      >
                        <BusinessOutlinedIcon fontSize="small" />
                      </Box>
                      <Box minWidth={0}>
                        <Typography variant="subtitle1" fontWeight={700} noWrap>
                          {supplier.companyName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Reg: {supplier.businessRegNo}
                        </Typography>
                      </Box>
                    </Stack>
                    {canManage && (
                      <Stack direction="row" spacing={0.25}>
                        <Tooltip title="Edit supplier details">
                          <IconButton
                            size="small"
                            aria-label={`Edit ${supplier.companyName}`}
                            onClick={() => {
                              setEditing(supplier);
                              setDialogOpen(true);
                            }}
                          >
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip
                          title={
                            supplier.active === false
                              ? "Reactivate supplier"
                              : "Deactivate supplier"
                          }
                        >
                          <IconButton
                            size="small"
                            color={
                              supplier.active === false ? "success" : "warning"
                            }
                            aria-label={
                              supplier.active === false
                                ? `Reactivate ${supplier.companyName}`
                                : `Deactivate ${supplier.companyName}`
                            }
                            disabled={statusMutation.isPending}
                            onClick={() => void handleToggleStatus(supplier)}
                          >
                            {supplier.active === false ? (
                              <CheckCircleOutlineIcon fontSize="small" />
                            ) : (
                              <BlockOutlinedIcon fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    )}
                  </Stack>

                  <Stack direction="row" gap={1} flexWrap="wrap" mb={2}>
                    <Chip
                      size="small"
                      label={supplier.category}
                      color="primary"
                      variant="outlined"
                    />
                    <Chip
                      size="small"
                      label={supplier.active === false ? "Inactive" : "Active"}
                      color={supplier.active === false ? "default" : "success"}
                    />
                  </Stack>

                  <Stack spacing={1}>
                    {supplier.contactPerson && (
                      <Stack direction="row" alignItems="center" gap={1}>
                        <PersonOutlineIcon sx={{ fontSize: 16 }} color="action" />
                        <Typography variant="body2">
                          {supplier.contactPerson}
                        </Typography>
                      </Stack>
                    )}
                    {supplier.email && (
                      <Stack direction="row" alignItems="center" gap={1}>
                        <EmailOutlinedIcon sx={{ fontSize: 16 }} color="action" />
                        <Typography variant="body2" noWrap>
                          {supplier.email}
                        </Typography>
                      </Stack>
                    )}
                    {supplier.phone && (
                      <Stack direction="row" alignItems="center" gap={1}>
                        <PhoneOutlinedIcon sx={{ fontSize: 16 }} color="action" />
                        <Typography variant="body2">{supplier.phone}</Typography>
                      </Stack>
                    )}
                    {supplier.address && (
                      <Stack direction="row" alignItems="flex-start" gap={1}>
                        <LocationOnOutlinedIcon
                          sx={{ fontSize: 16, mt: 0.25 }}
                          color="action"
                        />
                        <Typography variant="caption" color="text.secondary">
                          {supplier.address}
                        </Typography>
                      </Stack>
                    )}
                  </Stack>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
        <Paper variant="outlined" sx={{ mt: 3 }}>
          <TablePagination
            component="div"
            count={totalElements}
            page={page}
            onPageChange={(_, nextPage) => setPage(nextPage)}
            rowsPerPage={size}
            rowsPerPageOptions={[6, 12, 24]}
            onRowsPerPageChange={(event) => {
              setSize(Number(event.target.value));
              setPage(0);
            }}
          />
        </Paper>
        </>
      )}

      <SupplierFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditing(null);
        }}
        initialSupplier={editing}
        onSave={async (payload) => saveMutation.mutateAsync(payload)}
      />
    </Box>
  );
}
