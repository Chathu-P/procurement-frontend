import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Link,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import AutoFixHighOutlinedIcon from "@mui/icons-material/AutoFixHighOutlined";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { apiClient } from "../../../../shared/api/axiosClient";
import {
  createUserSchema,
  type CreateUserInput,
} from "../schemas/createUserSchema";
import { PasswordStrengthIndicator } from "../../../../shared/components/PasswordStrengthIndicator";
import { useToast } from "../../../../shared/context/useToast";
import { useConfirm } from "../../../../shared/context/useConfirm";
import {
  PERMISSION_CATALOG,
  ROLE_TEMPLATES,
} from "../../../../shared/utils/permissions";

function generateStrongPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%&*";
  const all = upper + lower + digits + symbols;
  const pick = (pool: string) =>
    pool[Math.floor(Math.random() * pool.length)] ?? "A";
  const chars = [
    pick(upper),
    pick(lower),
    pick(digits),
    pick(symbols),
    ...Array.from({ length: 10 }, () => pick(all)),
  ];
  return chars.sort(() => Math.random() - 0.5).join("");
}

export function CreateUserPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [template, setTemplate] = useState("");
  const [success, setSuccess] = useState("");
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { permissionIds: [], department: "Engineering" },
  });

  const selected = useWatch({ control, name: "permissionIds" }) ?? [];
  const initialPassword = useWatch({ control, name: "initialPassword" }) ?? "";
  const templateOptions = useMemo(
    () => ROLE_TEMPLATES.map((item) => item.name),
    [],
  );

  useEffect(() => {
    const initialTemplate = searchParams.get("template");
    if (!initialTemplate) return;
    const match = ROLE_TEMPLATES.find((t) => t.name === initialTemplate);
    if (match) {
      setTemplate(match.name);
      setValue("permissionIds", [...match.permissions]);
    }
  }, [searchParams, setValue]);

  const chooseTemplate = (value: string) => {
    setTemplate(value);
    const match = ROLE_TEMPLATES.find((t) => t.name === value);
    setValue("permissionIds", [...(match?.permissions ?? [])]);
  };

  const togglePermission = (code: string) => {
    setValue(
      "permissionIds",
      selected.includes(code)
        ? selected.filter((item) => item !== code)
        : [...selected, code],
    );
  };

  const handleGeneratePassword = () => {
    const generated = generateStrongPassword();
    setValue("initialPassword", generated, { shouldValidate: true });
    setValue("confirmInitialPassword", generated, { shouldValidate: true });
    setShowPassword(true);
    showToast("Generated strong temporary password", "info");
  };

  const onSubmit = async (values: CreateUserInput) => {
    const ok = await confirm({
      title: "Create user account?",
      message: `Create account for ${values.fullName} (${values.email}) with ${values.permissionIds.length} assigned permission(s)?`,
      confirmLabel: "Create user",
    });
    if (!ok) return;
    setServerError("");
    setSuccess("");
    try {
      await apiClient.post("/admin/users", {
        fullName: values.fullName,
        email: values.email,
        employeeNumber: values.employeeNumber,
        designation: values.designation,
        department: values.department,
        phone: values.phone,
        permissionIds: values.permissionIds,
        initialPassword: values.initialPassword,
        mustChangePassword: true,
      });
      reset({ permissionIds: [], department: "Engineering" });
      setTemplate("");
      const message =
        "User created with a temporary password. They must change it at first login.";
      setSuccess(message);
      showToast("User account created", "success");
    } catch {
      setServerError("Unable to create the user.");
    }
  };

  const adminPermissions = PERMISSION_CATALOG.filter(
    (p) => p.category === "Administration",
  );
  const workflowPermissions = PERMISSION_CATALOG.filter(
    (p) => p.category === "Procurement Workflow",
  );

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 1.5 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">
          Dashboard
        </Link>
        <Link
          component={RouterLink}
          to="/admin/users"
          underline="hover"
          color="inherit"
        >
          Users
        </Link>
        <Typography color="text.primary" fontWeight={600}>
          Create user
        </Typography>
      </Breadcrumbs>

      <Typography variant="h4" component="h1" mb={0.5}>
        Create user
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={2.5}>
        Provision a new institutional account and assign direct permissions.
      </Typography>

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => navigate("/admin/users")}
            >
              View users
            </Button>
          }
        >
          {success}
        </Alert>
      )}
      {serverError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {serverError}
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Typography variant="h6" mb={2}>
            Staff identity
          </Typography>
          <Stack direction={{ xs: "column", md: "row" }} gap={2}>
            <TextField
              {...register("fullName")}
              label="Full name"
              fullWidth
              error={Boolean(errors.fullName)}
              helperText={errors.fullName?.message}
            />
            <TextField
              {...register("email")}
              label="Institutional email"
              type="email"
              fullWidth
              error={Boolean(errors.email)}
              helperText={errors.email?.message}
            />
          </Stack>
          <Stack direction={{ xs: "column", md: "row" }} gap={2} mt={2}>
            <TextField
              {...register("employeeNumber")}
              label="Employee number"
              fullWidth
              error={Boolean(errors.employeeNumber)}
              helperText={errors.employeeNumber?.message}
            />
            <TextField
              {...register("designation")}
              label="Designation"
              fullWidth
              error={Boolean(errors.designation)}
              helperText={errors.designation?.message}
            />
          </Stack>
          <Stack direction={{ xs: "column", md: "row" }} gap={2} mt={2}>
            <TextField
              {...register("department")}
              select
              label="Department"
              defaultValue="Engineering"
              fullWidth
              error={Boolean(errors.department)}
              helperText={errors.department?.message}
            >
              <MenuItem value="Engineering">Engineering</MenuItem>
              <MenuItem value="Finance">Finance</MenuItem>
              <MenuItem value="Science">Science</MenuItem>
              <MenuItem value="Procurement">Procurement</MenuItem>
              <MenuItem value="Administration">Administration</MenuItem>
            </TextField>
            <TextField {...register("phone")} label="Phone" fullWidth />
          </Stack>

          <Divider sx={{ my: 3 }} />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ sm: "center" }}
            gap={1}
            mb={1}
          >
            <Box>
              <Typography variant="h6">Temporary password</Typography>
              <Typography variant="body2" color="text.secondary">
                The user will be asked to change this password after signing in.
              </Typography>
            </Box>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AutoFixHighOutlinedIcon />}
              onClick={handleGeneratePassword}
            >
              Generate strong password
            </Button>
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} gap={2} mt={1.5}>
            <TextField
              {...register("initialPassword")}
              label="Temporary password"
              type={showPassword ? "text" : "password"}
              fullWidth
              autoComplete="new-password"
              error={Boolean(errors.initialPassword)}
              helperText={errors.initialPassword?.message}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? (
                          <VisibilityOffOutlinedIcon fontSize="small" />
                        ) : (
                          <VisibilityOutlinedIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              {...register("confirmInitialPassword")}
              label="Confirm temporary password"
              type={showPassword ? "text" : "password"}
              fullWidth
              autoComplete="new-password"
              error={Boolean(errors.confirmInitialPassword)}
              helperText={errors.confirmInitialPassword?.message}
            />
          </Stack>
          <PasswordStrengthIndicator password={initialPassword} />

          <Divider sx={{ my: 3 }} />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ sm: "center" }}
            gap={2}
            mb={2}
          >
            <Box>
              <Stack direction="row" alignItems="center" gap={1}>
                <Typography variant="h6">Permissions</Typography>
                <Chip
                  size="small"
                  label={`${selected.length} selected`}
                  color={selected.length ? "primary" : "default"}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Pre-select from a template or toggle individual permissions directly.
              </Typography>
            </Box>
            {selected.length > 0 && (
              <Button
                size="small"
                onClick={() => {
                  setTemplate("");
                  setValue("permissionIds", []);
                }}
              >
                Clear selection
              </Button>
            )}
          </Stack>

          <TextField
            select
            label="Start from a role template (optional)"
            value={template}
            onChange={(event) => chooseTemplate(event.target.value)}
            fullWidth
            sx={{ mb: 2.5 }}
          >
            {templateOptions.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>

          <Typography variant="subtitle2" color="text.secondary" mb={1}>
            Administration
          </Typography>
          <Grid container spacing={1} mb={2}>
            {adminPermissions.map((perm) => (
              <Grid key={perm.code} size={{ xs: 12, sm: 6, md: 4 }}>
                <Tooltip title={perm.description} arrow>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={selected.includes(perm.code)}
                        onChange={() => togglePermission(perm.code)}
                      />
                    }
                    label={perm.label}
                  />
                </Tooltip>
              </Grid>
            ))}
          </Grid>

          <Typography variant="subtitle2" color="text.secondary" mb={1}>
            Procurement workflow
          </Typography>
          <Grid container spacing={1}>
            {workflowPermissions.map((perm) => (
              <Grid key={perm.code} size={{ xs: 12, sm: 6, md: 4 }}>
                <Tooltip title={perm.description} arrow>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={selected.includes(perm.code)}
                        onChange={() => togglePermission(perm.code)}
                      />
                    }
                    label={perm.label}
                  />
                </Tooltip>
              </Grid>
            ))}
          </Grid>

          <Stack direction="row" gap={1.5} mt={3}>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create user"}
            </Button>
            <Button variant="outlined" onClick={() => navigate("/admin/users")}>
              Cancel
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
