import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  FormControlLabel,
  Grid,
  IconButton,
  Paper,
  Slider,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import SendIcon from "@mui/icons-material/Send";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import FactCheckOutlinedIcon from "@mui/icons-material/FactCheckOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/useAuth";
import { useToast } from "../../../shared/context/useToast";
import { useConfirm } from "../../../shared/context/useConfirm";
import { formatCurrency, formatDateOnly, formatDateTime } from "../../../shared/utils/formatters";
import {
  addSupplierQuotation,
  addWorkflowComment,
  advanceToEvaluation,
  issuePurchaseOrder,
  submitAcceptanceReport,
  submitDeliveryInspection,
  submitQuotationForVerification,
  submitReviewDecision,
  submitTechnicalEvaluation,
  updateQuotationDraft,
  verifyBudgetAvailability,
  verifyQuotationDraft,
  workflowErrorMessage,
} from "../api/workflowApi";
import { canActOnWorkflow } from "../../../shared/utils/workflowAccess";
import { QuotationDraftDialog } from "./QuotationDraftDialog";
import { QuotationVerificationDialog } from "./QuotationVerificationDialog";
import type {
  DraftQuotationPayload,
  ProcurementRequest,
  ReviewDecision,
  SupplierQuotation,
  VerifyQuotationPayload,
} from "../types/workflow";
import { getBudgetCheckStatus } from "../utils/budgetCheckStatus";

interface RequestDetailDrawerProps {
  request: ProcurementRequest | null;
  onClose: () => void;
  /** Opens a new application pre-filled from a recalled request. */
  onStartNewApplication: (request: ProcurementRequest) => void;
}

const PHASE_NAMES: Record<number, string> = {
  1: "1 · Request",
  2: "2 · Review and approval",
  3: "3 · Supplier quotations",
  4: "4 · Verify and review",
  5: "5 · Evaluate and decide",
  6: "6 · Completion",
};

