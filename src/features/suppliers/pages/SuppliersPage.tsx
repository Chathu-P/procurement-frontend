import { useMemo, useState } from "react";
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
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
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
import { useToast } from "../../../shared/context/useToast";
import { createSupplier, getSuppliers, updateSupplier } from "../api/suppliersApi";
import type { CreateSupplierPayload, SupplierRecord } from "../types/supplier";
import { SupplierFormDialog } from "../components/SupplierFormDialog";

export function SuppliersPage() {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const canManage =
    hasPermission("MOCK_SUPPLIER_MANAGE") ||
    hasPermission("MOCK_QUOTATION_DRAFT_ENTRY") ||
    hasPermission("MOCK_QUOTATION_MANAGE");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<SupplierRecord | null>(null);

  const {
    data: suppliers = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["suppliers"],
    queryFn: getSuppliers,
  });

  const categories = useMemo(
    () => Array.from(new Set(suppliers.map((s) => s.category))).sort(),
    [suppliers],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter((s) => {
      const matchesCat =
        categoryFilter === "ALL" || s.category === categoryFilter;
      const matchesSearch =
        !q ||
        s.companyName.toLowerCase().includes(q) ||
        s.businessRegNo.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [categoryFilter, search, suppliers]);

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
            placeholder="Search by company name, registration no., contact person, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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
              label={`All (${suppliers.length})`}
              color={categoryFilter === "ALL" ? "primary" : "default"}
              variant={categoryFilter === "ALL" ? "filled" : "outlined"}
              onClick={() => setCategoryFilter("ALL")}
            />
            {categories.map((cat) => (
              <Chip
                key={cat}
                size="small"
                clickable
                label={cat}
                color={categoryFilter === cat ? "primary" : "default"}
                variant={categoryFilter === cat ? "filled" : "outlined"}
                onClick={() => setCategoryFilter(cat)}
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
      ) : filtered.length === 0 ? (
        <Paper variant="outlined">
          <EmptyState
            title="No matching suppliers"
            description="Adjust your search filter or register a new supplier record."
          />
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {filtered.map((supplier) => (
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
                    )}
                  </Stack>

                  <Chip
                    size="small"
                    label={supplier.category}
                    color="primary"
                    variant="outlined"
                    sx={{ mb: 2 }}
                  />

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
