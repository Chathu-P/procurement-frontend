import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  FormControlLabel,
  InputAdornment,
  Link,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  alpha,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Navigate,
  Link as RouterLink,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { EmptyState } from "../../../shared/components/EmptyState";
import { LoadingState } from "../../../shared/components/LoadingState";
import { useAuth } from "../../auth/context/useAuth";
import { useToast } from "../../../shared/context/useToast";
import { formatCurrency, formatDateOnly } from "../../../shared/utils/formatters";
import { accessiblePhases } from "../../../shared/utils/workflowAccess";
import {
  createProcurementRequest,
  workflowErrorMessage,
} from "../api/workflowApi";
import { useWorkflowRequests } from "../hooks/useWorkflowRequests";
import type {
  CreateProcurementPayload,
  ProcurementPhaseNumber,
  ProcurementRequest,
} from "../types/workflow";
import { CreateRequestDialog } from "../components/CreateRequestDialog";
import { RequestDetailDrawer } from "../components/RequestDetailDrawer";

const PHASES = [
  { num: 1 as ProcurementPhaseNumber, name: "Request", summary: "Create and submit procurement requests. A submitted request is locked; corrections after a recall are submitted as a new application." },
  { num: 2 as ProcurementPhaseNumber, name: "Review and approval", summary: "Verify budget availability, record committee decisions, and recall requests that need changes." },
  { num: 3 as ProcurementPhaseNumber, name: "Supplier quotations", summary: "Upload scanned postal quotations, manage supplier records, and enter quotation data." },
  { num: 4 as ProcurementPhaseNumber, name: "Verify and review", summary: "Verify entered quotation data against the original document, and give technical comments on the quotations of own requests." },
  { num: 5 as ProcurementPhaseNumber, name: "Evaluate and decide", summary: "Evaluate verified supplier bids and submit award recommendations." },
  { num: 6 as ProcurementPhaseNumber, name: "Completion", summary: "Issue purchase orders, record the inspection of delivered goods, and submit the acceptance report." },
] as const;

function statusColor(status: string): "success" | "warning" | "error" | "info" | "default" {
  const s = status.toLowerCase();
  if (s.includes("completed") || s.includes("closed") || s.includes("approved")) return "success";
  if (s.includes("recalled") || s.includes("returned") || s.includes("pending") || s.includes("draft")) return "warning";
  if (s.includes("reject")) return "error";
  if (s.includes("progress") || s.includes("review") || s.includes("inspection")) return "info";
  return "default";
}

