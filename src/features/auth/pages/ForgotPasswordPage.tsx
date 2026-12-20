import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import { Link as RouterLink } from "react-router-dom";
import { apiClient } from "../../../shared/api/axiosClient";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid institutional email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await apiClient.post("/auth/forgot-password", { email: email.trim() });
      setSent(true);
    } catch {
      setError("Unable to submit request right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <Paper elevation={2} sx={{ p: 4, width: "100%" }}>
        <Typography variant="h5" mb={1}>
          Forgot password
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Enter your institutional email and we will send password reset instructions.
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {sent ? (
          <Stack spacing={2}>
            <Alert severity="success" icon={<MarkEmailReadOutlinedIcon />}>
              If an account matches this email, password reset instructions have been sent.
            </Alert>
            <Button
              variant="outlined"
              onClick={() => {
                setSent(false);
                setEmail("");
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
              autoFocus
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              sx={{ mt: 2 }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : "Send reset instructions"}
            </Button>
          </Box>
        )}
        <Button
          component={RouterLink}
          to="/login"
          variant="text"
          fullWidth
          startIcon={<ArrowBackIcon />}
          sx={{ mt: 2 }}
        >
          Back to sign in
        </Button>
      </Paper>
    </Container>
  );
}
