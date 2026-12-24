import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import LoginIcon from "@mui/icons-material/Login";
import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import uniCampus from "../../../assets/uni-campus.jpg";
import uniLogo from "../../../assets/logo.jpg";
import { apiClient } from "../../../shared/api/axiosClient";
import { useAuth } from "../context/useAuth";
import { useToast } from "../../../shared/context/useToast";
import type { LoginResponse } from "../../../shared/types/auth";

interface LoginForm {
  email: string;
  password: string;
}

const DEMO_ACCOUNTS = [
  {
    email: "aisha.perera@university.edu",
    label: "System Administrator",
    hint: "Users, permissions & every phase",
  },
  {
    email: "pcchair.saman@university.edu",
    label: "Procurement Committee Chair",
    hint: "Committee decisions & recall",
  },
  {
    email: "sab.chamara@university.edu",
    label: "Senior Assistant Bursar",
    hint: "Budget, verify quotations, POs",
  },
  {
    email: "ma.kasun@university.edu",
    label: "Management Assistant",
    hint: "Upload scans & enter quotations",
  },
  {
    email: "evaluator.nadeesha@university.edu",
    label: "Technical Evaluator",
    hint: "Evaluate bids & inspect goods",
  },
  {
    email: "applicant.kavindi@university.edu",
    label: "Applicant (Requester)",
    hint: "Requests, tech comments, acceptance",
  },
  {
    email: "hod.nimal@university.edu",
    label: "Head of Department",
    hint: "Read-only, own department",
  },
  {
    email: "dean.lalith@university.edu",
    label: "Dean",
    hint: "Read-only, whole faculty",
  },
  {
    email: "empty.dashboard@university.edu",
    label: "Empty State",
    hint: "No permissions assigned",
  },
  {
    email: "locked@university.edu",
    label: "Locked Account",
    hint: "Tests 423 locked error",
  },
] as const;

const FONT_STACK =
  '"Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';

const fieldSx = {
  "& .MuiInputLabel-root": {
    fontSize: "0.875rem",
    fontWeight: 500,
    letterSpacing: "0.005em",
  },
  "& .MuiOutlinedInput-root": {
    borderRadius: "6px",
    fontSize: "0.9375rem",
    fontWeight: 400,
    bgcolor: "rgba(255, 255, 255, 0.9)",
    transition: "box-shadow 0.15s ease, border-color 0.15s ease",
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: "rgba(16, 17, 19, 0.18)",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "rgba(16, 17, 19, 0.42)",
    },
    "&.Mui-focused": {
      boxShadow: "0 0 0 3px rgba(31, 73, 89, 0.14)",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "#1F4959",
      borderWidth: "1.5px",
    },
  },
  "& .MuiInputBase-input": {
    py: "14px",
  },
  "& .MuiFormHelperText-root": {
    fontSize: "0.8125rem",
    letterSpacing: "0.005em",
    ml: 0.5,
  },
} as const;

