import type { ReactNode } from "react";
import { Box, Grid, Stack, Typography, alpha } from "@mui/material";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import uniCampus from "../../../assets/uni-campus.jpg";
import uniLogo from "../../../assets/logo.jpg";

export const AUTH_FONT_STACK =
  '"Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';

export const authFieldSx = {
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

interface AuthSplitLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** Shared split-screen institutional layout for authentication pages. */
export function AuthSplitLayout({
  title,
  subtitle,
  children,
}: AuthSplitLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        fontFamily: AUTH_FONT_STACK,
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
        textRendering: "optimizeLegibility",
        "& .MuiTypography-root": { fontFamily: AUTH_FONT_STACK },
        "& .MuiButton-root": { fontFamily: AUTH_FONT_STACK },
      }}
    >
      <Grid container sx={{ minHeight: "100vh", width: "100%" }}>
        {/* Left Brand Panel */}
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

        {/* Right Form Panel */}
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
              {title}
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
              {subtitle}
            </Typography>

            {children}
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
