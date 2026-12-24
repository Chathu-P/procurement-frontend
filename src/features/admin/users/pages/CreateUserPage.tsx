import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Divider,
  Link,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import { apiClient } from "../../../../shared/api/axiosClient";
import {
  createUserSchema,
  type CreateUserInput,
} from "../schemas/createUserSchema";
import { useToast } from "../../../../shared/context/useToast";
import { useConfirm } from "../../../../shared/context/useConfirm";
import type { RoleCode } from "../../../../shared/types/auth";
import {
  ROLE_TEMPLATES,
  ROLE_TEMPLATE_MAP,
  isRoleCode,
} from "../../../../shared/utils/permissions";
import { PermissionChecklist } from "../components/PermissionChecklist";

export function CreateUserPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [success, setSuccess] = useState("");
  const [serverError, setServerError] = useState("");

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
  const role = useWatch({ control, name: "role" });

  // A role is a template: choosing it pre-fills its permissions, which the
  // administrator can still adjust one by one.
  const chooseRole = (value: RoleCode) => {
    setValue("role", value, { shouldValidate: true });
    setValue("permissionIds", [...ROLE_TEMPLATE_MAP[value].permissions]);
  };

  useEffect(() => {
    const initialRole = searchParams.get("template");
    if (!isRoleCode(initialRole)) return;
    setValue("role", initialRole);
    setValue("permissionIds", [...ROLE_TEMPLATE_MAP[initialRole].permissions]);
  }, [searchParams, setValue]);

  const togglePermission = (code: string) => {
    setValue(
      "permissionIds",
      selected.includes(code)
        ? selected.filter((item) => item !== code)
        : [...selected, code],
    );
  };

  const onSubmit = async (values: CreateUserInput) => {
    const ok = await confirm({
      title: "Create user account?",
      message: `Create account for ${values.fullName} (${values.email}) as ${ROLE_TEMPLATE_MAP[values.role].label} with ${values.permissionIds.length} assigned permission(s)? A password setup link will be emailed to the user.`,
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
        role: values.role,
        permissionIds: values.permissionIds,
      });
      reset({ permissionIds: [], department: "Engineering" });
      setSuccess(
        `User created. A password setup link has been emailed to ${values.email}.`,
      );
      showToast("User account created", "success");
    } catch {
      setServerError("Unable to create the user.");
    }
  };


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
            gap={2}
            mb={2}
          >
            <Box>
              <Stack direction="row" alignItems="center" gap={1}>
                <Typography variant="h6">Role and permissions</Typography>
                <Chip
                  size="small"
                  label={`${selected.length} selected`}
                  color={selected.length ? "primary" : "default"}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Choosing a role pre-fills its permissions. You can still add or remove
                single permissions.
              </Typography>
            </Box>
            {selected.length > 0 && (
              <Button
                size="small"
                onClick={() => setValue("permissionIds", [])}
              >
                Clear selection
              </Button>
            )}
          </Stack>

          <TextField
            select
            label="Role"
            value={role ?? ""}
            onChange={(event) => {
              if (isRoleCode(event.target.value)) chooseRole(event.target.value);
            }}
            error={Boolean(errors.role)}
            helperText={
              errors.role?.message ??
              (role ? ROLE_TEMPLATE_MAP[role].description : undefined)
            }
            fullWidth
            sx={{ mb: 2.5 }}
          >
            {ROLE_TEMPLATES.map((option) => (
              <MenuItem key={option.name} value={option.name}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <PermissionChecklist selected={selected} onToggle={togglePermission} />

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
