import { Alert, Button, Snackbar, Stack } from "@mui/material";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "../../features/auth/context/useAuth";

export function IdleTimeout({ children }: { children: ReactNode }) {
  const [warning, setWarning] = useState(false);
  const resetTimer = useRef<number | null>(null);
  const { logout } = useAuth();

  const scheduleTimer = useCallback(() => {
    setWarning(false);
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(
      () => setWarning(true),
      15 * 60 * 1000,
    );
  }, []);

  useEffect(() => {
    const events = ["mousemove", "keydown", "click", "touchstart"] as const;
    events.forEach((event) => window.addEventListener(event, scheduleTimer));
    scheduleTimer();
    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, scheduleTimer),
      );
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, [scheduleTimer]);

  return (
    <>
      {children}
      <Snackbar
        open={warning}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="warning"
          variant="filled"
          action={
            <Stack direction="row" gap={1}>
              <Button color="inherit" size="small" onClick={scheduleTimer}>
                Stay signed in
              </Button>
              <Button
                color="inherit"
                size="small"
                onClick={async () => {
                  await logout();
                  window.location.assign("/login");
                }}
              >
                Sign out
              </Button>
            </Stack>
          }
        >
          You have been inactive. You may be signed out soon.
        </Alert>
      </Snackbar>
    </>
  );
}
