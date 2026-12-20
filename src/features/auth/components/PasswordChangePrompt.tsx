import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { useState } from "react";
import { useAuth } from "../context/useAuth";
import { ChangePasswordForm } from "./ChangePasswordForm";

export function PasswordChangePrompt() {
  const { user } = useAuth();
  const [dismissedUserId, setDismissedUserId] = useState<string | null>(null);
  const dismiss = () => setDismissedUserId(user?.id ?? null);
  const open = Boolean(user?.mustChangePassword && dismissedUserId !== user.id);

  return (
    <Dialog
      open={open}
      onClose={dismiss}
      aria-labelledby="password-change-title"
      aria-describedby="password-change-description"
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle id="password-change-title">
        Change your temporary password
      </DialogTitle>
      <DialogContent>
        <p id="password-change-description">
          Your administrator provided a temporary password. Update it now or
          skip and change it later from your profile.
        </p>
        <ChangePasswordForm onSuccess={dismiss} />
      </DialogContent>
      <DialogActions>
        <Button onClick={dismiss}>Skip for now</Button>
      </DialogActions>
    </Dialog>
  );
}