export function WorkflowPhasePage() {
  const { phase = "1" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, hasPermission } = useAuth();
  const { showToast } = useToast();

  const phaseIndex = Math.max(0, Math.min(5, (Number(phase) || 1) - 1));
  const activePhase = PHASES[phaseIndex]!;
  const isApplicantRequestList =
    user?.role === "APPLICANT" && activePhase.num === 1;

  const [search, setSearch] = useState("");
  const [showAllPhases, setShowAllPhases] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  // A recalled request whose details pre-fill a new application.
  const [prefillFrom, setPrefillFrom] = useState<ProcurementRequest | null>(null);
  const allowedPhases = useMemo(() => accessiblePhases(hasPermission), [hasPermission]);
  const visiblePhases = PHASES.filter((p) => allowedPhases.includes(p.num));
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);

  const {
    data: requests = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useWorkflowRequests();

  // Deep link support for ?ref=PR-2026-021
  const refParam = searchParams.get("ref");
  useEffect(() => {
    if (!refParam || !requests.length) return;
    const match = requests.find(
      (r) => r.reference.toLowerCase() === refParam.toLowerCase(),
    );
    if (match) {
      setSelectedRequestId(match.id);
      if (match.phase !== activePhase.num) {
        setShowAllPhases(true);
      }
    }
  }, [activePhase.num, refParam, requests]);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedRequestId) ?? null,
    [requests, selectedRequestId],
  );

  const phaseCounts = useMemo(() => {
    const map: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (const r of requests) {
      map[r.phase] = (map[r.phase] ?? 0) + 1;
    }
    return map;
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesPhase = showAllPhases
        ? isApplicantRequestList || allowedPhases.includes(req.phase)
        : isApplicantRequestList || req.phase === activePhase.num;
      const matchesSearch =
        !q ||
        req.reference.toLowerCase().includes(q) ||
        req.title.toLowerCase().includes(q) ||
        req.department.toLowerCase().includes(q) ||
        req.requesterName.toLowerCase().includes(q);
      return matchesPhase && matchesSearch;
    });
  }, [
    activePhase.num,
    allowedPhases,
    isApplicantRequestList,
    requests,
    search,
    showAllPhases,
  ]);

  const createMutation = useMutation({
    mutationFn: (payload: CreateProcurementPayload) =>
      createProcurementRequest(payload),
    onSuccess: async (saved) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["workflow", "requests"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard", "overview"] }),
      ]);
      showToast(`${saved.reference} created and submitted`, "success");
      setPrefillFrom(null);
      setSelectedRequestId(saved.id);
    },
  });

  const handleCloseDrawer = () => {
    setSelectedRequestId(null);
    if (searchParams.has("ref")) {
      const next = new URLSearchParams(searchParams);
      next.delete("ref");
      setSearchParams(next, { replace: true });
    }
  };

  if (!allowedPhases.includes(activePhase.num)) {
    return <Navigate to="/403" replace />;
  }

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 1.5 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Typography color="text.secondary">Procurement workflow</Typography>
        <Typography color="text.primary" fontWeight={600}>
          {activePhase.name}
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
            {activePhase.num} · {activePhase.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            {activePhase.summary}
          </Typography>
        </Box>
        <Stack direction="row" gap={1.5} flexWrap="wrap">
          {hasPermission("SUPPLIER_VIEW") && (
            <Button
              variant="outlined"
              startIcon={<BusinessOutlinedIcon />}
              onClick={() => navigate("/suppliers")}
            >
              Manage suppliers
            </Button>
          )}
          {hasPermission("REQUEST_CREATE") && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setPrefillFrom(null);
                setDialogOpen(true);
              }}
            >
              New request
            </Button>
          )}
        </Stack>
      </Stack>

      <Paper variant="outlined" sx={{ p: 1.5, mb: 2.5, overflowX: "auto" }}>
        <Stack direction="row" gap={1} minWidth="max-content">
          {visiblePhases.map((p) => {
            const isCurrent = p.num === activePhase.num && !showAllPhases;
            return (
              <Button
                key={p.num}
                size="small"
                variant={isCurrent ? "contained" : "outlined"}
                onClick={() => {
                  setShowAllPhases(false);
                  navigate(`/workflow/${p.num}`);
                }}
                sx={{
                  borderRadius: 2,
                  borderColor: "divider",
                  gap: 1,
                }}
              >
                <span>
                  {p.num}. {p.name}
                </span>
                <Chip
                  size="small"
                  label={phaseCounts[p.num] ?? 0}
                  color={isCurrent ? "default" : "primary"}
                  sx={{
                    height: 20,
                    fontSize: "0.7rem",
                    bgcolor: isCurrent ? "rgba(255,255,255,0.22)" : undefined,
                    color: isCurrent ? "#fff" : undefined,
                  }}
                />
              </Button>
            );
          })}
        </Stack>
      </Paper>

      {(activePhase.num === 3 || activePhase.num === 4) && !showAllPhases && (
        <Alert severity="info" sx={{ mb: 2.5 }}>
          <strong>Manual Postal Quotation Workflow (No AI/OCR):</strong> The
          Management Assistant opens a request, uploads the scanned PDF/image with
          the received date &amp; envelope reference, selects or adds supplier
          details, keys the draft figures, and clicks{" "}
          <strong>Submit for verification</strong>. The Senior Assistant Bursar
          then opens the <strong>Side-by-Side Verification Workspace</strong> to
          verify all 7 checklist fields against the original scan.
        </Alert>
      )}

      <Paper
        variant="outlined"
        sx={{
          p: 2,
          mb: 2,
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <TextField
          size="small"
          placeholder="Search reference, title, department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 260, flexGrow: 1 }}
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
        <FormControlLabel
          control={
            <Switch
              checked={showAllPhases}
              onChange={(e) => setShowAllPhases(e.target.checked)}
            />
          }
          label="Show all phases"
        />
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
          {workflowErrorMessage(error, "Unable to load procurement requests.")}
        </Alert>
      ) : filteredRequests.length === 0 ? (
        <Paper variant="outlined">
          <EmptyState
            title={`No items in ${showAllPhases ? "any phase" : activePhase.name}`}
            description="Try switching phases, clearing filters, or creating a new request."
          />
        </Paper>
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table aria-label="Procurement requests">
            <TableHead>
              <TableRow>
                <TableCell>Reference</TableCell>
                <TableCell>Title & Department</TableCell>
                <TableCell>Phase</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Est. Value</TableCell>
                <TableCell>Deadline</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredRequests.map((req) => (
                <TableRow
                  key={req.id}
                  hover
                  onClick={() => setSelectedRequestId(req.id)}
                  sx={{
                    cursor: "pointer",
                    bgcolor:
                      selectedRequestId === req.id
                        ? (theme) => alpha(theme.palette.primary.main, 0.06)
                        : undefined,
                  }}
                >
                  <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                    {req.reference}
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {req.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block">
                      {req.department} · {req.requesterName}
                      {req.quotations.length > 0
                        ? ` · ${req.quotations.length} quotation${req.quotations.length === 1 ? "" : "s"}`
                        : ""}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`Phase ${req.phase}`}
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={req.status}
                      color={statusColor(req.status)}
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                    {formatCurrency(req.estimatedTotal)}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>
                    {req.deadline ? formatDateOnly(req.deadline) : "—"}
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      endIcon={<OpenInNewIcon fontSize="inherit" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRequestId(req.id);
                      }}
                    >
                      Inspect
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <CreateRequestDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setPrefillFrom(null);
        }}
        defaultDepartment={user?.department || "Engineering"}
        prefillFrom={prefillFrom}
        onSubmit={async (payload) => {
          await createMutation.mutateAsync(payload);
        }}
      />

      <RequestDetailDrawer
        request={selectedRequest}
        onClose={handleCloseDrawer}
        onStartNewApplication={(req) => {
          setPrefillFrom(req);
          setDialogOpen(true);
        }}
      />
    </Box>
  );
}
