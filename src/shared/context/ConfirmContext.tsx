import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import {
  ConfirmContext,
  type ConfirmOptions,
} from "./confirmContextInstance";

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolverRef = useRef<((confirmed: boolean) => void) | null>(null);

  const confirm = useCallback((nextOptions: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setOptions(nextOptions);
    });
  }, []);

  const handleClose = (confirmed: boolean) => {
    setOptions(null);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.(confirmed);
  };

  const value = useMemo(() => ({ confirm }), [confirm]);

  const color = options?.confirmColor ?? "primary";
  const IconComponent =
    color === "error" || color === "warning"
      ? WarningAmberOutlinedIcon
      : color === "success"
        ? CheckCircleOutlineIcon
        : HelpOutlineIcon;

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <Dialog
        open={Boolean(options)}
        onClose={() => handleClose(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
      >
        {options && (
          <>
            <DialogTitle
              id="confirm-dialog-title"
              sx={{ display: "flex", alignItems: "center", gap: 1.25, pb: 1 }}
            >
              <Box
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: "6px",
                  display: "grid",
                  placeItems: "center",
                  bgcolor: `${color}.main`,
                  color: "#FFFFFF",
                  flexShrink: 0,
                }}
              >
                <IconComponent fontSize="small" />
              </Box>
              <Typography variant="h6" component="span" fontWeight={700}>
                {options.title}
              </Typography>
            </DialogTitle>
            <DialogContent sx={{ pt: 1 }}>
              <Typography
                id="confirm-dialog-message"
                variant="body2"
                color="text.secondary"
                lineHeight={1.6}
              >
                {options.message}
              </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
              <Button variant="outlined" onClick={() => handleClose(false)}>
                {options.cancelLabel ?? "Cancel"}
              </Button>
              <Button
                variant="contained"
                color={color}
                autoFocus
                onClick={() => handleClose(true)}
              >
                {options.confirmLabel ?? "Confirm"}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </ConfirmContext.Provider>
  );
}
