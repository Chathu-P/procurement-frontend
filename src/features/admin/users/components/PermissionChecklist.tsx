import {
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  Tooltip,
  Typography,
} from "@mui/material";
import type { PermissionCode } from "../../../../shared/types/auth";
import {
  PERMISSION_CATALOG,
  PERMISSION_CATEGORIES,
} from "../../../../shared/utils/permissions";

interface PermissionChecklistProps {
  selected: readonly string[];
  onToggle: (code: PermissionCode) => void;
  disabled?: boolean;
}

/** All permissions, grouped by the sections of the permission matrix. */
export function PermissionChecklist({
  selected,
  onToggle,
  disabled = false,
}: PermissionChecklistProps) {
  return (
    <Box>
      {PERMISSION_CATEGORIES.map((category) => (
        <Box key={category} mb={2}>
          <Typography variant="subtitle2" color="text.secondary" mb={1}>
            {category}
          </Typography>
          <Grid container spacing={1}>
            {PERMISSION_CATALOG.filter((p) => p.category === category).map((perm) => (
              <Grid key={perm.code} size={{ xs: 12, sm: 6, md: 4 }}>
                <Tooltip title={perm.description} arrow>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={selected.includes(perm.code)}
                        disabled={disabled}
                        onChange={() => onToggle(perm.code)}
                      />
                    }
                    label={perm.label}
                  />
                </Tooltip>
              </Grid>
            ))}
          </Grid>
        </Box>
      ))}
    </Box>
  );
}
