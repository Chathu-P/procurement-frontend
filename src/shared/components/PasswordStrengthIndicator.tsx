import { Box, Chip, LinearProgress, Stack, Typography } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";

interface PasswordStrengthIndicatorProps {
  password: string;
}

export function PasswordStrengthIndicator({
  password,
}: PasswordStrengthIndicatorProps) {
  const rules = [
    { label: "12+ chars", passed: password.length >= 12 },
    {
      label: "Upper & lower",
      passed: /[a-z]/.test(password) && /[A-Z]/.test(password),
    },
    { label: "Number", passed: /\d/.test(password) },
    { label: "Symbol", passed: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = rules.filter((r) => r.passed).length;
  const strength = ["Not entered", "Weak", "Fair", "Good", "Strong"][score];
  const color = score < 2 ? "error" : score < 4 ? "warning" : "success";

  return (
    <Box mt={1}>
      <LinearProgress
        variant="determinate"
        value={(score / rules.length) * 100}
        color={color}
        aria-label={`Password strength: ${strength}`}
        sx={{ height: 6, borderRadius: 3 }}
      />
      <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
        Password strength: {strength}. Use at least 12 characters.
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={0.75} mt={0.75}>
        {rules.map((rule) => (
          <Chip
            key={rule.label}
            size="small"
            icon={
              rule.passed ? (
                <CheckCircleOutlineIcon sx={{ fontSize: "14px !important" }} />
              ) : (
                <RadioButtonUncheckedIcon sx={{ fontSize: "14px !important" }} />
              )
            }
            label={rule.label}
            color={rule.passed ? "success" : "default"}
            variant={rule.passed ? "filled" : "outlined"}
            sx={{ height: 22, fontSize: "0.7rem" }}
          />
        ))}
      </Stack>
    </Box>
  );
}
