import { useState, type FormEvent } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import { Link as RouterLink } from "react-router-dom";
import { PasswordStrengthIndicator } from "../../../shared/components/PasswordStrengthIndicator";

export function SetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const token = fragment.get("token");

  if (!token) {
    return (
      <Container maxWidth="xs" sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <Paper elevation={2} sx={{ p: 4, width: "100%" }}>
          <Alert severity="error" sx={{ mb: 2 }}>
            This setup link is invalid or missing.
          </Alert>
          <Button component={RouterLink} to="/login" variant="contained" fullWidth>
            Return to sign in
          </Button>
        </Paper>
      </Container>
    );
  }

  const handleSubmit = (event: FormEvent) => {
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
    setMessage("Your password has been set. You can now sign in.");
  };

  return (
    <Container maxWidth="xs" sx={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <Paper elevation={2} sx={{ p: 4, width: "100%" }}>
        <Typography variant="h5" mb={1}>
          Set password
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Choose a strong password for your university procurement account.
        </Typography>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {message && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {message}
          </Alert>
        )}
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="New password"
            type={showPassword ? "text" : "password"}
            fullWidth
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            helperText="Minimum 12 characters"
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? "Hide password" : "Show password"}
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
          <PasswordStrengthIndicator password={password} />
          <TextField
            label="Confirm password"
            type={showPassword ? "text" : "password"}
            fullWidth
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            sx={{ mt: 2 }}
          />
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3 }}>
            Set password
          </Button>
          {message && (
            <Button component={RouterLink} to="/login" fullWidth variant="outlined" sx={{ mt: 1.5 }}>
              Continue to sign in
            </Button>
          )}
        </Box>
      </Paper>
    </Container>
  );
}
