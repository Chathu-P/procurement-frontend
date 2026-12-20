import { Box, Button, Container, Paper, Stack, Typography } from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import SearchOffIcon from "@mui/icons-material/SearchOff";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import { useNavigate } from "react-router-dom";
import { strings } from "../../shared/i18n/strings";

export function StatusPage({ code }: { code: 403 | 404 }) {
  const navigate = useNavigate();
  const isForbidden = code === 403;

  return (
    <Container maxWidth="sm" sx={{ minHeight: "80vh", display: "grid", placeItems: "center" }}>
      <Paper elevation={1} sx={{ p: { xs: 3, sm: 5 }, textAlign: "center", width: "100%" }}>
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            bgcolor: isForbidden ? "error.light" : "primary.light",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            mx: "auto",
            mb: 2,
            opacity: 0.9,
          }}
        >
          {isForbidden ? <LockOutlinedIcon fontSize="large" /> : <SearchOffIcon fontSize="large" />}
        </Box>
        <Typography variant="h2" fontWeight={800} color="primary.main" mb={1}>
          {code}
        </Typography>
        <Typography variant="h6" mb={1}>
          {isForbidden ? "Access restricted" : "Page not found"}
        </Typography>
        <Typography color="text.secondary" mb={4}>
          {isForbidden ? strings.forbidden : strings.notFound}
        </Typography>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="center" gap={1.5}>
          <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
            Go back
          </Button>
          <Button variant="contained" startIcon={<HomeOutlinedIcon />} onClick={() => navigate("/")}>
            Return to dashboard
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}