export function LoginPage() {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const mocksEnabled = import.meta.env.VITE_USE_MOCKS === "true";

  const onSubmit = async (values: LoginForm) => {
    setLoading(true);
    setError("");
    try {
      const response = await apiClient.post<LoginResponse>(
        "/auth/login",
        values,
      );
      login(response.data);
      showToast(`Welcome back, ${response.data.user.fullName}`, "success");
      navigate("/");
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 423) {
        setError(
          "This account is locked. Please contact your system administrator.",
        );
      } else {
        setError("Unable to sign in. Check your email and password.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDemo = (email: string, autoSubmit = false) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", "University!2026", { shouldValidate: true });
    setError("");
    if (autoSubmit) {
      void onSubmit({ email, password: "University!2026" });
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        fontFamily: FONT_STACK,
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
        textRendering: "optimizeLegibility",
        "& .MuiTypography-root": { fontFamily: FONT_STACK },
        "& .MuiButton-root": { fontFamily: FONT_STACK },
      }}
    >
      <Grid container sx={{ minHeight: "100vh", width: "100%" }}>
        {/* ---------------- Left Brand Panel (Campus background on left side) ---------------- */}
        <Grid
          size={{ xs: 12, md: 6, lg: 6.5 }}
          sx={{
            position: "relative",
            overflow: "hidden",
            color: "#FFFFFF",
            px: { xs: 4, sm: 7, lg: 10 },
            py: { xs: 5, sm: 7 },
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundImage: `linear-gradient(165deg, rgba(13, 32, 40, 0.80) 0%, rgba(19, 48, 59, 0.68) 52%, rgba(10, 24, 30, 0.86) 100%), url(${uniCampus})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <Box sx={{ position: "relative", zIndex: 2, maxWidth: 500 }}>
            <Box
              sx={{
                width: 68,
                height: 68,
                borderRadius: "8px",
                bgcolor: "#FFFFFF",
                p: 0.65,
                display: "grid",
                placeItems: "center",
                overflow: "hidden",
                mb: 4,
                boxShadow: "0 6px 18px rgba(0, 0, 0, 0.25)",
              }}
            >
              <Box
                component="img"
                src={uniLogo}
                alt="Uva Wellassa University logo"
                sx={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </Box>

            <Typography
              variant="h3"
              component="h1"
              sx={{
                fontSize: { xs: "1.875rem", sm: "2.35rem" },
                fontWeight: 800,
                lineHeight: 1.18,
                letterSpacing: "-0.025em",
                mb: 1.25,
              }}
            >
              University Procurement Management System
            </Typography>

            <Typography
              variant="subtitle1"
              sx={{
                fontSize: "1rem",
                fontWeight: 400,
                color: alpha("#FFFFFF", 0.72),
                mb: 3.5,
              }}
            >
              Uva Wellassa University of Sri Lanka
            </Typography>

            <Typography
              variant="body1"
              sx={{
                fontSize: "0.975rem",
                lineHeight: 1.7,
                color: alpha("#FFFFFF", 0.86),
                mb: 4,
                maxWidth: 440,
              }}
            >
              Manage requisitions, committee reviews, supplier quotations,
              technical evaluations, and purchase orders in one unified portal.
            </Typography>

            <Stack spacing={2.25}>
              <Stack direction="row" alignItems="center" gap={1.5}>
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: "6px",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                    bgcolor: alpha("#FFFFFF", 0.08),
                    border: `1px solid ${alpha("#FFFFFF", 0.14)}`,
                    color: "#D9A84E",
                  }}
                >
                  <AccountTreeOutlinedIcon sx={{ fontSize: 18 }} />
                </Box>
                <Typography
                  variant="body2"
                  sx={{ fontSize: "0.9rem", fontWeight: 500 }}
                >
                  6-phase procurement workflow
                </Typography>
              </Stack>
              <Stack direction="row" alignItems="center" gap={1.5}>
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: "6px",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                    bgcolor: alpha("#FFFFFF", 0.08),
                    border: `1px solid ${alpha("#FFFFFF", 0.14)}`,
                    color: "#D9A84E",
                  }}
                >
                  <VerifiedUserOutlinedIcon sx={{ fontSize: 18 }} />
                </Box>
                <Typography
                  variant="body2"
                  sx={{ fontSize: "0.9rem", fontWeight: 500 }}
                >
                  Fine-grained permission-driven workspace
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Grid>

        {/* ---------------- Right Form Panel (Clean white background) ---------------- */}
        <Grid
          size={{ xs: 12, md: 6, lg: 5.5 }}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: { xs: 3.5, sm: 6, md: 8 },
            bgcolor: "#FFFFFF",
          }}
        >
          <Box
            component="main"
            sx={{
              width: "100%",
              maxWidth: 420,
            }}
          >
            <Typography
              variant="h5"
              component="h2"
              sx={{
                mb: 0.75,
                fontSize: { xs: "1.5rem", sm: "1.75rem" },
                fontWeight: 750,
                lineHeight: 1.2,
                letterSpacing: "-0.025em",
                color: "#181C20",
              }}
            >
              Welcome back
            </Typography>
            <Typography
              variant="body2"
              sx={{
                mb: 3.5,
                fontSize: "0.9375rem",
                lineHeight: 1.6,
                color: "#525B64",
              }}
            >
              Sign in with your institutional credentials to continue
            </Typography>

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
                sx={fieldSx}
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
                sx={fieldSx}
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

            {mocksEnabled && (
              <Box mt={2.5}>
                <Divider sx={{ mb: 1.5 }} />
                <Button
                  size="small"
                  variant="text"
                  fullWidth
                  onClick={() => setShowDemoAccounts((prev) => !prev)}
                  endIcon={
                    showDemoAccounts ? <ExpandLessIcon /> : <ExpandMoreIcon />
                  }
                  sx={{
                    justifyContent: "space-between",
                    color: "text.secondary",
                    py: 1,
                    borderRadius: "6px",
                    fontSize: "0.8125rem",
                    fontWeight: 500,
                    textTransform: "none",
                  }}
                >
                  <span>Demo accounts (Mock environment)</span>
                  <Chip
                    label="University!2026"
                    size="small"
                    variant="outlined"
                    color="secondary"
                    sx={{
                      height: 24,
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      borderRadius: "5px",
                    }}
                  />
                </Button>
                <Collapse in={showDemoAccounts}>
                  <Box
                    sx={{
                      mt: 1,
                      p: 2,
                      borderRadius: "6px",
                      bgcolor: "rgba(244, 245, 246, 0.9)",
                      border: 1,
                      borderColor: "divider",
                      maxHeight: 220,
                      overflowY: "auto",
                    }}
                  >
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      mb={1.25}
                    >
                      Click any account to fill credentials, or double-click to
                      sign in immediately:
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" gap={0.75}>
                      {DEMO_ACCOUNTS.map((account) => (
                        <Tooltip
                          key={account.email}
                          title={`${account.email} — ${account.hint}`}
                        >
                          <Chip
                            label={account.label}
                            size="small"
                            clickable
                            variant="outlined"
                            onClick={() =>
                              handleSelectDemo(account.email, false)
                            }
                            onDoubleClick={() =>
                              handleSelectDemo(account.email, true)
                            }
                            sx={{
                              fontSize: "0.8rem",
                              fontWeight: 500,
                              borderRadius: "5px",
                              height: 26,
                            }}
                          />
                        </Tooltip>
                      ))}
                    </Stack>
                  </Box>
                </Collapse>
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
