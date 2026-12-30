import { createTheme, alpha } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#27AE60", // Verde principal mejenguerOS
      light: "#2ECC71", // Verde claro para focus ring
      dark: "#14532D", // Verde oscuro
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#7C3AED", // Morado CTA
      dark: "#6D28D9", // Hover más intenso
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#0D1B2A", // Fondo general (oscuro)
      paper: "#FFFFFF", // Fondo de tarjetas
    },
    text: {
      primary: "#0F172A", // Muy oscuro, sobre fondo claro
      secondary: "#64748B", // Gris legible para subtítulos
    },
    error: { main: "#EF4444" },
    success: { main: "#10B981" },
    warning: { main: "#FFD166" },
  },
  typography: {
    fontFamily:
      "'Poppins','Inter','Roboto',system-ui,-apple-system,Segoe UI,Arial,sans-serif",
    h5: { fontWeight: 800 },
    button: {
      textTransform: "none",
      fontWeight: 700,
      letterSpacing: 0.2,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#0D1B2A",
          color: "#F9FAFB",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          borderRadius: 12,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 700,
          "&:active": { transform: "scale(0.985)" },
        },
        containedSecondary: {
          boxShadow: "0 10px 22px rgba(124,58,237,0.35)",
          "&:hover": {
            boxShadow: "0 14px 28px rgba(124,58,237,0.45)",
          },
        },
        outlinedPrimary: {
          borderColor: "#E2E8F0",
          color: "#27AE60",
          "&:hover": {
            borderColor: "#CBD5E1",
            backgroundColor: "#F8FAFC",
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 10,
          backgroundColor: "#F8FAFC",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#CBD5E1",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#94A3B8",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: theme.palette.primary.main,
            boxShadow: `0 0 0 4px ${alpha(theme.palette.primary.main, 0.2)}`,
          },
          "& input": {
            color: "#0F172A",
            fontWeight: 500,
            "&::placeholder": {
              color: "#94A3B8",
              opacity: 1,
            },
          },
        }),
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#334155",
          "&.Mui-focused": {
            color: "#14532D",
          },
        },
      },
    },
  },
});

export default theme;
