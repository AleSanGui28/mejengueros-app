import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#7c3aed" }, // puedes cambiarlo luego
  },
  typography: {
    fontFamily: "Roboto, system-ui, -apple-system, Segoe UI, Arial",
  },
});

export default theme;
