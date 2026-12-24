import { useMemo, useState } from "react";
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
  LinearProgress,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import ReplayOutlinedIcon from "@mui/icons-material/ReplayOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import { formatCurrency } from "../../../shared/utils/formatters";
import { useConfirm } from "../../../shared/context/useConfirm";
import { QuotationDocumentPreview } from "./QuotationDocumentPreview";
import type {
  FieldVerificationMap,
  ProcurementRequest,
  SupplierQuotation,
  VerificationFieldKey,
  VerificationOutcome,
  VerifyQuotationPayload,
} from "../types/workflow";

interface QuotationVerificationDialogProps {
  open: boolean;
  onClose: () => void;
  request: ProcurementRequest;
  quotation: SupplierQuotation;
  readOnly?: boolean;
  onSubmit: (payload: VerifyQuotationPayload) => Promise<void>;
}

const CHECKLIST_FIELDS: Array<{
  key: VerificationFieldKey;
  label: string;
  description: string;
}> = [
  {
    key: "supplierIdentity",
    label: "Supplier identity",
    description: "Confirm company name matches the letterhead & envelope.",
  },
  {
    key: "specifications",
    label: "Technical specifications",
    description: "Verify offered specs match the scanned sheet.",
  },
  {
    key: "unitPrice",
    label: "Unit price (LKR)",
    description: "Verify per-unit price matches the printed amount.",
  },
  {
    key: "quantity",
    label: "Quantity",
    description: "Check quoted item count against the physical quotation.",
  },
  {
    key: "totalPrice",
    label: "Total price (LKR)",
    description: "Verify final total & arithmetic consistency.",
  },
  {
    key: "warranty",
    label: "Warranty (months)",
    description: "Confirm warranty duration and terms on document.",
  },
  {
    key: "validity",
    label: "Quotation validity (days)",
    description: "Verify offer validity period stated by supplier.",
  },
];

function buildInitialChecklist(
  existing?: FieldVerificationMap,
): FieldVerificationMap {
  return {
    supplierIdentity: existing?.supplierIdentity ?? { outcome: "PENDING" },
    specifications: existing?.specifications ?? { outcome: "PENDING" },
    unitPrice: existing?.unitPrice ?? { outcome: "PENDING" },
    quantity: existing?.quantity ?? { outcome: "PENDING" },
    totalPrice: existing?.totalPrice ?? { outcome: "PENDING" },
    warranty: existing?.warranty ?? { outcome: "PENDING" },
    validity: existing?.validity ?? { outcome: "PENDING" },
  };
}

function outcomeChip(outcome: VerificationOutcome) {
  switch (outcome) {
    case "VERIFIED":
      return (
        <Chip
          size="small"
          color="success"
          icon={<CheckCircleOutlineIcon sx={{ fontSize: "15px !important" }} />}
          label="Verified"
        />
      );
    case "INCORRECT":
      return (
        <Chip
          size="small"
          color="error"
          icon={<ErrorOutlineIcon sx={{ fontSize: "15px !important" }} />}
          label="Incorrect data"
        />
      );
    case "NEEDS_REVIEW":
      return (
        <Chip
          size="small"
          color="warning"
          icon={<HelpOutlineIcon sx={{ fontSize: "15px !important" }} />}
          label="Needs manual review"
        />
      );
    default:
      return (
        <Chip
          size="small"
          color="warning"
          variant="outlined"
          label="Needs confirmation"
        />
      );
  }
}