export function RequestDetailDrawer({
  request,
  onClose,
  onStartNewApplication,
}: RequestDetailDrawerProps) {
  const { hasPermission } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const queryClient = useQueryClient();
  const budgetCheckStatus = request
    ? getBudgetCheckStatus(request)
    : "PENDING";

  const [tab, setTab] = useState(0);
  const [budgetCodeInput, setBudgetCodeInput] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [commentText, setCommentText] = useState("");

  // Draft quotation & verification dialog state
  const [draftDialogOpen, setDraftDialogOpen] = useState(false);
  const [editingQuotation, setEditingQuotation] = useState<SupplierQuotation | null>(null);
  const [verifyingQuotation, setVerifyingQuotation] = useState<SupplierQuotation | null>(null);

  // The Management Assistant uploads scans and enters the data; the Senior
  // Assistant Bursar verifies it (separation-of-duties rule 1).
  const canAddDraft =
    hasPermission("QUOTATION_UPLOAD") && hasPermission("QUOTATION_ENTER");
  const canEnterDraft = hasPermission("QUOTATION_ENTER");
  const canVerifyQuote = hasPermission("QUOTATION_VERIFY");
  const canRecommend = hasPermission("EVALUATION_SUBMIT");

  // Technical evaluation scores state
  const [selectedQuoteId, setSelectedQuoteId] = useState("");
  const [specsScore, setSpecsScore] = useState(85);
  const [warrantyScore, setWarrantyScore] = useState(80);
  const [deliveryScore, setDeliveryScore] = useState(85);
  const [complianceScore, setComplianceScore] = useState(90);
  const [recommendQuote, setRecommendQuote] = useState(true);

  // PO & Inspection state
  const [poExpectedDelivery, setPoExpectedDelivery] = useState("2026-12-30");
  const [qtyMatch, setQtyMatch] = useState(true);
  const [conditionOk, setConditionOk] = useState(true);
  const [serialsVerified, setSerialsVerified] = useState(true);
  const [inspectionNotes, setInspectionNotes] = useState("");
  const [acceptanceDate, setAcceptanceDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [acceptanceNotes, setAcceptanceNotes] = useState("");

  useEffect(() => {
    if (!request) return;
    setBudgetCodeInput(request.budgetCode ?? "");
    setReviewComment("");
    setCommentText("");
    setDraftDialogOpen(false);
    setEditingQuotation(null);
    setVerifyingQuotation(null);
    setAcceptanceDate(new Date().toISOString().slice(0, 10));
    setAcceptanceNotes("");
    setSelectedQuoteId(request.quotations[0]?.id ?? "");
    if (request.phase === 3 || request.phase === 4) setTab(1);
    else if (request.phase === 5) setTab(2);
    else if (request.phase === 6) setTab(3);
    else setTab(0);
  }, [request]);

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["workflow", "requests"] }),
      queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] }),
    ]);
  };

  const budgetMutation = useMutation({
    mutationFn: (payload: { budgetCode: string; available: boolean }) =>
      verifyBudgetAvailability(request!.id, payload),
    onSuccess: async (_, vars) => {
      await invalidateAll();
      showToast(
        vars.available
          ? "Budget availability confirmed"
          : "Budget unavailability recorded",
        "success",
      );
    },
    onError: (error) => {
      showToast(workflowErrorMessage(error, "Unable to update budget availability."), "error");
    },
  });

  const reviewMutation = useMutation({
    mutationFn: (payload: { decision: ReviewDecision; comment: string }) =>
      submitReviewDecision(request!.id, payload),
    onSuccess: async (_, vars) => {
      await invalidateAll();
      setReviewComment("");
      showToast(
        vars.decision === "APPROVE"
          ? "Request approved and moved to supplier quotations"
          : vars.decision === "RECALL"
            ? "Request recalled. The applicant must submit a new application."
            : "Request rejected",
        vars.decision === "APPROVE" ? "success" : "info",
      );
    },
    onError: (error) => {
      showToast(workflowErrorMessage(error, "Unable to record the review decision."), "error");
    },
  });

  const saveDraftQuoteMutation = useMutation({
    mutationFn: (payload: DraftQuotationPayload) =>
      editingQuotation
        ? updateQuotationDraft(request!.id, editingQuotation.id, payload)
        : addSupplierQuotation(request!.id, payload),
    onSuccess: async (_, vars) => {
      await invalidateAll();
      setEditingQuotation(null);
      showToast(
        vars.submitForVerification
          ? "Draft quotation submitted for verification"
          : "Draft quotation saved",
        "success",
      );
    },
  });

  const submitForVerificationMutation = useMutation({
    mutationFn: (quotationId: string) =>
      submitQuotationForVerification(request!.id, quotationId),
    onSuccess: async () => {
      await invalidateAll();
      showToast("Draft quotation submitted for verification", "success");
    },
  });

  const verifyQuoteMutation = useMutation({
    mutationFn: (vars: {
      quotationId: string;
      payload: VerifyQuotationPayload;
    }) => verifyQuotationDraft(request!.id, vars.quotationId, vars.payload),
    onSuccess: async (_, vars) => {
      await invalidateAll();
      showToast(
        vars.payload.verificationStatus === "VERIFIED"
          ? "Quotation verified side-by-side"
          : "Discrepancy flagged — returned to the Management Assistant",
        vars.payload.verificationStatus === "VERIFIED" ? "success" : "warning",
      );
    },
  });

  const advanceEvalMutation = useMutation({
    mutationFn: () => advanceToEvaluation(request!.id),
    onSuccess: async () => {
      await invalidateAll();
      showToast("Forwarded to technical evaluation", "success");
    },
  });

  const evaluateMutation = useMutation({
    mutationFn: () =>
      submitTechnicalEvaluation(request!.id, selectedQuoteId, {
        specs: specsScore,
        warranty: warrantyScore,
        delivery: deliveryScore,
        compliance: complianceScore,
        recommended: canRecommend && recommendQuote,
      }),
    onSuccess: async () => {
      await invalidateAll();
      showToast("Technical evaluation recorded", "success");
    },
  });

  const issuePoMutation = useMutation({
    mutationFn: (vars: { supplierName: string; totalAmount: number }) =>
      issuePurchaseOrder(request!.id, {
        ...vars,
        expectedDelivery: poExpectedDelivery,
      }),
    onSuccess: async () => {
      await invalidateAll();
      showToast("Purchase order issued", "success");
    },
  });

  const inspectMutation = useMutation({
    mutationFn: () =>
      submitDeliveryInspection(request!.id, {
        quantityMatch: qtyMatch,
        conditionOk,
        serialsVerified,
        notes: inspectionNotes.trim() || "All items verified in good condition.",
        accepted: qtyMatch && conditionOk && serialsVerified,
      }),
    onSuccess: async () => {
      await invalidateAll();
      showToast("Delivery inspection submitted", "success");
    },
  });

  const acceptanceMutation = useMutation({
    mutationFn: () =>
      submitAcceptanceReport(request!.id, {
        acceptanceDate,
        notes: acceptanceNotes.trim() || undefined,
      }),
    onSuccess: async () => {
      await invalidateAll();
      setAcceptanceNotes("");
      showToast("Acceptance report submitted", "success");
    },
  });

  const commentMutation = useMutation({
    mutationFn: () =>
      addWorkflowComment(request!.id, {
        message: commentText.trim(),
        type: hasPermission("TECH_REVIEW_SUBMIT") ? "TECHNICAL" : "COMMENT",
      }),
    onSuccess: async () => {
      await invalidateAll();
      setCommentText("");
      showToast("Comment posted", "success");
    },
  });

  const lowestQuoteAmount = useMemo(() => {
    if (!request?.quotations.length) return null;
    return Math.min(...request.quotations.map((q) => q.amount));
  }, [request]);

  const weightedScore = useMemo(
    () =>
      Number(
        (
          specsScore * 0.4 +
          warrantyScore * 0.25 +
          deliveryScore * 0.2 +
          complianceScore * 0.15
        ).toFixed(1),
      ),
    [complianceScore, deliveryScore, specsScore, warrantyScore],
  );

  const awardedQuote = useMemo(() => {
    if (!request?.quotations.length) return null;
    return (
      request.quotations.find((q) => q.technicalScore?.recommended) ??
      request.quotations[0]
    );
  }, [request]);

  return (
    <Drawer
      anchor="right"
      open={Boolean(request)}
      onClose={onClose}
      sx={{ zIndex: (theme) => theme.zIndex.modal }}
      slotProps={{
        paper: {
          sx: { width: { xs: "100%", sm: 680, md: 760 }, p: 0 },
        },
      }}
    >
      {request && (
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider" }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              gap={2}
            >
              <Box>
                <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap" mb={0.5}>
                  <Chip label={request.reference} size="small" color="primary" />
                  <Chip label={PHASE_NAMES[request.phase]} size="small" variant="outlined" />
                  <Chip
                    label={request.status}
                    size="small"
                    color={
                      request.status.includes("Approved") ||
                      request.status === "Accepted"
                        ? "success"
                        : request.status === "Recalled" ||
                            request.status === "Rejected" ||
                            request.status === "Inspection Failed"
                          ? "warning"
                          : "default"
                    }
                  />
                </Stack>
                <Typography variant="h6" fontWeight={700}>
                  {request.title}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {request.department} · Requested by {request.requesterName} · Estimated{" "}
                  {formatCurrency(request.estimatedTotal)}
                </Typography>
              </Box>
              <IconButton onClick={onClose} aria-label="Close details">
                <CloseIcon />
              </IconButton>
            </Stack>
          </Box>

          <Tabs
            value={tab}
            onChange={(_, next) => setTab(next)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ px: 2, borderBottom: 1, borderColor: "divider" }}
          >
            <Tab label="Overview & Items" />
            <Tab label={`Quotations (${request.quotations.length})`} />
            <Tab label="Evaluation" />
            <Tab label="PO & Delivery" />
            <Tab label={`Timeline (${request.comments.length})`} />
          </Tabs>

          <Box sx={{ p: 2.5, overflowY: "auto", flexGrow: 1 }}>
            {tab === 0 && (
              <Stack spacing={2.5}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Justification & financial details
                  </Typography>
                  <Typography variant="body2" mb={2}>
                    {request.justification}
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 6, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">
                        Budget code
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {request.budgetCode || "Pending allocation"}
                      </Typography>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">
                        Budget status
                      </Typography>
                      <Box mt={0.25}>
                        <Chip
                          size="small"
                          label={
                            budgetCheckStatus === "AVAILABLE"
                              ? "Confirmed"
                              : budgetCheckStatus === "UNAVAILABLE"
                                ? "Unavailable"
                                : "Pending check"
                          }
                          color={
                            budgetCheckStatus === "AVAILABLE"
                              ? "success"
                              : budgetCheckStatus === "UNAVAILABLE"
                                ? "error"
                                : "warning"
                          }
                          variant="outlined"
                        />
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4 }}>
                      <Typography variant="caption" color="text.secondary">
                        Deadline
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {request.deadline ? formatDateOnly(request.deadline) : "Flexible"}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>

                <Box>
                  <Typography variant="subtitle1" fontWeight={700} mb={1}>
                    Line items
                  </Typography>
                  <Paper variant="outlined" sx={{ overflowX: "auto" }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Description</TableCell>
                          <TableCell align="right">Qty</TableCell>
                          <TableCell align="right">Unit est.</TableCell>
                          <TableCell align="right">Subtotal</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {request.items.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <Typography variant="body2" fontWeight={600}>
                                {item.description}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.specifications}
                              </Typography>
                            </TableCell>
                            <TableCell align="right">
                              {item.quantity} {item.unit}
                            </TableCell>
                            <TableCell align="right">
                              {formatCurrency(item.estimatedUnitPrice)}
                            </TableCell>
                            <TableCell align="right" sx={{ fontWeight: 600 }}>
                              {formatCurrency(item.quantity * item.estimatedUnitPrice)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </Paper>
                </Box>

                {request.status === "Recalled" && (
                  <Alert
                    severity="warning"
                    action={
                      hasPermission("REQUEST_CREATE") ? (
                        <Button
                          color="inherit"
                          size="small"
                          onClick={() => onStartNewApplication(request)}
                        >
                          Start new application
                        </Button>
                      ) : undefined
                    }
                  >
                    The Procurement Committee Chair recalled this request. It stays
                    locked and cannot be edited or resubmitted; the corrections must be
                    submitted as a new application with a new reference number.
                  </Alert>
                )}

                {request.phase === 2 &&
                  request.status !== "Rejected" &&
                  hasPermission("BUDGET_CHECK") && (
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="subtitle2" fontWeight={700} mb={1}>
                      Budget availability check
                    </Typography>
                    <Stack direction={{ xs: "column", sm: "row" }} gap={1.5}>
                      <TextField
                        size="small"
                        label="Budget vote code"
                        value={budgetCodeInput}
                        onChange={(e) => setBudgetCodeInput(e.target.value)}
                        fullWidth
                      />
                      <Button
                        variant="contained"
                        disabled={budgetMutation.isPending || !budgetCodeInput.trim()}
                        onClick={async () => {
                          const ok = await confirm({
                            title: "Confirm budget availability?",
                            message: `Confirm that funds are available under budget vote ${budgetCodeInput.trim()} for ${request.reference}?`,
                            confirmLabel: "Confirm budget",
                          });
                          if (!ok) return;
                          budgetMutation.mutate({
                            budgetCode: budgetCodeInput.trim(),
                            available: true,
                          });
                        }}
                        sx={{ flexShrink: 0 }}
                      >
                        Confirm budget
                      </Button>
                      <Button
                        variant="outlined"
                        color="warning"
                        disabled={budgetMutation.isPending || !budgetCodeInput.trim()}
                        onClick={async () => {
                          const ok = await confirm({
                            title: "Record budget as unavailable?",
                            message: `Record that funds are unavailable under budget vote ${budgetCodeInput.trim()} for ${request.reference}?`,
                            confirmLabel: "Mark unavailable",
                            confirmColor: "warning",
                          });
                          if (!ok) return;
                          budgetMutation.mutate({
                            budgetCode: budgetCodeInput.trim(),
                            available: false,
                          });
                        }}
                        sx={{ flexShrink: 0 }}
                      >
                        Mark unavailable
                      </Button>
                    </Stack>
                  </Paper>
                )}

                {request.phase === 2 &&
                  request.status !== "Rejected" &&
                  (hasPermission("COMMITTEE_DECIDE") ||
                    hasPermission("REQUEST_RECALL")) && (
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="subtitle2" fontWeight={700} mb={1}>
                        Committee review decision
                      </Typography>
                      <TextField
                        size="small"
                        fullWidth
                        multiline
                        rows={2}
                        label="Review comment"
                        placeholder="Add review notes, or the reason for a recall or rejection..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        sx={{ mb: 1.5 }}
                      />
                      <Stack direction="row" gap={1} flexWrap="wrap">
                        {hasPermission("COMMITTEE_DECIDE") && (
                          <Button
                            variant="contained"
                            color="success"
                            disabled={reviewMutation.isPending}
                            onClick={async () => {
                              const ok = await confirm({
                                title: "Approve procurement request?",
                                message: `Approve ${request.reference} and advance it to Phase 3 (Supplier Quotations)?`,
                                confirmLabel: "Approve & advance",
                                confirmColor: "success",
                              });
                              if (!ok) return;
                              reviewMutation.mutate({
                                decision: "APPROVE",
                                comment:
                                  reviewComment.trim() || "Approved by committee.",
                              });
                            }}
                          >
                            Approve & advance
                          </Button>
                        )}
                        {hasPermission("REQUEST_RECALL") && (
                          <Button
                            variant="outlined"
                            color="warning"
                            disabled={reviewMutation.isPending || !reviewComment.trim()}
                            onClick={async () => {
                              const ok = await confirm({
                                title: "Recall this request?",
                                message: `Recall ${request.reference}? It stays locked and cannot be edited or resubmitted; ${request.requesterName} must submit the corrections as a new application.`,
                                confirmLabel: "Recall request",
                                confirmColor: "warning",
                              });
                              if (!ok) return;
                              reviewMutation.mutate({
                                decision: "RECALL",
                                comment: reviewComment.trim(),
                              });
                            }}
                          >
                            Recall request
                          </Button>
                        )}
                        {hasPermission("COMMITTEE_DECIDE") && (
                        <Button
                          variant="outlined"
                          color="error"
                          disabled={reviewMutation.isPending || !reviewComment.trim()}
                          onClick={async () => {
                            const ok = await confirm({
                              title: "Reject procurement request?",
                              message: `Are you sure you want to reject ${request.reference}? This decision will be recorded in the audit timeline.`,
                              confirmLabel: "Reject request",
                              confirmColor: "error",
                            });
                            if (!ok) return;
                            reviewMutation.mutate({
                              decision: "REJECT",
                              comment: reviewComment.trim(),
                            });
                          }}
                        >
                          Reject
                        </Button>
                        )}
                      </Stack>
                    </Paper>
                  )}
              </Stack>
            )}

            {tab === 1 && (
              <Stack spacing={2.5}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  justifyContent="space-between"
                  alignItems={{ sm: "center" }}
                  gap={1.5}
                >
                  <Box>
                    <Typography variant="subtitle1" fontWeight={700}>
                      Supplier quotations (Manual Postal Intake)
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Drafts entered from postal scans are submitted to the Senior Assistant Bursar for verification.
                    </Typography>
                  </Box>
                  <Stack direction="row" gap={1} flexWrap="wrap">
                    {canAddDraft && request.phase >= 3 && (
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => {
                          setEditingQuotation(null);
                          setDraftDialogOpen(true);
                        }}
                      >
                        Add draft quotation
                      </Button>
                    )}
                    {canVerifyQuote &&
                      (request.phase === 3 || request.phase === 4) &&
                      request.quotations.some(
                        (q) => q.verificationStatus === "VERIFIED",
                      ) && (
                        <Button
                          size="small"
                          variant="outlined"
                          color="success"
                          disabled={advanceEvalMutation.isPending}
                          onClick={async () => {
                            const ok = await confirm({
                              title: "Forward to technical evaluation?",
                              message: `Move ${request.reference} to Phase 5 so the Technical Evaluator can evaluate the verified quotations?`,
                              confirmLabel: "Forward to evaluation",
                              confirmColor: "success",
                            });
                            if (!ok) return;
                            advanceEvalMutation.mutate();
                          }}
                        >
                          Forward to evaluation
                        </Button>
                      )}
                  </Stack>
                </Stack>

                {request.quotations.length === 0 ? (
                  <Alert severity="info">
                    No supplier quotations have been entered for this request yet.
                    {canAddDraft
                      ? " Click 'Add draft quotation' to upload a scanned postal quotation and key the details."
                      : ""}
                  </Alert>
                ) : (
                  request.quotations.map((quote) => {
                    const statusLabel =
                      quote.verificationStatus === "PENDING_VERIFICATION"
                        ? "Pending verification"
                        : quote.verificationStatus === "DRAFT_UNVERIFIED"
                          ? "Draft — needs verification"
                          : quote.verificationStatus === "DISCREPANCY_FLAGGED"
                            ? "Discrepancy flagged"
                            : "Verified";
                    const statusColor =
                      quote.verificationStatus === "VERIFIED"
                        ? "success"
                        : quote.verificationStatus === "DISCREPANCY_FLAGGED"
                          ? "error"
                          : quote.verificationStatus === "PENDING_VERIFICATION"
                            ? "info"
                            : "warning";

                    return (
                      <Paper key={quote.id} variant="outlined" sx={{ p: 2.5 }}>
                        <Stack spacing={1.5}>
                          <Stack
                            direction={{ xs: "column", sm: "row" }}
                            justifyContent="space-between"
                            alignItems={{ sm: "flex-start" }}
                            gap={1.5}
                          >
                            <Box minWidth={0}>
                              <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                                <Typography variant="subtitle1" fontWeight={700}>
                                  {quote.supplierName}
                                </Typography>
                                {lowestQuoteAmount === quote.amount && (
                                  <Chip label="Lowest bid" size="small" color="success" />
                                )}
                                <Chip
                                  size="small"
                                  label={statusLabel}
                                  color={statusColor}
                                  variant="outlined"
                                />
                              </Stack>

                              {quote.specifications && (
                                <Typography variant="body2" mt={0.75}>
                                  {quote.specifications}
                                </Typography>
                              )}

                              <Stack direction="row" gap={1} flexWrap="wrap" mt={1}>
                                {quote.unitPrice !== undefined && quote.quantity !== undefined && (
                                  <Chip
                                    size="small"
                                    variant="outlined"
                                    label={`${quote.quantity} × ${formatCurrency(quote.unitPrice)}`}
                                  />
                                )}
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  label={`Warranty: ${quote.warrantyMonths} mo`}
                                />
                                {quote.validityDays && (
                                  <Chip
                                    size="small"
                                    variant="outlined"
                                    label={`Validity: ${quote.validityDays}d`}
                                  />
                                )}
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  label={`Lead: ${quote.leadTimeDays}d`}
                                />
                              </Stack>

                              <Stack direction="row" gap={1.5} flexWrap="wrap" mt={1}>
                                {quote.documentName && (
                                  <Stack direction="row" alignItems="center" gap={0.5}>
                                    <DescriptionOutlinedIcon sx={{ fontSize: 15 }} color="action" />
                                    <Typography variant="caption" color="text.secondary">
                                      {quote.documentName}
                                    </Typography>
                                  </Stack>
                                )}
                                {quote.receivedDate && (
                                  <Typography variant="caption" color="text.secondary">
                                    Received: {quote.receivedDate}
                                  </Typography>
                                )}
                                {quote.envelopeRef && (
                                  <Typography variant="caption" color="text.secondary">
                                    Env: {quote.envelopeRef}
                                  </Typography>
                                )}
                                {quote.enteredBy && (
                                  <Typography variant="caption" color="text.secondary">
                                    Entered by: {quote.enteredBy}
                                  </Typography>
                                )}
                              </Stack>

                              {quote.verifiedBy && (
                                <Stack direction="row" alignItems="center" gap={0.5} mt={0.75}>
                                  <MarkEmailReadOutlinedIcon sx={{ fontSize: 15 }} color="success" />
                                  <Typography variant="caption" color="success.main" fontWeight={600}>
                                    Last reviewed by {quote.verifiedBy}
                                    {quote.verificationNote ? ` — ${quote.verificationNote}` : ""}
                                  </Typography>
                                </Stack>
                              )}

                              {quote.notes && (
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  display="block"
                                  mt={0.5}
                                >
                                  {quote.notes}
                                </Typography>
                              )}
                            </Box>

                            <Box textAlign={{ sm: "right" }} flexShrink={0}>
                              <Typography variant="h6" color="primary.main" fontWeight={700}>
                                {formatCurrency(quote.amount)}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Total quoted price
                              </Typography>
                            </Box>
                          </Stack>

                          <Divider />

                          <Stack direction="row" gap={1} flexWrap="wrap" justifyContent="flex-end">
                            {canEnterDraft &&
                              (quote.verificationStatus === "DRAFT_UNVERIFIED" ||
                                quote.verificationStatus === "DISCREPANCY_FLAGGED") && (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  startIcon={<EditOutlinedIcon />}
                                  onClick={() => {
                                    setEditingQuotation(quote);
                                    setDraftDialogOpen(true);
                                  }}
                                >
                                  Edit draft
                                </Button>
                              )}
                            {canEnterDraft &&
                              (quote.verificationStatus === "DRAFT_UNVERIFIED" ||
                                quote.verificationStatus === "DISCREPANCY_FLAGGED") && (
                                <Button
                                  size="small"
                                  variant="contained"
                                  startIcon={<SendIcon />}
                                  disabled={submitForVerificationMutation.isPending}
                                  onClick={async () => {
                                    const ok = await confirm({
                                      title: "Submit draft quotation for verification?",
                                      message: `Submit the draft quotation from ${quote.supplierName} so the Senior Assistant Bursar can verify it against the original document?`,
                                      confirmLabel: "Submit for verification",
                                    });
                                    if (!ok) return;
                                    submitForVerificationMutation.mutate(quote.id);
                                  }}
                                >
                                  Submit for verification
                                </Button>
                              )}
                            {canVerifyQuote &&
                            quote.verificationStatus !== "VERIFIED" ? (
                              <Button
                                size="small"
                                variant="contained"
                                color="success"
                                startIcon={<FactCheckOutlinedIcon />}
                                onClick={() => setVerifyingQuotation(quote)}
                              >
                                Verify side-by-side
                              </Button>
                            ) : (
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<VisibilityOutlinedIcon />}
                                onClick={() => setVerifyingQuotation(quote)}
                              >
                                View scan &amp; checklist
                              </Button>
                            )}
                          </Stack>
                        </Stack>
                      </Paper>
                    );
                  })
                )}
              </Stack>
            )}

            {tab === 2 && (
              <Stack spacing={2.5}>
                {request.quotations.length === 0 ? (
                  <Alert severity="info">
                    Quotations must be submitted and verified before technical evaluation.
                  </Alert>
                ) : (
                  <>
                    <Paper variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="subtitle1" fontWeight={700} mb={1.5}>
                        Recorded evaluation scores
                      </Typography>
                      <Stack spacing={1}>
                        {request.quotations.map((quote) => (
                          <Paper
                            key={quote.id}
                            variant="outlined"
                            sx={{
                              p: 1.5,
                              borderColor:
                                selectedQuoteId === quote.id
                                  ? "primary.main"
                                  : "divider",
                              cursor: "pointer",
                            }}
                            onClick={() => setSelectedQuoteId(quote.id)}
                          >
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Box>
                                <Typography fontWeight={600} variant="body2">
                                  {quote.supplierName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {formatCurrency(quote.amount)} · {quote.leadTimeDays}d lead
                                </Typography>
                              </Box>
                              {quote.technicalScore ? (
                                <Stack direction="row" alignItems="center" gap={1}>
                                  <Chip
                                    size="small"
                                    label={`Score: ${quote.technicalScore.total}/100`}
                                    color="primary"
                                  />
                                  {quote.technicalScore.recommended && (
                                    <Chip
                                      size="small"
                                      icon={<VerifiedOutlinedIcon />}
                                      label="Recommended"
                                      color="success"
                                    />
                                  )}
                                </Stack>
                              ) : (
                                <Chip size="small" label="Not scored" variant="outlined" />
                              )}
                            </Stack>
                          </Paper>
                        ))}
                      </Stack>
                    </Paper>

                    {hasPermission("EVALUATION_TECHNICAL") &&
                      selectedQuoteId && (
                        <Paper variant="outlined" sx={{ p: 2 }}>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            mb={2}
                          >
                            <Typography variant="subtitle1" fontWeight={700}>
                              Interactive scoring matrix
                            </Typography>
                            <Chip
                              label={`Weighted total: ${weightedScore} / 100`}
                              color="primary"
                            />
                          </Stack>
                          <Stack spacing={2}>
                            <Box>
                              <Typography variant="caption">
                                Technical specifications compliance (40%): {specsScore}
                              </Typography>
                              <Slider
                                value={specsScore}
                                onChange={(_, v) => setSpecsScore(v as number)}
                                min={0}
                                max={100}
                              />
                            </Box>
                            <Box>
                              <Typography variant="caption">
                                Warranty & after-sales support (25%): {warrantyScore}
                              </Typography>
                              <Slider
                                value={warrantyScore}
                                onChange={(_, v) => setWarrantyScore(v as number)}
                                min={0}
                                max={100}
                              />
                            </Box>
                            <Box>
                              <Typography variant="caption">
                                Delivery timeline (20%): {deliveryScore}
                              </Typography>
                              <Slider
                                value={deliveryScore}
                                onChange={(_, v) => setDeliveryScore(v as number)}
                                min={0}
                                max={100}
                              />
                            </Box>
                            <Box>
                              <Typography variant="caption">
                                Regulatory & safety compliance (15%): {complianceScore}
                              </Typography>
                              <Slider
                                value={complianceScore}
                                onChange={(_, v) => setComplianceScore(v as number)}
                                min={0}
                                max={100}
                              />
                            </Box>
                            {canRecommend && (
                              <FormControlLabel
                                control={
                                  <Switch
                                    checked={recommendQuote}
                                    onChange={(e) => setRecommendQuote(e.target.checked)}
                                  />
                                }
                                label="Recommend this supplier for Purchase Order award"
                              />
                            )}
                            <Button
                              variant="contained"
                              disabled={evaluateMutation.isPending}
                              onClick={async () => {
                                const ok = await confirm({
                                  title: "Submit technical evaluation?",
                                  message: `Record weighted score (${weightedScore}/100)${canRecommend && recommendQuote ? " and recommend this supplier for award" : ""}?`,
                                  confirmLabel: "Submit evaluation",
                                });
                                if (!ok) return;
                                evaluateMutation.mutate();
                              }}
                            >
                              Submit technical evaluation
                            </Button>
                          </Stack>
                        </Paper>
                      )}
                  </>
                )}
              </Stack>
            )}

            {tab === 3 && (
              <Stack spacing={2.5}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" alignItems="center" gap={1} mb={1.5}>
                    <ReceiptLongOutlinedIcon color="primary" />
                    <Typography variant="subtitle1" fontWeight={700}>
                      Purchase Order
                    </Typography>
                  </Stack>
                  {request.purchaseOrder ? (
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary">
                          PO Number
                        </Typography>
                        <Typography fontWeight={700}>
                          {request.purchaseOrder.poNumber}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary">
                          Awarded Supplier
                        </Typography>
                        <Typography fontWeight={600}>
                          {request.purchaseOrder.supplierName}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary">
                          PO Value
                        </Typography>
                        <Typography fontWeight={700} color="primary.main">
                          {formatCurrency(request.purchaseOrder.totalAmount)}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 6 }}>
                        <Typography variant="caption" color="text.secondary">
                          Expected Delivery
                        </Typography>
                        <Typography fontWeight={600}>
                          {request.purchaseOrder.expectedDelivery}
                        </Typography>
                      </Grid>
                    </Grid>
                  ) : hasPermission("PO_PREPARE") &&
                    hasPermission("PO_ISSUE") &&
                    awardedQuote ? (
                    <Stack spacing={1.5}>
                      <Alert severity="info">
                        Ready to issue PO to <strong>{awardedQuote.supplierName}</strong> for{" "}
                        <strong>{formatCurrency(awardedQuote.amount)}</strong>.
                      </Alert>
                      <TextField
                        size="small"
                        type="date"
                        label="Expected delivery date"
                        value={poExpectedDelivery}
                        onChange={(e) => setPoExpectedDelivery(e.target.value)}
                        slotProps={{ inputLabel: { shrink: true } }}
                      />
                      <Button
                        variant="contained"
                        disabled={issuePoMutation.isPending}
                        onClick={async () => {
                          const ok = await confirm({
                            title: "Issue Purchase Order?",
                            message: `Issue an official Purchase Order to ${awardedQuote.supplierName} for ${formatCurrency(awardedQuote.amount)}?`,
                            confirmLabel: "Issue Purchase Order",
                          });
                          if (!ok) return;
                          issuePoMutation.mutate({
                            supplierName: awardedQuote.supplierName,
                            totalAmount: awardedQuote.amount,
                          });
                        }}
                      >
                        Issue purchase order
                      </Button>
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Purchase order has not been issued yet.
                    </Typography>
                  )}
                </Paper>

                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" alignItems="center" gap={1} mb={1.5}>
                    <LocalShippingOutlinedIcon color="primary" />
                    <Typography variant="subtitle1" fontWeight={700}>
                      Delivery inspection
                    </Typography>
                  </Stack>
                  {request.deliveryInspection ? (
                    <Alert severity={request.deliveryInspection.accepted ? "success" : "warning"}>
                      Inspected by {request.deliveryInspection.inspectorName} —{" "}
                      {request.deliveryInspection.notes}
                    </Alert>
                  ) : request.purchaseOrder && hasPermission("INSPECTION_RECORD") ? (
                    <Stack spacing={1}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={qtyMatch}
                            onChange={(e) => setQtyMatch(e.target.checked)}
                          />
                        }
                        label="Delivered quantities match Purchase Order"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={conditionOk}
                            onChange={(e) => setConditionOk(e.target.checked)}
                          />
                        }
                        label="Physical condition and packaging intact"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={serialsVerified}
                            onChange={(e) => setSerialsVerified(e.target.checked)}
                          />
                        }
                        label="Specifications / serial numbers verified"
                      />
                      <TextField
                        size="small"
                        label="Inspection notes"
                        multiline
                        rows={2}
                        value={inspectionNotes}
                        onChange={(e) => setInspectionNotes(e.target.value)}
                      />
                      <Button
                        variant="contained"
                        color="success"
                        disabled={inspectMutation.isPending}
                        onClick={async () => {
                          const ok = await confirm({
                            title: "Record inspection result?",
                            message:
                              qtyMatch && conditionOk && serialsVerified
                                ? "Record a passed inspection so the applicant can submit the acceptance report?"
                                : "One or more inspection checks are unticked. Record a failed inspection?",
                            confirmLabel: "Record result",
                            confirmColor:
                              qtyMatch && conditionOk && serialsVerified
                                ? "success"
                                : "warning",
                          });
                          if (!ok) return;
                          inspectMutation.mutate();
                        }}
                      >
                        Record inspection result
                      </Button>
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Delivery inspection becomes available once a Purchase Order is issued.
                    </Typography>
                  )}
                </Paper>

                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Stack direction="row" alignItems="center" gap={1} mb={1.5}>
                    <TaskAltOutlinedIcon color={request.acceptanceReport ? "success" : "primary"} />
                    <Typography variant="subtitle1" fontWeight={700}>
                      Acceptance report
                    </Typography>
                  </Stack>
                  {request.acceptanceReport ? (
                    <Alert severity="success">
                      <strong>Accepted on {formatDateOnly(request.acceptanceReport.acceptanceDate)}.</strong>{" "}
                      Acceptance report submitted by {request.acceptanceReport.submittedBy} on{" "}
                      {formatDateTime(request.acceptanceReport.submittedAt)}.
                      {request.acceptanceReport.notes
                        ? ` Remarks: ${request.acceptanceReport.notes}`
                        : ""}
                    </Alert>
                  ) : request.deliveryInspection && !request.deliveryInspection.accepted ? (
                    <Alert severity="warning">
                      The inspection failed, so an acceptance report cannot be submitted.
                    </Alert>
                  ) : request.deliveryInspection?.accepted && hasPermission("ACCEPTANCE_SUBMIT") ? (
                    <Stack spacing={1.5}>
                      <Typography variant="body2" color="text.secondary">
                        The delivered goods passed inspection. Submit the acceptance report
                        and record the acceptance date.
                      </Typography>
                      <TextField
                        size="small"
                        type="date"
                        label="Acceptance date"
                        value={acceptanceDate}
                        onChange={(e) => setAcceptanceDate(e.target.value)}
                        slotProps={{ inputLabel: { shrink: true } }}
                      />
                      <TextField
                        size="small"
                        label="Remarks (optional)"
                        placeholder="e.g., Received in full at Engineering Lab..."
                        multiline
                        rows={2}
                        value={acceptanceNotes}
                        onChange={(e) => setAcceptanceNotes(e.target.value)}
                      />
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<TaskAltOutlinedIcon />}
                        disabled={!acceptanceDate || acceptanceMutation.isPending}
                        onClick={async () => {
                          const ok = await confirm({
                            title: "Submit acceptance report?",
                            message: `Submit the acceptance report for ${request.reference} with acceptance date ${acceptanceDate}?`,
                            confirmLabel: "Submit acceptance report",
                            confirmColor: "success",
                          });
                          if (!ok) return;
                          acceptanceMutation.mutate();
                        }}
                      >
                        {acceptanceMutation.isPending
                          ? "Submitting..."
                          : "Submit acceptance report"}
                      </Button>
                    </Stack>
                  ) : request.deliveryInspection?.accepted ? (
                    <Alert severity="info">
                      Awaiting the acceptance report from the applicant (
                      <strong>{request.requesterName}</strong>).
                    </Alert>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      The acceptance report becomes available after a passed inspection.
                    </Typography>
                  )}
                </Paper>
              </Stack>
            )}

            {tab === 4 && (
              <Stack spacing={2}>
                {canActOnWorkflow(hasPermission) && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" fontWeight={700} mb={1}>
                    {hasPermission("TECH_REVIEW_SUBMIT")
                      ? "Post a technical comment"
                      : "Post a comment"}
                  </Typography>
                  <Stack direction="row" gap={1}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Write a comment or clarification..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                    />
                    <Button
                      variant="contained"
                      endIcon={<SendIcon />}
                      disabled={commentMutation.isPending || !commentText.trim()}
                      onClick={() => commentMutation.mutate()}
                    >
                      Post
                    </Button>
                  </Stack>
                </Paper>
                )}

                <Divider />

                <Stack spacing={1.5}>
                  {request.comments.map((c) => (
                    <Paper key={c.id} variant="outlined" sx={{ p: 1.5 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                        <Stack direction="row" alignItems="center" gap={1}>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {c.authorName}
                          </Typography>
                          <Chip label={c.authorRole} size="small" variant="outlined" sx={{ height: 20 }} />
                          {c.type === "TECHNICAL" && (
                            <Chip label="Technical" size="small" color="info" sx={{ height: 20 }} />
                          )}
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                          {formatDateTime(c.timestamp)}
                        </Typography>
                      </Stack>
                      <Typography variant="body2">{c.message}</Typography>
                    </Paper>
                  ))}
                </Stack>
              </Stack>
            )}
          </Box>
        </Box>
      )}
      {request && (
        <QuotationDraftDialog
          open={draftDialogOpen}
          onClose={() => {
            setDraftDialogOpen(false);
            setEditingQuotation(null);
          }}
          request={request}
          editingQuotation={editingQuotation}
          onSubmit={async (payload) => {
            await saveDraftQuoteMutation.mutateAsync(payload);
          }}
        />
      )}
      {request && verifyingQuotation && (
        <QuotationVerificationDialog
          open={Boolean(verifyingQuotation)}
          onClose={() => setVerifyingQuotation(null)}
          request={request}
          quotation={verifyingQuotation}
          readOnly={
            !canVerifyQuote || verifyingQuotation.verificationStatus === "VERIFIED"
          }
          onSubmit={async (payload) => {
            await verifyQuoteMutation.mutateAsync({
              quotationId: verifyingQuotation.id,
              payload,
            });
          }}
        />
      )}
    </Drawer>
  );
}
