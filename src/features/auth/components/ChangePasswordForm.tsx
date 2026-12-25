import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { changePassword } from "../api/authService";
import { useAuth } from "../context/useAuth";
import { PasswordStrengthIndicator } from "../../../shared/components/PasswordStrengthIndicator";
import { useToast } from "../../../shared/context/useToast";
import { useConfirm } from "../../../shared/context/useConfirm";

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(12, "Password must be at least 12 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((value) => value.newPassword !== value.currentPassword, {
    path: ["newPassword"],
    message: "New password must be different from your current password",
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

interface ChangePasswordFormProps {
  onSuccess?: () => void;
}

export function ChangePasswordForm({ onSuccess }: ChangePasswordFormProps = {}) {
  const [serverError, setServerError] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [currentReadOnly, setCurrentReadOnly] = useState(true);
  const { showToast } = useToast();
  const { confirm } = useConfirm();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
  });
  const newPassword = useWatch({ control, name: "newPassword" }) ?? "";

  const submit = async ({
    currentPassword,
    newPassword: nextPassword,
  }: ChangePasswordValues) => {
    const ok = await confirm({
      title: "Update password?",
      message: "Are you sure you want to update your account password?",
      confirmLabel: "Update password",
    });
    if (!ok) return;
    setServerError("");
    try {
      await changePassword(currentPassword, nextPassword);
      reset();
      onSuccess?.();
      await logout();
      showToast("Password updated. Please sign in with your new password.", "success");
      navigate("/login", { replace: true });
    } catch (err) {
      if (isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setServerError(err.response.data.message);
      } else {
        setServerError(
          "Unable to update your password. Check your current password and try again.",
        );
      }
    }
  };

  return (
    <Stack
      component="form"
      onSubmit={handleSubmit(submit)}
      noValidate
      autoComplete="off"
      spacing={2}
    >
      {serverError && <Alert severity="error">{serverError}</Alert>}
      <TextField
        {...register("currentPassword")}
        label="Current password"
        type={showCurrent ? "text" : "password"}
        autoComplete="new-password"
        error={Boolean(errors.currentPassword)}
        helperText={errors.currentPassword?.message}
        slotProps={{
          htmlInput: {
            readOnly: currentReadOnly,
            onFocus: () => setCurrentReadOnly(false),
          },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label={showCurrent ? "Hide current password" : "Show current password"}
                  onClick={() => setShowCurrent((v) => !v)}
                  edge="end"
                  size="small"
                >
                  {showCurrent ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      <TextField
        {...register("newPassword")}
        label="New password"
        type={showNew ? "text" : "password"}
        autoComplete="new-password"
        error={Boolean(errors.newPassword)}
        helperText={errors.newPassword?.message}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label={showNew ? "Hide new password" : "Show new password"}
                  onClick={() => setShowNew((v) => !v)}
                  edge="end"
                  size="small"
                >
                  {showNew ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      <PasswordStrengthIndicator password={newPassword} />
      <TextField
        {...register("confirmPassword")}
        label="Confirm new password"
        type={showConfirm ? "text" : "password"}
        autoComplete="new-password"
        error={Boolean(errors.confirmPassword)}
        helperText={errors.confirmPassword?.message}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                  onClick={() => setShowConfirm((v) => !v)}
                  edge="end"
                  size="small"
                >
                  {showConfirm ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      <Button type="submit" variant="contained" disabled={isSubmitting}>
        {isSubmitting ? "Updating..." : "Update password"}
      </Button>
    </Stack>
  );
}
