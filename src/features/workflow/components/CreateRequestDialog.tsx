import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { workflowErrorMessage } from "../api/workflowApi";
import { fetchDepartments } from "../../admin/users/api/userService";
import { formatCurrency } from "../../../shared/utils/formatters";
import { useConfirm } from "../../../shared/context/useConfirm";
import type {
  CreateProcurementPayload,
  ProcurementRequest,
} from "../types/workflow";

interface DraftLineItem {
  description: string;
  quantity: number;
  unit: string;
  estimatedUnitPrice: number;
  specifications: string;
}

interface CreateRequestDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateProcurementPayload) => Promise<void>;
  defaultDepartment?: string;
  /**
   * A recalled request to copy into a new application. The recalled request
   * itself stays locked; this always creates a new request with a new reference.
   */
  prefillFrom?: ProcurementRequest | null;
}

const emptyItem = (): DraftLineItem => ({
  description: "",
  quantity: 1,
  unit: "units",
  estimatedUnitPrice: 0,
  specifications: "",
});

export function CreateRequestDialog({
  open,
  onClose,
  onSubmit,
  defaultDepartment = "Engineering",
  prefillFrom,
}: CreateRequestDialogProps) {
  const { confirm } = useConfirm();
  const {
    data: departments = [],
    isLoading: isLoadingDepartments,
    isError: isDepartmentsError,
    refetch: refetchDepartments,
  } = useQuery({
    queryKey: ["departments"],
    queryFn: fetchDepartments,
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState(defaultDepartment);
  const [budgetCode, setBudgetCode] = useState("");
  const [deadline, setDeadline] = useState("");
  const [justification, setJustification] = useState("");
  const [items, setItems] = useState<DraftLineItem[]>([emptyItem()]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const preferredDepartment = prefillFrom?.department ?? defaultDepartment;
  const selectedDepartment = departments.some(({ name }) => name === department)
    ? department
    : departments.find(({ name }) => name === preferredDepartment)?.name ??
      departments[0]?.name ??
      "";

  useEffect(() => {
    if (!open) return;
    setError("");
    if (prefillFrom) {
      setTitle(prefillFrom.title);
      setDepartment(prefillFrom.department);
      setBudgetCode(prefillFrom.budgetCode ?? "");
      setDeadline(
        prefillFrom.deadline ? prefillFrom.deadline.slice(0, 10) : "",
      );
      setJustification(prefillFrom.justification);
      setItems(
        prefillFrom.items.length
          ? prefillFrom.items.map((item) => ({
            description: item.description,
            quantity: item.quantity,
            unit: item.unit,
            estimatedUnitPrice: item.estimatedUnitPrice,
            specifications: item.specifications,
          }))
          : [emptyItem()],
      );
    } else {
      setTitle("");
      setDepartment(defaultDepartment);
      setBudgetCode("");
      setDeadline("");
      setJustification("");
      setItems([emptyItem()]);
    }
  }, [defaultDepartment, prefillFrom, open]);

  const estimatedTotal = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + Math.max(0, item.quantity) * Math.max(0, item.estimatedUnitPrice),
        0,
      ),
    [items],
  );

  const updateItem = <K extends keyof DraftLineItem>(
    index: number,
    field: K,
    value: DraftLineItem[K],
  ) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !justification.trim()) {
      setError("Title and procurement justification are required.");
      return;
    }
    if (!departments.some(({ name }) => name === selectedDepartment)) {
      setError("Select an active department before submitting.");
      return;
    }
    const validItems = items.filter((item) => item.description.trim().length > 0);
    if (validItems.length === 0) {
      setError("Add at least one line item with a description.");
      return;
    }
    if (validItems.some((item) => item.quantity <= 0 || item.estimatedUnitPrice <= 0)) {
      setError("Each line item must have a positive quantity and estimated price.");
      return;
    }
    const ok = await confirm({
      title: "Submit procurement request?",
      message: `Submit "${title.trim()}" (${formatCurrency(estimatedTotal)}) for review and budget verification? Once submitted, the request is locked and cannot be edited.`,
      confirmLabel: "Submit request",
    });
    if (!ok) return;
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        department: selectedDepartment,
        budgetCode: budgetCode.trim() || undefined,
        deadline: deadline || undefined,
        justification: justification.trim(),
        items: validItems.map((item) => ({
          ...item,
          description: item.description.trim(),
          unit: item.unit.trim() || "units",
          specifications: item.specifications.trim() || "Standard university specification",
        })),
      });
      onClose();
    } catch (submitError) {
      setError(workflowErrorMessage(
        submitError,
        "Unable to save procurement request. Please try again.",
      ));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {prefillFrom
          ? `New application (corrections to ${prefillFrom.reference})`
          : "New procurement request"}
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {isDepartmentsError ? (
            <Alert
              severity="error"
              sx={{ mb: 2 }}
              action={
                <Button color="inherit" onClick={() => void refetchDepartments()}>
                  Retry
                </Button>
              }
            >
              Unable to load departments.
            </Alert>
          ) : !isLoadingDepartments && departments.length === 0 ? (
            <Alert severity="warning" sx={{ mb: 2 }}>
              No active departments are available. The request cannot be submitted.
            </Alert>
          ) : null}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                label="Request title"
                fullWidth
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Robotics laboratory sensor kits"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Department"
                fullWidth
                value={selectedDepartment}
                onChange={(e) => setDepartment(e.target.value)}
                disabled={
                  isLoadingDepartments ||
                  isDepartmentsError ||
                  departments.length === 0
                }
                helperText={
                  isLoadingDepartments ? "Loading departments..." : undefined
                }
              >
                {departments.map(
                  (dept) => (
                    <MenuItem key={dept.id} value={dept.name}>
                      {dept.name}
                    </MenuItem>
                  ),
                )}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Budget vote / code (optional)"
                fullWidth
                value={budgetCode}
                onChange={(e) => setBudgetCode(e.target.value)}
                placeholder="e.g., ENG-LAB-2026-08"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Target deadline"
                type="date"
                fullWidth
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Academic / operational justification"
                fullWidth
                required
                multiline
                rows={2}
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
              />
            </Grid>
          </Grid>

          <Divider sx={{ my: 2.5 }} />

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            mb={1.5}
          >
            <Typography variant="subtitle1" fontWeight={700}>
              Line items
            </Typography>
            <Button
              size="small"
              startIcon={<AddIcon />}
              onClick={() => setItems((prev) => [...prev, emptyItem()])}
            >
              Add item
            </Button>
          </Stack>

          <Stack spacing={1.5}>
            {items.map((item, idx) => (
              <Paper key={idx} variant="outlined" sx={{ p: 1.5 }}>
                <Grid container spacing={1.5} alignItems="center">
                  <Grid size={{ xs: 12, md: 5 }}>
                    <TextField
                      size="small"
                      label="Item description"
                      fullWidth
                      value={item.description}
                      onChange={(e) =>
                        updateItem(idx, "description", e.target.value)
                      }
                    />
                  </Grid>
                  <Grid size={{ xs: 4, md: 2 }}>
                    <TextField
                      size="small"
                      label="Qty"
                      type="number"
                      fullWidth
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(idx, "quantity", Number(e.target.value))
                      }
                      slotProps={{ htmlInput: { min: 1 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 4, md: 2 }}>
                    <TextField
                      size="small"
                      label="Unit"
                      fullWidth
                      value={item.unit}
                      onChange={(e) => updateItem(idx, "unit", e.target.value)}
                    />
                  </Grid>
                  <Grid size={{ xs: 4, md: 2 }}>
                    <TextField
                      size="small"
                      label="Unit price (LKR)"
                      type="number"
                      fullWidth
                      value={item.estimatedUnitPrice}
                      onChange={(e) =>
                        updateItem(idx, "estimatedUnitPrice", Number(e.target.value))
                      }
                      slotProps={{ htmlInput: { min: 0 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 1 }} textAlign="right">
                    <IconButton
                      size="small"
                      color="error"
                      disabled={items.length === 1}
                      aria-label={`Remove item ${idx + 1}`}
                      onClick={() =>
                        setItems((prev) => prev.filter((_, i) => i !== idx))
                      }
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      size="small"
                      label="Technical specifications"
                      fullWidth
                      value={item.specifications}
                      onChange={(e) =>
                        updateItem(idx, "specifications", e.target.value)
                      }
                    />
                  </Grid>
                </Grid>
              </Paper>
            ))}
          </Stack>

          <Stack
            direction="row"
            justifyContent="flex-end"
            alignItems="center"
            gap={1}
            mt={2}
          >
            <Typography variant="body2" color="text.secondary">
              Estimated total:
            </Typography>
            <Typography variant="h6" color="primary.main" fontWeight={700}>
              {formatCurrency(estimatedTotal)}
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={
              submitting ||
              isLoadingDepartments ||
              isDepartmentsError ||
              departments.length === 0
            }
          >
            {submitting ? "Submitting..." : "Submit request"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
