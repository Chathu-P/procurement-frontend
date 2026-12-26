import { alpha, createTheme, type PaletteMode } from "@mui/material/styles";

export function createAppTheme(mode: PaletteMode = "light") {
  const isDark = mode === "dark";

  // Refined institutional palette: neutral charcoal & crisp white lead,
  // with deep slate-teal (#1F4959) reserved strictly as a subtle accent.
  const primaryMain = isDark ? "#333A40" : "#242424";
  const primaryDark = isDark ? "#1E2226" : "#121416";
  const primaryLight = isDark ? "#4D565E" : "#40454A";
  const secondaryMain = isDark ? "#6E8D99" : "#1F4959";

  const bgDefault = isDark ? "#111315" : "#F4F5F6";
  const bgPaper = isDark
    ? "rgba(25, 28, 31, 0.84)"
    : "rgba(255, 255, 255, 0.88)";
  const borderColor = isDark
    ? "rgba(255, 255, 255, 0.11)"
    : "rgba(24, 28, 32, 0.11)";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: primaryMain,
        dark: primaryDark,
        light: primaryLight,
        contrastText: "#FFFFFF",
      },
      secondary: {
        main: secondaryMain,
        contrastText: "#FFFFFF",
      },
      success: {
        main: isDark ? "#34D399" : "#15803D",
      },
      warning: {
        main: isDark ? "#FBBF24" : "#B45309",
      },
      error: {
        main: isDark ? "#F87171" : "#B91C1C",
      },
      info: {
        main: isDark ? "#8BA3AE" : "#4A606A",
      },
      background: {
        default: bgDefault,
        paper: bgPaper,
      },
      text: {
        primary: isDark ? "#F3F4F6" : "#1E2022",
        secondary: isDark ? "#9CA3AF" : "#5B626A",
      },
      divider: borderColor,
    },
    shape: {
      borderRadius: 6,
    },
    typography: {
      fontFamily:
        '"Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, Arial, sans-serif',
      h4: {
        fontWeight: 700,
        letterSpacing: "-0.02em",
      },
      h5: {
        fontWeight: 700,
        letterSpacing: "-0.015em",
      },
      h6: {
        fontWeight: 650,
        letterSpacing: "-0.01em",
      },
      subtitle1: {
        fontWeight: 600,
      },
      button: {
        fontWeight: 600,
        textTransform: "none",
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: bgDefault,
            backgroundImage: isDark
              ? "radial-gradient(circle at 12% 14%, rgba(255, 255, 255, 0.03), transparent 40%), radial-gradient(circle at 88% 86%, rgba(31, 73, 89, 0.16), transparent 45%), linear-gradient(145deg, #111315 0%, #171A1D 100%)"
              : "radial-gradient(circle at 10% 12%, rgba(36, 36, 36, 0.035), transparent 38%), radial-gradient(circle at 90% 88%, rgba(31, 73, 89, 0.05), transparent 42%), linear-gradient(145deg, #F6F7F8 0%, #ECEEEF 100%)",
            backgroundAttachment: "fixed",
            transition: "background-color 240ms ease, color 240ms ease",
          },
        },
      },
      MuiPaper: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            borderRadius: 8,
            backgroundImage: isDark
              ? "linear-gradient(160deg, rgba(30, 34, 38, 0.84) 0%, rgba(20, 23, 26, 0.80) 100%)"
              : "linear-gradient(160deg, rgba(255, 255, 255, 0.90) 0%, rgba(249, 250, 251, 0.82) 100%)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            borderColor,
            transition:
              "transform 200ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease, border-color 200ms ease",
          },
          outlined: {
            borderColor,
          },
          elevation1: {
            border: `1px solid ${borderColor}`,
            boxShadow: isDark
              ? "0 4px 18px rgba(0, 0, 0, 0.38)"
              : "0 1px 3px rgba(0, 0, 0, 0.04), 0 6px 18px rgba(0, 0, 0, 0.04)",
          },
          elevation2: {
            border: `1px solid ${borderColor}`,
            boxShadow: isDark
              ? "0 12px 32px rgba(0, 0, 0, 0.52)"
              : "0 8px 24px rgba(0, 0, 0, 0.08), 0 18px 40px rgba(0, 0, 0, 0.06)",
          },
        },
      },
      MuiCard: {
        defaultProps: {
          variant: "outlined",
        },
        styleOverrides: {
          root: {
            borderRadius: 8,
            borderColor,
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
            transition:
              "transform 200ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease, border-color 200ms ease",
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: 6,
            paddingInline: 16,
            transition: "all 180ms cubic-bezier(0.22, 1, 0.36, 1)",
          },
          containedPrimary: {
            backgroundImage: isDark
              ? "linear-gradient(135deg, #3A4249 0%, #24292E 100%)"
              : "linear-gradient(135deg, #2B2E31 0%, #17191B 100%)",
            "&:hover": {
              transform: "translateY(-1px)",
              boxShadow: `0 6px 16px ${alpha(secondaryMain, 0.25)}`,
              backgroundImage: isDark
                ? "linear-gradient(135deg, #24505F 0%, #1A3B47 100%)"
                : "linear-gradient(135deg, #1F4959 0%, #173642 100%)",
            },
            "&:active": {
              transform: "translateY(0)",
            },
          },
          outlined: {
            borderColor: isDark
              ? "rgba(255, 255, 255, 0.18)"
              : "rgba(24, 28, 32, 0.20)",
            "&:hover": {
              borderColor: isDark ? "#6E8D99" : "#242424",
              backgroundColor: alpha(primaryMain, 0.05),
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 6,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 550,
            borderRadius: 5,
            transition: "all 160ms ease",
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            backgroundColor: isDark
              ? "rgba(255, 255, 255, 0.04)"
              : "#F1F2F4",
            "& .MuiTableCell-head": {
              fontWeight: 700,
              fontSize: "0.73rem",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: isDark ? "#D1D5DB" : "#3F454C",
              borderBottom: `1px solid ${borderColor}`,
            },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: "background-color 160ms ease",
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            marginBottom: 4,
            paddingTop: 10,
            paddingBottom: 10,
            transition: "all 160ms cubic-bezier(0.22, 1, 0.36, 1)",
            "&:hover": {
              transform: "translateX(3px)",
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            padding: "14px 18px",
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 10,
            border: `1px solid ${borderColor}`,
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderRadius: 0,
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          variant: "outlined",
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 6,
            backdropFilter: "blur(8px)",
          },
          filled: {
            backgroundImage: "none",
          },
        },
      },
    },
  });
}

export const theme = createAppTheme("light");
