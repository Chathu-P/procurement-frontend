import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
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
  alpha,
} from "@mui/material";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddBusinessOutlinedIcon from "@mui/icons-material/AddBusinessOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createSupplier, getSuppliers } from "../../suppliers/api/suppliersApi";
import type { CreateSupplierPayload } from "../../suppliers/types/supplier";
import { SupplierFormDialog } from "../../suppliers/components/SupplierFormDialog";
import { useToast } from "../../../shared/context/useToast";
import { useConfirm } from "../../../shared/context/useConfirm";
import { formatCurrency } from "../../../shared/utils/formatters";
import type {
  DraftQuotationPayload,
  ProcurementRequest,
  SupplierQuotation,
} from "../types/workflow";

interface QuotationDraftDialogProps {
  open: boolean;
  onClose: () => void;
  request: ProcurementRequest;
  editingQuotation?: SupplierQuotation | null;
  onSubmit: (payload: DraftQuotationPayload) => Promise<void>;
}

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB demo limit

function DraftDialogBody({
  onClose,
  request,
  editingQuotation,
  onSubmit,
}: Omit<QuotationDraftDialogProps, "open">) {
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const { data: suppliers = [] } = useQuery({
    queryKey: ["suppliers"],
    queryFn: getSuppliers,
  });

  const defaultQty = request.items.reduce((sum, i) => sum + i.quantity, 0) || 1;
  const defaultSpecs = request.items.map((i) => i.specifications).join("; ");

  const [supplierId, setSupplierId] = useState(
    editingQuotation?.supplierId ?? "",
  );
  const [supplierName, setSupplierName] = useState(
    editingQuotation?.supplierName ?? "",
  );
  const [receivedDate, setReceivedDate] = useState(
    editingQuotation?.receivedDate ?? new Date().toISOString().slice(0, 10),
  );
  const [envelopeRef, setEnvelopeRef] = useState(
    editingQuotation?.envelopeRef ?? "",
  );
  const [documentName, setDocumentName] = useState(
    editingQuotation?.documentName ?? "",
  );
  const [documentType, setDocumentType] = useState(
    editingQuotation?.documentType ?? "",
  );
  const [documentUrl, setDocumentUrl] = useState(
    editingQuotation?.documentUrl ?? "",
  );
  const [specifications, setSpecifications] = useState(
    editingQuotation?.specifications ?? "",
  );
  const [unitPrice, setUnitPrice] = useState(
    editingQuotation?.unitPrice ? String(editingQuotation.unitPrice) : "",
  );
  const [quantity, setQuantity] = useState(
    editingQuotation?.quantity
      ? String(editingQuotation.quantity)
      : String(defaultQty),
  );
  const [totalAmount, setTotalAmount] = useState(
    editingQuotation?.amount ? String(editingQuotation.amount) : "",
  );
  const [warrantyMonths, setWarrantyMonths] = useState(
    editingQuotation?.warrantyMonths
      ? String(editingQuotation.warrantyMonths)
      : "36",
  );
  const [validityDays, setValidityDays] = useState(
    editingQuotation?.validityDays
      ? String(editingQuotation.validityDays)
      : "30",
  );
  const [leadTimeDays, setLeadTimeDays] = useState(
    editingQuotation?.leadTimeDays
      ? String(editingQuotation.leadTimeDays)
      : "14",
  );
  const [notes, setNotes] = useState(editingQuotation?.notes ?? "");
  const [error, setError] = useState("");
  const [submittingMode, setSubmittingMode] = useState<"draft" | "send" | null>(
    null,
  );
  const [addSupplierOpen, setAddSupplierOpen] = useState(false);

  const createSupplierMutation = useMutation({
    mutationFn: (payload: CreateSupplierPayload) => createSupplier(payload),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      setSupplierId(created.id);
      setSupplierName(created.companyName);
      showToast(`Added supplier ${created.companyName}`, "success");
    },
  });

  const computedTotal = useMemo(() => {
    const u = Number(unitPrice);
    const q = Number(quantity);
    if (!Number.isFinite(u) || !Number.isFinite(q) || u <= 0 || q <= 0) {
      return null;
    }
    return u * q;
  }, [quantity, unitPrice]);

  const totalMismatch = useMemo(() => {
    const entered = Number(totalAmount);
    if (computedTotal === null || !totalAmount.trim() || !Number.isFinite(entered)) {
      return false;
    }
    return Math.abs(entered - computedTotal) > 0.01;
  }, [computedTotal, totalAmount]);

  const handleSelectSupplier = (nextId: string) => {
    setSupplierId(nextId);
    const match = suppliers.find((s) => s.id === nextId);
    setSupplierName(match?.companyName ?? "");
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setError("Uploaded scan must be 8 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDocumentUrl(reader.result);
        setDocumentName(file.name);
        setDocumentType(file.type || "application/pdf");
        setError("");
        showToast(`Attached scanned document: ${file.name}`, "info");
      }
    };
    reader.readAsDataURL(file);
  };

  const fillIllustrativeExample = () => {
    const abc = suppliers.find((s) =>
      s.companyName.toLowerCase().includes("abc technologies"),
    );
    if (abc) {
      setSupplierId(abc.id);
      setSupplierName(abc.companyName);
    } else {
      setSupplierName("ABC Technologies (Pvt) Ltd");
    }
    setEnvelopeRef("ENV-2026-1188");
    setSpecifications("Intel Core i7, 16 GB RAM, 1 TB SSD");
    setUnitPrice("350000");
    setQuantity("5");
    setTotalAmount("1750000");
    setWarrantyMonths("36");
    setValidityDays("30");
    setLeadTimeDays("14");
    setDocumentName("ABC_Technologies_Postal_Quotation.pdf");
    setDocumentType("application/pdf");
    setNotes("Manual draft entered from sealed postal quotation envelope.");
    setError("");
    showToast("Loaded sample ABC Technologies quotation values", "info");
  };

  const submitDraft = async (submitForVerification: boolean) => {
    if (!supplierName.trim()) {
      setError("Select a supplier or click 'Add new supplier' to register one.");
      return;
    }
    if (!receivedDate) {
      setError("Enter the physical received date of the postal quotation.");
      return;
    }
    if (!specifications.trim()) {
      setError("Enter the technical specifications stated on the quotation.");
      return;
    }
    const u = Number(unitPrice);
    const q = Number(quantity);
    const total = Number(totalAmount || (computedTotal ?? 0));
    if (u <= 0 || q <= 0 || total <= 0) {
      setError("Unit price, quantity, and total price must be positive values.");
      return;
    }

    const ok = await confirm({
      title: submitForVerification
        ? "Save & submit draft for verification?"
        : "Save draft quotation?",
      message: submitForVerification
        ? `Save quotation from ${supplierName.trim()} (${formatCurrency(total)}) and submit it so the Senior Assistant Bursar can verify it against the original document?`
        : `Save quotation from ${supplierName.trim()} (${formatCurrency(total)}) as an unverified draft?`,
      confirmLabel: submitForVerification ? "Save & submit" : "Save draft",
    });
    if (!ok) return;

    setError("");
    setSubmittingMode(submitForVerification ? "send" : "draft");
    try {
      await onSubmit({
        supplierId: supplierId || undefined,
        supplierName: supplierName.trim(),
        specifications: specifications.trim(),
        unitPrice: u,
        quantity: q,
        amount: total,
        leadTimeDays: Number(leadTimeDays) || 14,
        warrantyMonths: Number(warrantyMonths) || 12,
        validityDays: Number(validityDays) || 30,
        receivedDate,
        envelopeRef: envelopeRef.trim() || undefined,
        documentName: documentName || undefined,
        documentType: documentType || undefined,
        documentUrl: documentUrl || undefined,
        notes: notes.trim() || undefined,
        submitForVerification,
      });
      onClose();
    } catch {
      setError("Unable to save draft quotation. Please try again.");
    } finally {
      setSubmittingMode(null);
    }
  };

  return (
    <>
      <DialogContent dividers sx={{ p: { xs: 2.5, sm: 3.5 } }}>
        <Stack spacing={3}>
          <Alert
            severity="info"
            action={
              !editingQuotation ? (
                <Button
                  color="inherit"
                  size="small"
                  onClick={fillIllustrativeExample}
                >
                  Load sample
                </Button>
              ) : undefined
            }
          >
            <strong>Manual Draft Entry (No AI/OCR):</strong> Key figures directly
            from the physical postal quotation. Every entry is saved as a{" "}
            <strong>draft</strong> and is never approved automatically — it must
            undergo side-by-side human verification.
          </Alert>

          {error && <Alert severity="error">{error}</Alert>}

          {/* Reference strip */}
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ sm: "center" }}
              gap={1}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Procurement Request
                </Typography>
                <Typography variant="subtitle1" fontWeight={700}>
                  {request.reference} · {request.title}
                </Typography>
                {defaultSpecs && (
                  <Typography variant="caption" color="text.secondary">
                    Requested specs: {defaultSpecs}
                  </Typography>
                )}
              </Box>
              <Chip
                size="small"
                variant="outlined"
                color="primary"
                label={`Applicant: ${request.requesterName}`}
              />
            </Stack>
          </Paper>

          {/* Stage 1: Document Digitisation */}
          <Box>
            <Typography variant="subtitle1" fontWeight={700} mb={0.5}>
              1. Document Upload &amp; Postal Receipt Details
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mb={2}>
              The original scanned document is retained as an official procurement record.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, md: 7 }}>
                <Stack direction="row" gap={1.25} alignItems="flex-start">
                  <TextField
                    select
                    label="Select supplier"
                    required
                    fullWidth
                    value={supplierId}
                    onChange={(e) => handleSelectSupplier(e.target.value)}
                    helperText="Suppliers are master vendor records (no supplier login role)"
                  >
                    {suppliers.map((s) => (
                      <MenuItem key={s.id} value={s.id}>
                        {s.companyName} ({s.businessRegNo})
                      </MenuItem>
                    ))}
                  </TextField>
                  <Button
                    variant="outlined"
                    startIcon={<AddBusinessOutlinedIcon />}
                    onClick={() => setAddSupplierOpen(true)}
                    sx={{ height: 56, whiteSpace: "nowrap", flexShrink: 0 }}
                  >
                    New supplier
                  </Button>
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                <TextField
                  label="Physical received date"
                  type="date"
                  required
                  fullWidth
                  value={receivedDate}
                  onChange={(e) => setReceivedDate(e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6, md: 2.5 }}>
                <TextField
                  label="Envelope / postal ref."
                  fullWidth
                  value={envelopeRef}
                  onChange={(e) => setEnvelopeRef(e.target.value)}
                  placeholder="ENV-2026-1142"
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,image/png,image/jpeg,image/webp"
                  hidden
                  onChange={handleFileChange}
                />
                <Paper
                  variant="outlined"
                  onClick={() => fileInputRef.current?.click()}
                  sx={{
                    p: 2.5,
                    borderStyle: "dashed",
                    borderWidth: 1.5,
                    borderColor: documentName ? "success.main" : "primary.main",
                    bgcolor: (theme) =>
                      documentName
                        ? alpha(theme.palette.success.main, 0.05)
                        : alpha(theme.palette.primary.main, 0.03),
                    cursor: "pointer",
                    textAlign: "center",
                    "&:hover": {
                      bgcolor: (theme) => alpha(theme.palette.primary.main, 0.07),
                    },
                  }}
                >
                  {documentName ? (
                    <Stack
                      direction="row"
                      justifyContent="center"
                      alignItems="center"
                      gap={1.5}
                      flexWrap="wrap"
                    >
                      <InsertDriveFileOutlinedIcon color="success" />
                      <Box textAlign="left">
                        <Typography variant="body2" fontWeight={700}>
                          {documentName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {documentUrl
                            ? "Ready for side-by-side preview · Click to replace"
                            : "Sample record attached · Upload PDF/image to replace"}
                        </Typography>
                      </Box>
                      <IconButton
                        size="small"
                        color="error"
                        aria-label="Remove attached document"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDocumentName("");
                          setDocumentType("");
                          setDocumentUrl("");
                        }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  ) : (
                    <Stack alignItems="center" spacing={0.75}>
                      <UploadFileOutlinedIcon color="primary" fontSize="large" />
                      <Typography variant="body2" fontWeight={600}>
                        Click to upload scanned quotation (PDF, JPG, PNG, WebP)
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Max 8 MB · Stored as an official procurement record for
                        human verification
                      </Typography>
                    </Stack>
                  )}
                </Paper>
              </Grid>
            </Grid>
          </Box>

          <Divider />

          {/* Stage 2: Manual Keyed Data */}
          <Box>
            <Typography variant="subtitle1" fontWeight={700} mb={0.5}>
              2. Structured Quotation Data (Manual Draft)
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mb={2}>
              Enter every value shown on the scanned document so the Senior Assistant
              Bursar can verify each field side-by-side.
            </Typography>

            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Offered technical specifications"
                  required
                  multiline
                  rows={2}
                  fullWidth
                  value={specifications}
                  onChange={(e) => setSpecifications(e.target.value)}
                  placeholder="e.g., Intel Core i7, 16 GB RAM, 1 TB SSD"
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Unit price (LKR)"
                  type="number"
                  required
                  fullWidth
                  value={unitPrice}
                  onChange={(e) => {
                    const next = e.target.value;
                    setUnitPrice(next);
                    const u = Number(next);
                    const q = Number(quantity);
                    if (u > 0 && q > 0 && !totalMismatch) {
                      setTotalAmount(String(u * q));
                    }
                  }}
                  slotProps={{ htmlInput: { min: 0 } }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  label="Quantity"
                  type="number"
                  required
                  fullWidth
                  value={quantity}
                  onChange={(e) => {
                    const next = e.target.value;
                    setQuantity(next);
                    const u = Number(unitPrice);
                    const q = Number(next);
                    if (u > 0 && q > 0 && !totalMismatch) {
                      setTotalAmount(String(u * q));
                    }
                  }}
                  slotProps={{ htmlInput: { min: 1 } }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 5 }}>
                <Stack direction="row" gap={1} alignItems="flex-start">
                  <TextField
                    label="Total price (LKR)"
                    type="number"
                    required
                    fullWidth
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    error={totalMismatch}
                    helperText={
                      totalMismatch && computedTotal !== null
                        ? `Differs from unit × qty (${formatCurrency(computedTotal)})`
                        : computedTotal !== null
                          ? `Unit × qty = ${formatCurrency(computedTotal)}`
                          : "Key total exactly as printed"
                    }
                    slotProps={{ htmlInput: { min: 0 } }}
                  />
                  {computedTotal !== null && totalMismatch && (
                    <Button
                      variant="outlined"
                      color="warning"
                      size="small"
                      startIcon={<CalculateOutlinedIcon />}
                      onClick={() => setTotalAmount(String(computedTotal))}
                      sx={{ height: 56, flexShrink: 0 }}
                    >
                      Fix
                    </Button>
                  )}
                </Stack>
              </Grid>

              {totalMismatch && computedTotal !== null && (
                <Grid size={{ xs: 12 }}>
                  <Alert severity="warning" icon={<WarningAmberOutlinedIcon />}>
                    Calculation check: {quantity} × {formatCurrency(Number(unitPrice))}{" "}
                    equals <strong>{formatCurrency(computedTotal)}</strong>, but the
                    entered total is{" "}
                    <strong>{formatCurrency(Number(totalAmount))}</strong>. You may
                    still save the draft if the physical paper itself has a discrepancy.
                  </Alert>
                </Grid>
              )}

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Warranty (months)"
                  type="number"
                  required
                  fullWidth
                  value={warrantyMonths}
                  onChange={(e) => setWarrantyMonths(e.target.value)}
                  slotProps={{ htmlInput: { min: 0 } }}
                />
                <Stack direction="row" gap={0.75} mt={1} flexWrap="wrap">
                  {[
                    [12, "1 yr"],
                    [24, "2 yrs"],
                    [36, "3 yrs"],
                    [60, "5 yrs"],
                  ].map(([months, label]) => (
                    <Chip
                      key={months}
                      size="small"
                      clickable
                      label={label}
                      variant={
                        Number(warrantyMonths) === months ? "filled" : "outlined"
                      }
                      color={
                        Number(warrantyMonths) === months ? "primary" : "default"
                      }
                      onClick={() => setWarrantyMonths(String(months))}
                    />
                  ))}
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Quotation validity (days)"
                  type="number"
                  required
                  fullWidth
                  value={validityDays}
                  onChange={(e) => setValidityDays(e.target.value)}
                  slotProps={{ htmlInput: { min: 1 } }}
                />
                <Stack direction="row" gap={0.75} mt={1} flexWrap="wrap">
                  {[14, 30, 60, 90].map((days) => (
                    <Chip
                      key={days}
                      size="small"
                      clickable
                      label={`${days}d`}
                      variant={Number(validityDays) === days ? "filled" : "outlined"}
                      color={Number(validityDays) === days ? "primary" : "default"}
                      onClick={() => setValidityDays(String(days))}
                    />
                  ))}
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Delivery lead time (days)"
                  type="number"
                  fullWidth
                  value={leadTimeDays}
                  onChange={(e) => setLeadTimeDays(e.target.value)}
                  slotProps={{ htmlInput: { min: 1 } }}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Entry remarks / envelope notes"
                  multiline
                  rows={2}
                  fullWidth
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes on physical document condition, stamp, or missing annexures..."
                />
              </Grid>
            </Grid>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3.5, py: 2.25, gap: 1, flexWrap: "wrap" }}>
        <Button onClick={onClose} disabled={Boolean(submittingMode)} sx={{ mr: "auto" }}>
          Cancel
        </Button>
        <Button
          variant="outlined"
          startIcon={<SaveOutlinedIcon />}
          disabled={Boolean(submittingMode)}
          onClick={() => void submitDraft(false)}
        >
          {submittingMode === "draft" ? "Saving..." : "Save as Draft"}
        </Button>
        <Button
          variant="contained"
          startIcon={<SendOutlinedIcon />}
          disabled={Boolean(submittingMode)}
          onClick={() => void submitDraft(true)}
        >
          {submittingMode === "send"
            ? "Submitting..."
            : "Save & Submit for Verification"}
        </Button>
      </DialogActions>

      <SupplierFormDialog
        open={addSupplierOpen}
        onClose={() => setAddSupplierOpen(false)}
        onSave={async (payload) => createSupplierMutation.mutateAsync(payload)}
      />
    </>
  );
}

export function QuotationDraftDialog({
  open,
  onClose,
  request,
  editingQuotation,
  onSubmit,
}: QuotationDraftDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {editingQuotation
          ? `Edit Draft Quotation — ${editingQuotation.supplierName}`
          : "Enter Draft Supplier Quotation"}
      </DialogTitle>
      {open && (
        <DraftDialogBody
          key={editingQuotation?.id ?? `new-${request.id}`}
          onClose={onClose}
          request={request}
          editingQuotation={editingQuotation}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  );
}
