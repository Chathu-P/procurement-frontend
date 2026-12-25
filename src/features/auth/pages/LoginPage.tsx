import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  alpha,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import LoginIcon from "@mui/icons-material/Login";
import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { loginUser, type LoginCredentials } from "../api/authService";
import { AuthSplitLayout, authFieldSx } from "../components/AuthSplitLayout";
import { useAuth } from "../context/useAuth";
import { useToast } from "../../../shared/context/useToast";

export function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const onSubmit = async (values: LoginCredentials) => {
    setLoading(true);
    setError("");
    try {
      const result = await loginUser(values);
      login(result);
      showToast(`Welcome back, ${result.user.fullName}`, "success");
      navigate("/");
    } catch (err) {
      if (isAxiosError<{ message?: string }>(err)) {
        if (err.response?.status === 423) {
          setError(
            "This account is locked. Please contact your system administrator.",
          );
        } else {
          setError(
            err.response?.data?.message ||
              "Unable to sign in. Check your email and password.",
          );
        }
      } else {
        setError("Unable to sign in. Check your email and password.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Welcome back"
      subtitle="Sign in with your institutional credentials to continue"
    >
      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 2.5,
            borderRadius: "6px",
            fontSize: "0.875rem",
            lineHeight: 1.5,
          }}
        >
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          {...register("email", { required: "Email is required" })}
          label="Institutional email"
          type="email"
          fullWidth
          margin="normal"
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
          autoComplete="username"
          sx={authFieldSx}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          {...register("password", {
            required: "Password is required",
          })}
          label="Password"
          type={showPassword ? "text" : "password"}
          fullWidth
          margin="normal"
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
          autoComplete="current-password"
          sx={authFieldSx}
          slotProps={{
            inputLabel: { shrink: true },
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
                    sx={{ color: "text.secondary" }}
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
        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={loading}
          startIcon={!loading ? <LoginIcon /> : undefined}
          sx={{
            mt: 3,
            py: 1.4,
            borderRadius: "6px",
            fontSize: "0.9375rem",
            fontWeight: 600,
            textTransform: "none",
          }}
        >
          {loading ? (
            <CircularProgress size={22} color="inherit" />
          ) : (
            "Sign in"
          )}
        </Button>
        <Button
          component={RouterLink}
          to="/forgot-password"
          variant="text"
          fullWidth
          sx={{
            mt: 1.25,
            py: 1,
            fontSize: "0.875rem",
            fontWeight: 500,
            textTransform: "none",
            color: "#1F4959",
            borderRadius: "6px",
            "&:hover": {
              bgcolor: alpha("#1F4959", 0.06),
              textDecoration: "underline",
              textUnderlineOffset: "3px",
            },
          }}
        >
          Forgot password?
        </Button>
      </Box>
    </AuthSplitLayout>
  );
}
