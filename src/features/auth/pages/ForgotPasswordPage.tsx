import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  TextField,
  alpha,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import { isAxiosError } from "axios";
import { Link as RouterLink } from "react-router-dom";
import { requestPasswordReset } from "../api/authService";
import { AuthSplitLayout, authFieldSx } from "../components/AuthSplitLayout";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sentMessage, setSentMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a valid institutional email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const message = await requestPasswordReset(trimmedEmail);
      setSentMessage(
        message ||
          "If the email is registered, a password reset link has been sent.",
      );
    } catch (err) {
      if (isAxiosError<{ message?: string }>(err) && err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Unable to submit request right now. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthSplitLayout
      title="Reset password"
      subtitle="Enter your institutional email and we will send password reset instructions"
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

      {sentMessage ? (
        <Stack spacing={2.5}>
          <Alert
            severity="success"
            icon={<MarkEmailReadOutlinedIcon />}
            sx={{
              borderRadius: "6px",
              fontSize: "0.875rem",
              lineHeight: 1.5,
            }}
          >
            {sentMessage}
          </Alert>
          <Button
            variant="outlined"
            fullWidth
            size="large"
            onClick={() => {
              setSentMessage("");
              setEmail("");
            }}
            sx={{
              py: 1.35,
              borderRadius: "6px",
              fontSize: "0.9375rem",
              fontWeight: 600,
              textTransform: "none",
            }}
          >
            Try another email
          </Button>
        </Stack>
      ) : (
        <Box component="form" onSubmit={submit} noValidate>
          <TextField
            label="Institutional email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            fullWidth
            margin="normal"
            autoComplete="username"
            autoFocus
            sx={authFieldSx}
            slotProps={{ inputLabel: { shrink: true } }}
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            startIcon={!loading ? <SendOutlinedIcon /> : undefined}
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
              "Send reset instructions"
            )}
          </Button>
        </Box>
      )}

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
    </AuthSplitLayout>
  );
}
