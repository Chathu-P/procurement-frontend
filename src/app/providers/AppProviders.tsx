import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { AuthProvider } from "../../features/auth/context/AuthContext";
import { ThemeModeProvider } from "../../shared/context/ThemeModeContext";
import { ToastProvider } from "../../shared/context/ToastContext";
import { ConfirmProvider } from "../../shared/context/ConfirmContext";
import { appRouter } from "../router";
import { IdleTimeout } from "../components/IdleTimeout";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

export function AppProviders() {
  return (
    <ThemeModeProvider>
      <ToastProvider>
        <ConfirmProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <IdleTimeout>
                <RouterProvider router={appRouter} />
              </IdleTimeout>
            </AuthProvider>
          </QueryClientProvider>
        </ConfirmProvider>
      </ToastProvider>
    </ThemeModeProvider>
  );
}
