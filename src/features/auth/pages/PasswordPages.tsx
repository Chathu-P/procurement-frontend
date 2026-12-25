import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  alpha,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import { isAxiosError } from "axios";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { PasswordStrengthIndicator } from "../../../shared/components/PasswordStrengthIndicator";
import { activateAccount, resetPassword } from "../api/authService";
import { AuthSplitLayout, authFieldSx } from "../components/AuthSplitLayout";

export function SetPasswordPage() {
  const location = useLocation();
  const isReset = location.pathname.includes("reset-password");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const queryToken = new URLSearchParams(location.search).get("token");
  const hashToken = new URLSearchParams(location.hash.slice(1)).get("token");
  const token = queryToken || hashToken;

  if (!token) {
    return (
      <AuthSplitLayout
        title={isReset ? "Reset password" : "Activate account"}
        subtitle="Verify your link to continue"
      >
        <Alert
          severity="error"
          sx={{
            mb: 3,
            borderRadius: "6px",
            fontSize: "0.875rem",
            lineHeight: 1.5,
          }}
        >
          This {isReset ? "password reset" : "setup"} link is invalid or
          missing.
        </Alert>
        <Button
          component={RouterLink}
          to="/login"
          variant="contained"
          fullWidth
          size="large"
          sx={{
            py: 1.4,
            borderRadius: "6px",
            fontSize: "0.9375rem",
            fontWeight: 600,
            textTransform: "none",
          }}
        >
          Return to sign in
        </Button>
      </AuthSplitLayout>
    );
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 12) {
      setError("Password must be at least 12 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const responseMessage = isReset
        ? await resetPassword(token, password)
        : await activateAccount(token, password);
      setMessage(
        responseMessage || "Your password has been set. You can now sign in.",
      );
    } catch (err) {
      if (isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Unable to update password. The link may have expired.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      title={isReset ? "Choose a new password" : "Set your password"}
      subtitle="Choose a strong password for your university procurement account"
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

      {message ? (
        <Stack spacing={2.5}>
          <Alert
            severity="success"
            sx={{
              borderRadius: "6px",
              fontSize: "0.875rem",
              lineHeight: 1.5,
            }}
          >
            {message}
          </Alert>
          <Button
            component={RouterLink}
            to="/login"
            variant="contained"
            fullWidth
            size="large"
            sx={{
              py: 1.4,
              borderRadius: "6px",
              fontSize: "0.9375rem",
              fontWeight: 600,
              textTransform: "none",
            }}
          >
            Continue to sign in
          </Button>
        </Stack>
      ) : (
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="New password"
            type={showPassword ? "text" : "password"}
            fullWidth
            margin="normal"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            helperText="Minimum 12 characters"
            autoComplete="new-password"
            sx={authFieldSx}
            slotProps={{
              inputLabel: { shrink: true },
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? "Hide password" : "Show password"}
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
          <PasswordStrengthIndicator password={password} />
          <TextField
            label="Confirm password"
            type={showPassword ? "text" : "password"}
            fullWidth
            margin="normal"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            autoComplete="new-password"
            sx={{ ...authFieldSx, mt: 2 }}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            startIcon={!loading ? <LockResetOutlinedIcon /> : undefined}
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
            ) : isReset ? (
              "Reset password"
            ) : (
              "Activate account"
            )}
          </Button>
          <Button
            component={RouterLink}
            to="/login"
            variant="text"
            fullWidth
            startIcon={<ArrowBackIcon />}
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
            Back to sign in
          </Button>
        </Box>
      )}
    </AuthSplitLayout>
  );
}
