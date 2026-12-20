import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import ZoomInIcon from "@mui/icons-material/ZoomIn";
import ZoomOutIcon from "@mui/icons-material/ZoomOut";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import { formatCurrency } from "../../../shared/utils/formatters";
import type { ProcurementRequest, SupplierQuotation } from "../types/workflow";

interface QuotationDocumentPreviewProps {
  quotation: SupplierQuotation;
  request: ProcurementRequest;
}

export function QuotationDocumentPreview({
  quotation,
  request,
}: QuotationDocumentPreviewProps) {
  const [zoom, setZoom] = useState(1);

  const isPdf = Boolean(
    quotation.documentUrl &&
      (quotation.documentType?.includes("pdf") ||
        quotation.documentName?.toLowerCase().endsWith(".pdf")),
  );
  const isImage = Boolean(
    quotation.documentUrl && quotation.documentType?.startsWith("image/"),
  );

  const qty = quotation.quantity ?? 1;
  const unitPrice = quotation.unitPrice ?? quotation.amount;
  const warrantyYears =
    quotation.warrantyMonths % 12 === 0
      ? `${quotation.warrantyMonths / 12}-year`
      : `${quotation.warrantyMonths}-month`;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: 480,
        borderRadius: "8px",
        overflow: "hidden",
        border: 1,
        borderColor: "divider",
        bgcolor: (theme) =>
          theme.palette.mode === "dark" ? "#16191C" : "#E5E7EB",
      }}
    >
      {/* Document toolbar */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        flexWrap="wrap"
        gap={1}
        sx={{
          px: 2,
          py: 1.25,
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Stack direction="row" alignItems="center" gap={1} minWidth={0}>
          <DescriptionOutlinedIcon fontSize="small" color="primary" />
          <Box minWidth={0}>
            <Typography variant="body2" fontWeight={700} noWrap>
              {quotation.documentName || "Postal_Quotation_Scan.pdf"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Received: {quotation.receivedDate || "—"}
              {quotation.envelopeRef ? ` · Env: ${quotation.envelopeRef}` : ""}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" alignItems="center" gap={0.5}>
          {(isImage || !quotation.documentUrl) && (
            <>
              <Tooltip title="Zoom out">
                <IconButton
                  size="small"
                  onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                >
                  <ZoomOutIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Chip
                size="small"
                variant="outlined"
                label={`${Math.round(zoom * 100)}%`}
                sx={{ minWidth: 54 }}
              />
              <Tooltip title="Zoom in">
                <IconButton
                  size="small"
                  onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
                >
                  <ZoomInIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Reset zoom">
                <IconButton size="small" onClick={() => setZoom(1)}>
                  <RestartAltIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
          {quotation.documentUrl && (
            <>
              <Tooltip title="Open original in new tab">
                <IconButton
                  size="small"
                  component="a"
                  href={quotation.documentUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <OpenInNewIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Download original">
                <IconButton
                  size="small"
                  component="a"
                  href={quotation.documentUrl}
                  download={quotation.documentName || "quotation"}
                >
                  <DownloadOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Stack>
      </Stack>

      {/* Viewer surface */}
      <Box
        sx={{
          flexGrow: 1,
          overflow: "auto",
          p: isPdf ? 0 : 3,
          display: "flex",
          justifyContent: "center",
          alignItems: isPdf ? "stretch" : "flex-start",
        }}
      >
        {isPdf && quotation.documentUrl ? (
          <Box
            component="iframe"
            src={quotation.documentUrl}
            title={quotation.documentName || "Scanned quotation PDF"}
            sx={{ width: "100%", height: "100%", minHeight: 560, border: 0 }}
          />
        ) : isImage && quotation.documentUrl ? (
          <Box
            component="img"
            src={quotation.documentUrl}
            alt={quotation.documentName || "Scanned quotation"}
            sx={{
              maxWidth: "100%",
              transform: `scale(${zoom})`,
              transformOrigin: "top center",
              transition: "transform 180ms ease",
              boxShadow: "0 12px 36px rgba(1, 20, 37, 0.28)",
              borderRadius: 1,
              bgcolor: "#FFFFFF",
            }}
          />
        ) : (
          /* Authentic Scanned Postal Quotation Paper Facsimile for pre-seeded demo items */
          <Paper
            elevation={0}
            sx={{
              width: "100%",
              maxWidth: 560,
              bgcolor: "#FFFFFF !important",
              backgroundImage: "none !important",
              backdropFilter: "none !important",
              color: "#1F2937 !important",
              p: 4,
              borderRadius: 1,
              boxShadow: "0 12px 34px rgba(1, 20, 37, 0.26)",
              border: "1px solid #CBD5E1",
              transform: `scale(${zoom})`,
              transformOrigin: "top center",
              transition: "transform 180ms ease",
              position: "relative",
              fontFamily: '"Georgia", "Times New Roman", serif',
            }}
          >
            {/* Postal stamp */}
            <Box
              sx={{
                position: "absolute",
                top: 22,
                right: 22,
                border: "2px solid #991B1B",
                color: "#991B1B",
                px: 1.5,
                py: 0.75,
                borderRadius: 1,
                transform: "rotate(-6deg)",
                textAlign: "center",
                fontFamily: '"Segoe UI", Arial, sans-serif',
                opacity: 0.85,
              }}
            >
              <Stack direction="row" alignItems="center" gap={0.5} justifyContent="center">
                <MarkEmailReadOutlinedIcon sx={{ fontSize: 13 }} />
                <Typography variant="caption" fontWeight={800} sx={{ letterSpacing: 1 }}>
                  RECEIVED BY POST
                </Typography>
              </Stack>
              <Typography variant="caption" display="block" fontSize="0.65rem" fontWeight={700}>
                {quotation.receivedDate || "2026-12-19"}
              </Typography>
              {quotation.envelopeRef && (
                <Typography variant="caption" display="block" fontSize="0.62rem">
                  {quotation.envelopeRef}
                </Typography>
              )}
            </Box>

            <Typography
              variant="h6"
              sx={{ fontWeight: 800, color: "#011425", pr: 18, fontFamily: "inherit" }}
            >
              {quotation.supplierName}
            </Typography>
            <Typography variant="caption" sx={{ color: "#475569", display: "block", mb: 2 }}>
              Official Sealed Commercial Quotation · Submitted to Uva Wellassa University
            </Typography>

            <Divider sx={{ borderColor: "#94A3B8", mb: 2 }} />

            <Stack direction="row" justifyContent="space-between" mb={2.5} gap={2}>
              <Box>
                <Typography variant="caption" sx={{ color: "#64748B", display: "block" }}>
                  TO:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "#111827" }}>
                  Procurement Division
                </Typography>
                <Typography variant="caption" sx={{ color: "#334155", display: "block" }}>
                  Uva Wellassa University of Sri Lanka
                </Typography>
              </Box>
              <Box textAlign="right">
                <Typography variant="caption" sx={{ color: "#64748B", display: "block" }}>
                  REQUEST REF:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 700, color: "#111827" }}>
                  {request.reference}
                </Typography>
                <Typography variant="caption" sx={{ color: "#334155", display: "block" }}>
                  Date: {quotation.receivedDate || "2026-12-19"}
                </Typography>
              </Box>
            </Stack>

            <Typography variant="body2" sx={{ mb: 2, color: "#1F2937" }}>
              Dear Sir / Madam,
              <br />
              We are pleased to submit our quotation for{" "}
              <strong>{request.title}</strong> as detailed below:
            </Typography>

            <Table
              size="small"
              sx={{
                mb: 2.5,
                border: "1px solid #CBD5E1",
                "& .MuiTableCell-root": {
                  color: "#111827 !important",
                  borderColor: "#CBD5E1",
                  padding: "8px 10px",
                  fontFamily: '"Segoe UI", Arial, sans-serif',
                  fontSize: "0.78rem",
                },
                "& .MuiTableCell-head": {
                  bgcolor: "#F1F5F9",
                  fontWeight: 700,
                },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell>Description / Specifications</TableCell>
                  <TableCell align="right">Qty</TableCell>
                  <TableCell align="right">Unit Price</TableCell>
                  <TableCell align="right">Total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>
                    {quotation.specifications || request.items[0]?.specifications || request.title}
                  </TableCell>
                  <TableCell align="right">{qty}</TableCell>
                  <TableCell align="right">{formatCurrency(unitPrice)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    {formatCurrency(quotation.amount)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>

            <Box
              sx={{
                p: 1.5,
                bgcolor: "#F8FAFC",
                border: "1px solid #E2E8F0",
                borderRadius: 1,
                mb: 3,
                fontFamily: '"Segoe UI", Arial, sans-serif',
              }}
            >
              <Typography variant="caption" display="block" sx={{ color: "#1F2937" }}>
                <strong>Warranty:</strong> {warrantyYears} ({quotation.warrantyMonths} months) manufacturer warranty
              </Typography>
              <Typography variant="caption" display="block" sx={{ color: "#1F2937" }}>
                <strong>Quotation Validity:</strong> {quotation.validityDays ?? 30} days from date of receipt
              </Typography>
              <Typography variant="caption" display="block" sx={{ color: "#1F2937" }}>
                <strong>Delivery Lead Time:</strong> {quotation.leadTimeDays} days upon Purchase Order
              </Typography>
            </Box>

            <Stack direction="row" justifyContent="space-between" alignItems="flex-end" mt={4}>
              <Box>
                <Box
                  sx={{
                    width: 140,
                    borderBottom: "1px solid #334155",
                    mb: 0.5,
                  }}
                />
                <Typography variant="caption" sx={{ color: "#475569" }}>
                  Authorized Signatory &amp; Company Seal
                </Typography>
              </Box>
              <Button
                size="small"
                variant="text"
                sx={{ fontSize: "0.68rem", color: "#64748B", textTransform: "none" }}
                disabled
              >
                Sample scanned preview
              </Button>
            </Stack>
          </Paper>
        )}
      </Box>
    </Box>
  );
}
