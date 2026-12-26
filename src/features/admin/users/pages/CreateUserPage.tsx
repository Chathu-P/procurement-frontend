import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Link,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import {
  createUser,
  fetchDepartments,
  fetchPermissions,
  fetchRoles,
} from "../api/userService";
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
    data: departments = [],
    isLoading: loadingDepartments,
    isError: departmentsError,
  } = useQuery({
    queryKey: ["backend", "departments"],
    queryFn: fetchDepartments,
  });

  const {
    data: roles = [],
    isLoading: loadingRoles,
    isError: rolesError,
  } = useQuery({
    queryKey: ["backend", "roles"],
    queryFn: fetchRoles,
  });

  const {
    data: permissions = [],
    isLoading: loadingPermissions,
    isError: permissionsError,
  } = useQuery({
    queryKey: ["backend", "permissions"],
    queryFn: fetchPermissions,
  });

  const permissionIdByCode = useMemo(
    () => new Map(permissions.map((p) => [p.code, p.id])),
    [permissions],
  );

  const permissionCodeById = useMemo(
    () => new Map(permissions.map((p) => [p.id, p.code])),
    [permissions],
  );

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { permissionIds: [], department: "" },
  });

  const selected = useWatch({ control, name: "permissionIds" }) ?? [];
  const role = useWatch({ control, name: "role" });
  const department = useWatch({ control, name: "department" });
  const appliedTemplateRef = useRef<string | null>(null);

  useEffect(() => {
    const firstDepartment = departments[0];
    if (!department && firstDepartment) {
      setValue("department", String(firstDepartment.id));
    }
  }, [department, departments, setValue]);

  const getRolePermissionCodes = (roleCode: RoleCode): string[] => {
    const backendRole = roles.find((r) => r.code === roleCode);
    if (backendRole && permissions.length > 0) {
      const codes = backendRole.permissionIds
        .map((id) => permissionCodeById.get(id))
        .filter((code): code is string => Boolean(code));
      if (codes.length > 0) return codes;
    }
    return [...ROLE_TEMPLATE_MAP[roleCode].permissions];
  };

  // A role is a template: choosing it pre-fills its permissions, which the
  // administrator can still adjust one by one.
  const chooseRole = (value: RoleCode) => {
    setValue("role", value, { shouldValidate: true });
    setValue("permissionIds", getRolePermissionCodes(value), {
      shouldValidate: true,
    });
  };

  useEffect(() => {
    const initialRole = searchParams.get("template");
    if (
      !isRoleCode(initialRole) ||
      loadingRoles ||
      loadingPermissions ||
      appliedTemplateRef.current === initialRole
    ) {
      return;
    }
    appliedTemplateRef.current = initialRole;
    setValue("role", initialRole, { shouldValidate: true });
    setValue("permissionIds", getRolePermissionCodes(initialRole), {
      shouldValidate: true,
    });
  }, [loadingPermissions, loadingRoles, searchParams, setValue]);

  const togglePermission = (code: string) => {
    setValue(
      "permissionIds",
      selected.includes(code)
        ? selected.filter((item) => item !== code)
        : [...selected, code],
      { shouldValidate: true },
    );
  };

  const onSubmit = async (values: CreateUserInput) => {
    const roleRecord = roles.find((r) => r.code === values.role);
    if (!roleRecord) {
      setServerError("Selected role could not be resolved from the backend.");
      return;
    }

    const numericPermissionIds = values.permissionIds
      .map((code) => permissionIdByCode.get(code))
      .filter((id): id is number => typeof id === "number");

    if (numericPermissionIds.length === 0) {
      setServerError("Select at least one valid permission.");
      return;
    }

    const ok = await confirm({
      title: "Create user account?",
      message: `Create account for ${values.fullName} (${values.email}) as ${ROLE_TEMPLATE_MAP[values.role].label} with ${numericPermissionIds.length} assigned permission(s)? A password setup link will be emailed to the user.`,
      confirmLabel: "Create user",
    });
    if (!ok) return;
    setServerError("");
    setSuccess("");
    try {
      await createUser({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        employeeNo: values.employeeNumber.trim(),
        designation: values.designation.trim(),
        departmentId: Number(values.department),
        phone: values.phone.trim(),
        roleId: roleRecord.id,
        permissionIds: numericPermissionIds,
      });
      reset({
        permissionIds: [],
        department: departments[0] ? String(departments[0].id) : "",
      });
      setSuccess(
        `User created. A password setup link has been emailed to ${values.email}.`,
      );
      showToast("User account created", "success");
    } catch (err) {
      if (isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setServerError(err.response.data.message);
      } else {
        setServerError("Unable to create the user.");
      }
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
      {(departmentsError || rolesError || permissionsError) && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          Unable to load departments, roles, or permissions from the backend.
        </Alert>
      )}

      <Paper variant="outlined" sx={{ p: 3 }}>
        {loadingDepartments || loadingRoles || loadingPermissions ? (
          <Stack direction="row" alignItems="center" gap={1.5} py={4} justifyContent="center">
            <CircularProgress size={22} />
            <Typography variant="body2" color="text.secondary">
              Loading departments, roles, and permissions...
            </Typography>
          </Stack>
        ) : (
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
              select
              label="Department"
              value={department ?? ""}
              onChange={(event) =>
                setValue("department", event.target.value, { shouldValidate: true })
              }
              fullWidth
              error={Boolean(errors.department)}
              helperText={errors.department?.message}
            >
              {departments.map((dept) => (
                <MenuItem key={dept.id} value={String(dept.id)}>
                  {dept.name} ({dept.code})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              {...register("phone")}
              label="Phone"
              fullWidth
              error={Boolean(errors.phone)}
              helperText={errors.phone?.message}
            />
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
          {errors.permissionIds?.message && (
            <Typography variant="caption" color="error" display="block" mt={1}>
              {errors.permissionIds.message}
            </Typography>
          )}

          <Stack direction="row" gap={1.5} mt={3}>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create user"}
            </Button>
            <Button variant="outlined" onClick={() => navigate("/admin/users")}>
              Cancel
            </Button>
          </Stack>
        </Box>
        )}
      </Paper>
    </Box>
  );
}