function VerificationBody({
  onClose,
  request,
  quotation,
  readOnly = false,
  onSubmit,
}: Omit<QuotationVerificationDialogProps, "open">) {
  const { confirm } = useConfirm();
  const [supplierName, setSupplierName] = useState(quotation.supplierName);
  const [specifications, setSpecifications] = useState(
    quotation.specifications ?? "",
  );
  const [unitPrice, setUnitPrice] = useState(
    String(quotation.unitPrice ?? quotation.amount),
  );
  const [quantity, setQuantity] = useState(String(quotation.quantity ?? 1));
  const [totalPrice, setTotalPrice] = useState(String(quotation.amount));
  const [warrantyMonths, setWarrantyMonths] = useState(
    String(quotation.warrantyMonths),
  );
  const [validityDays, setValidityDays] = useState(
    String(quotation.validityDays ?? 30),
  );
  const [checklist, setChecklist] = useState<FieldVerificationMap>(() =>
    buildInitialChecklist(quotation.fieldVerifications),
  );
  const [overallNote, setOverallNote] = useState(
    quotation.verificationNote ?? "",
  );
  const [submitting, setSubmitting] = useState(false);

  const computedTotal = Number(unitPrice) * Number(quantity);
  const hasCalculationMismatch =
    Number.isFinite(computedTotal) &&
    Number(unitPrice) > 0 &&
    Number(quantity) > 0 &&
    Math.abs(computedTotal - Number(totalPrice)) > 0.01;

  const stats = useMemo(() => {
    const entries = CHECKLIST_FIELDS.map((f) => checklist[f.key]);
    const verified = entries.filter((e) => e.outcome === "VERIFIED").length;
    const incorrect = entries.filter((e) => e.outcome === "INCORRECT").length;
    const review = entries.filter((e) => e.outcome === "NEEDS_REVIEW").length;
    const pending = entries.filter((e) => e.outcome === "PENDING").length;
    return {
      verified,
      incorrect,
      review,
      pending,
      reviewed: CHECKLIST_FIELDS.length - pending,
    };
  }, [checklist]);

  const setOutcome = (key: VerificationFieldKey, outcome: VerificationOutcome) => {
    setChecklist((prev) => ({
      ...prev,
      [key]: { ...prev[key], outcome },
    }));
  };

  const setFieldNote = (key: VerificationFieldKey, note: string) => {
    setChecklist((prev) => ({
      ...prev,
      [key]: { ...prev[key], note },
    }));
  };

  const markAllVerified = () => {
    setChecklist({
      supplierIdentity: { outcome: "VERIFIED" },
      specifications: { outcome: "VERIFIED" },
      unitPrice: { outcome: "VERIFIED" },
      quantity: { outcome: "VERIFIED" },
      totalPrice: { outcome: "VERIFIED" },
      warranty: { outcome: "VERIFIED" },
      validity: { outcome: "VERIFIED" },
    });
  };

  const handleSave = async (status: "VERIFIED" | "DISCREPANCY_FLAGGED") => {
    const ok = await confirm({
      title:
        status === "VERIFIED"
          ? "Complete quotation verification?"
          : "Flag discrepancy & return to the Management Assistant?",
      message:
        status === "VERIFIED"
          ? `Mark quotation from ${supplierName.trim()} (${formatCurrency(Number(totalPrice))}) as verified?`
          : `Flag discrepancies on ${supplierName.trim()} and return it to the Management Assistant for correction?`,
      confirmLabel:
        status === "VERIFIED" ? "Complete verification" : "Flag & return",
      confirmColor: status === "VERIFIED" ? "success" : "error",
    });
    if (!ok) return;

    setSubmitting(true);
    try {
      await onSubmit({
        verificationStatus: status,
        supplierName: supplierName.trim(),
        specifications: specifications.trim(),
        unitPrice: Number(unitPrice),
        quantity: Number(quantity),
        amount: Number(totalPrice),
        warrantyMonths: Number(warrantyMonths),
        validityDays: Number(validityDays),
        fieldVerifications: checklist,
        note: overallNote.trim() || undefined,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const renderInput = (key: VerificationFieldKey) => {
    switch (key) {
      case "supplierIdentity":
        return (
          <TextField
            size="small"
            fullWidth
            value={supplierName}
            disabled={readOnly}
            onChange={(e) => setSupplierName(e.target.value)}
          />
        );
      case "specifications":
        return (
          <TextField
            size="small"
            fullWidth
            multiline
            minRows={2}
            value={specifications}
            disabled={readOnly}
            onChange={(e) => setSpecifications(e.target.value)}
          />
        );
      case "unitPrice":
        return (
          <TextField
            size="small"
            type="number"
            fullWidth
            value={unitPrice}
            disabled={readOnly}
            onChange={(e) => setUnitPrice(e.target.value)}
            helperText={formatCurrency(Number(unitPrice) || 0)}
          />
        );
      case "quantity":
        return (
          <TextField
            size="small"
            type="number"
            fullWidth
            value={quantity}
            disabled={readOnly}
            onChange={(e) => setQuantity(e.target.value)}
          />
        );
      case "totalPrice":
        return (
          <TextField
            size="small"
            type="number"
            fullWidth
            value={totalPrice}
            error={hasCalculationMismatch}
            disabled={readOnly}
            onChange={(e) => setTotalPrice(e.target.value)}
            helperText={
              hasCalculationMismatch
                ? `Mismatch! ${quantity} × ${formatCurrency(Number(unitPrice))} = ${formatCurrency(computedTotal)}`
                : formatCurrency(Number(totalPrice) || 0)
            }
          />
        );
      case "warranty":
        return (
          <TextField
            size="small"
            type="number"
            fullWidth
            value={warrantyMonths}
            disabled={readOnly}
            onChange={(e) => setWarrantyMonths(e.target.value)}
            helperText={
              Number(warrantyMonths) % 12 === 0
                ? `${Number(warrantyMonths) / 12} year(s)`
                : `${warrantyMonths} months`
            }
          />
        );
      case "validity":
        return (
          <TextField
            size="small"
            type="number"
            fullWidth
            value={validityDays}
            disabled={readOnly}
            onChange={(e) => setValidityDays(e.target.value)}
            helperText={`${validityDays} day(s) validity`}
          />
        );
    }
  };

  return (
    <>
      <DialogTitle sx={{ px: 3, py: 2, borderBottom: 1, borderColor: "divider" }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          gap={2}
        >
          <Box minWidth={0}>
            <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={0.5}>
              <Chip label={request.reference} size="small" color="primary" />
              <Chip
                size="small"
                variant="outlined"
                label={`Envelope: ${quotation.envelopeRef || "Not recorded"}`}
              />
              {quotation.enteredBy && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={`Entered by: ${quotation.enteredBy}`}
                />
              )}
            </Stack>
            <Typography variant="h6" fontWeight={700}>
              Side-by-Side Quotation Verification — {quotation.supplierName}
            </Typography>
          </Box>
          <IconButton onClick={onClose} aria-label="Close verification workspace">
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 2, md: 3 }, overflow: "auto" }}>
        <Grid container spacing={3} sx={{ height: "100%" }}>
          {/* LEFT PANE: Original scanned document */}
          <Grid size={{ xs: 12, lg: 6 }} sx={{ display: "flex", flexDirection: "column" }}>
            <Typography variant="subtitle2" color="text.secondary" mb={1}>
              LEFT · Original Scanned Quotation Record
            </Typography>
            <Box sx={{ flexGrow: 1 }}>
              <QuotationDocumentPreview quotation={quotation} request={request} />
            </Box>
          </Grid>

          {/* RIGHT PANE: Editable manual draft data & 7-item checklist */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Stack spacing={2}>
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
                gap={1}
              >
                <Typography variant="subtitle2" color="text.secondary">
                  RIGHT · Editable Draft Data &amp; Human Verification Checklist
                </Typography>
                {!readOnly && (
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<DoneAllIcon />}
                    onClick={markAllVerified}
                  >
                    Mark all verified
                  </Button>
                )}
              </Stack>

              {/* Live progress */}
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                  mb={1}
                >
                  <Typography variant="body2" fontWeight={700}>
                    Checklist progress: {stats.reviewed} / {CHECKLIST_FIELDS.length}{" "}
                    reviewed
                  </Typography>
                  <Stack direction="row" gap={0.75} flexWrap="wrap">
                    <Chip size="small" color="success" label={`${stats.verified} Verified`} />
                    {stats.incorrect > 0 && (
                      <Chip size="small" color="error" label={`${stats.incorrect} Incorrect`} />
                    )}
                    {stats.review > 0 && (
                      <Chip size="small" color="warning" label={`${stats.review} Review`} />
                    )}
                    {stats.pending > 0 && (
                      <Chip
                        size="small"
                        variant="outlined"
                        label={`${stats.pending} Pending`}
                      />
                    )}
                  </Stack>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={(stats.reviewed / CHECKLIST_FIELDS.length) * 100}
                  color={stats.incorrect > 0 ? "error" : stats.pending === 0 ? "success" : "primary"}
                  sx={{ height: 7, borderRadius: 4 }}
                />
              </Paper>

              {hasCalculationMismatch && (
                <Alert severity="warning" icon={<WarningAmberOutlinedIcon />}>
                  Arithmetic mismatch detected: {quantity} ×{" "}
                  {formatCurrency(Number(unitPrice))} ={" "}
                  <strong>{formatCurrency(computedTotal)}</strong>, but total price is{" "}
                  <strong>{formatCurrency(Number(totalPrice))}</strong>. Please confirm
                  against the scanned document.
                </Alert>
              )}

              {/* Checklist cards */}
              <Stack spacing={1.5}>
                {CHECKLIST_FIELDS.map((field) => {
                  const entry = checklist[field.key];
                  const borderColor =
                    entry.outcome === "VERIFIED"
                      ? "success.main"
                      : entry.outcome === "INCORRECT"
                        ? "error.main"
                        : entry.outcome === "NEEDS_REVIEW"
                          ? "warning.main"
                          : "divider";
                  return (
                    <Paper
                      key={field.key}
                      variant="outlined"
                      sx={{
                        p: 2,
                        borderLeft: 4,
                        borderLeftColor: borderColor,
                        bgcolor: (theme) =>
                          entry.outcome === "VERIFIED"
                            ? alpha(theme.palette.success.main, 0.03)
                            : entry.outcome === "INCORRECT"
                              ? alpha(theme.palette.error.main, 0.03)
                              : undefined,
                      }}
                    >
                      <Stack spacing={1.5}>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          flexWrap="wrap"
                          gap={1}
                        >
                          <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {field.label}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {field.description}
                            </Typography>
                          </Box>
                          {outcomeChip(entry.outcome)}
                        </Stack>

                        {renderInput(field.key)}

                        {!readOnly && (
                          <ToggleButtonGroup
                            exclusive
                            size="small"
                            fullWidth
                            value={entry.outcome === "PENDING" ? null : entry.outcome}
                            onChange={(_, next: VerificationOutcome | null) => {
                              setOutcome(field.key, next ?? "PENDING");
                            }}
                          >
                            <ToggleButton value="VERIFIED" color="success">
                              Verified
                            </ToggleButton>
                            <ToggleButton value="INCORRECT" color="error">
                              Incorrect data
                            </ToggleButton>
                            <ToggleButton value="NEEDS_REVIEW" color="warning">
                              Needs manual review
                            </ToggleButton>
                          </ToggleButtonGroup>
                        )}

                        {(entry.outcome === "INCORRECT" ||
                          entry.outcome === "NEEDS_REVIEW" ||
                          Boolean(entry.note)) && (
                          <TextField
                            size="small"
                            fullWidth
                            disabled={readOnly}
                            placeholder="Explain correction needed or manual review note..."
                            value={entry.note ?? ""}
                            onChange={(e) => setFieldNote(field.key, e.target.value)}
                          />
                        )}
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>

              <Divider />

              <TextField
                label="Overall verification note"
                multiline
                rows={2}
                fullWidth
                disabled={readOnly}
                placeholder="Summarize the verification outcome or notes for the Management Assistant / Technical Evaluator..."
                value={overallNote}
                onChange={(e) => setOverallNote(e.target.value)}
              />
            </Stack>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: 1,
          borderColor: "divider",
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        <Button onClick={onClose} sx={{ mr: "auto" }}>
          Close
        </Button>
        {!readOnly && (
          <>
            <Button
              variant="outlined"
              color="error"
              startIcon={<ReplayOutlinedIcon />}
              disabled={submitting}
              onClick={() => void handleSave("DISCREPANCY_FLAGGED")}
            >
              Flag &amp; Return to Management Assistant
            </Button>
            <Button
              variant="contained"
              color="success"
              startIcon={<VerifiedOutlinedIcon />}
              disabled={submitting || stats.incorrect > 0}
              onClick={() => void handleSave("VERIFIED")}
            >
              {submitting ? "Recording..." : "Complete Verification"}
            </Button>
          </>
        )}
      </DialogActions>
    </>
  );
}

export function QuotationVerificationDialog({
  open,
  onClose,
  request,
  quotation,
  readOnly = false,
  onSubmit,
}: QuotationVerificationDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xl"
      slotProps={{
        paper: {
          sx: {
            height: { xs: "96vh", md: "92vh" },
            maxHeight: "96vh",
          },
        },
      }}
    >
      {open && (
        <VerificationBody
          key={`${quotation.id}-${quotation.verificationStatus}`}
          onClose={onClose}
          request={request}
          quotation={quotation}
          readOnly={readOnly}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  );
}
