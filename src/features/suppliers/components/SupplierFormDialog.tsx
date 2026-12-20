import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import { useConfirm } from "../../../shared/context/useConfirm";
import type {
  CreateSupplierPayload,
  SupplierRecord,
} from "../types/supplier";

const SUPPLIER_CATEGORIES = [
  "IT & Computing",
  "Networking",
  "Audio Visual",
  "Laboratory & Workshop",
  "Safety Equipment",
  "Electrical & Power",
  "Furniture & Fixtures",
  "General Supplies",
] as const;

interface SupplierFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (payload: CreateSupplierPayload) => Promise<SupplierRecord | void>;
  initialSupplier?: SupplierRecord | null;
}

function SupplierFormBody({
  onClose,
  onSave,
  initialSupplier,
}: Omit<SupplierFormDialogProps, "open">) {
  const { confirm } = useConfirm();
  const [companyName, setCompanyName] = useState(
    initialSupplier?.companyName ?? "",
  );
  const [businessRegNo, setBusinessRegNo] = useState(
    initialSupplier?.businessRegNo ?? "",
  );
  const [category, setCategory] = useState(
    initialSupplier?.category ?? "IT & Computing",
  );
  const [contactPerson, setContactPerson] = useState(
    initialSupplier?.contactPerson ?? "",
  );
  const [email, setEmail] = useState(initialSupplier?.email ?? "");
  const [phone, setPhone] = useState(initialSupplier?.phone ?? "");
  const [address, setAddress] = useState(initialSupplier?.address ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!companyName.trim()) {
      setError("Supplier company name is required.");
      return;
    }
    if (!businessRegNo.trim()) {
      setError("Business registration number is required.");
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid supplier contact email address.");
      return;
    }
    const ok = await confirm({
      title: initialSupplier ? "Save supplier changes?" : "Add new supplier?",
      message: initialSupplier
        ? `Save updated vendor details for ${companyName.trim()}?`
        : `Register ${companyName.trim()} (${businessRegNo.trim()}) in the supplier directory?`,
      confirmLabel: initialSupplier ? "Save supplier" : "Add supplier",
    });
    if (!ok) return;
    setError("");
    setSaving(true);
    try {
      await onSave({
        companyName: companyName.trim(),
        businessRegNo: businessRegNo.trim(),
        category,
        contactPerson: contactPerson.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      onClose();
    } catch {
      setError("Unable to save supplier record. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <DialogContent dividers sx={{ p: 3 }}>
        <Alert severity="info" sx={{ mb: 2.5 }}>
          Suppliers are stored strictly as vendor directory records for quotation
          processing — <strong>no supplier user role or login account</strong> is
          created.
        </Alert>
        {error && (
          <Alert severity="error" sx={{ mb: 2.5 }}>
            {error}
          </Alert>
        )}
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, sm: 8 }}>
            <TextField
              label="Supplier / company name"
              required
              fullWidth
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., ABC Technologies (Pvt) Ltd"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              label="Business reg. no."
              required
              fullWidth
              value={businessRegNo}
              onChange={(e) => setBusinessRegNo(e.target.value)}
              placeholder="e.g., PV-44821"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select
              label="Supply category"
              fullWidth
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {SUPPLIER_CATEGORIES.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Contact person"
              fullWidth
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="e.g., Ruwan Bandara"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Contact email"
              type="email"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sales@supplier.lk"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Phone number"
              fullWidth
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+94 11 234 5678"
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label="Postal address"
              fullWidth
              multiline
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address, city"
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={saving}>
          {saving
            ? "Saving..."
            : initialSupplier
              ? "Save supplier"
              : "Add supplier"}
        </Button>
      </DialogActions>
    </Box>
  );
}

export function SupplierFormDialog({
  open,
  onClose,
  onSave,
  initialSupplier,
}: SupplierFormDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
        <BusinessOutlinedIcon color="primary" />
        <Box>
          <Typography variant="h6" component="span">
            {initialSupplier ? "Edit supplier details" : "Add new supplier"}
          </Typography>
        </Box>
      </DialogTitle>
      {open && (
        <SupplierFormBody
          key={initialSupplier?.id ?? "new-supplier"}
          onClose={onClose}
          onSave={onSave}
          initialSupplier={initialSupplier}
        />
      )}
    </Dialog>
  );
}
