// pages/index.tsx (o components/RootLogin.tsx)
"use client";
import * as React from "react";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Paper,
  TextField,
  Typography,
  Alert,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import NextLink from "next/link";
import Logo from "@/components/Logo";
import FieldLines from "@/components/FieldLines";

export default function RootLogin() {
  const { status } = useSession();
  const router = useRouter();

  React.useEffect(() => {
    if (status === "authenticated") router.replace("/admin");
  }, [status, router]);

  const [groupId, setGroupId] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string>("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  if (status === "loading") return null;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      groupId,
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.ok) router.replace("/admin");
    else setError("Credenciales inválidas");
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#0D1B2A",
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
      }}
    >
      {/* LEFT: Brand/Hero (oculto en xs) */}
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          flex: "1 1 50%",
          p: 6,
          background:
            "radial-gradient(600px 300px at 20% 10%, rgba(46,204,113,.25), transparent 60%), radial-gradient(500px 260px at 85% 90%, rgba(26,188,156,.22), transparent 55%)",
        }}
      >
        <FieldLines opacity={0.12} />
        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            maxWidth: 460,
            color: "white",
          }}
        >
          <Logo size={350} />
          <Typography variant="body1">
            Organiza tus mejengas con estilo: inscripciones, cupos y
            recordatorios automáticos en un solo lugar:
          </Typography>
          <Box component="ul" sx={{ mt: 1, pl: 2 }}>
            <li>Links rápidos para invitar</li>
            <li>Control de cupos por posición</li>
            <li>Recordatorios por WhatsApp</li>
          </Box>
        </Box>
      </Box>

      {/* RIGHT: Auth card */}
      <Box
        sx={{
          flex: "1 1 50%",
          display: "grid",
          placeItems: "center",
          p: { xs: 2, md: 6 },
          bgcolor: { xs: "#0D1B2A", md: "#0D1B2A" },
        }}
      >
        <Container maxWidth="sm" sx={{ px: { xs: 0, sm: 2 } }}>
          <Paper
            elevation={8}
            sx={{
              p: { xs: 3, md: 5 },
              borderRadius: 3,
              boxShadow: "0 20px 50px rgba(0,0,0,.25)",
            }}
          >
            {/* Logo en móvil */}
            <Box sx={{ display: { xs: "flex", md: "none" }, mb: 1 }}>
              <Logo />
            </Box>

            <Typography variant="h5" fontWeight={600}>
              Ingreso del Grupo
            </Typography>

            <Box component="form" onSubmit={onSubmit} sx={{ mt: 3 }}>
              <TextField
                fullWidth
                label="ID del Grupo"
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                placeholder="Ej: las_estrellas_fc"
                autoComplete="username"
                InputProps={{
                  sx: { borderRadius: 2, bgcolor: "rgba(2,6,23,.02)" },
                }}
              />

              <TextField
                fullWidth
                sx={{ mt: 2 }}
                label="Contraseña"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                InputProps={{
                  sx: { borderRadius: 2, bgcolor: "rgba(2,6,23,.02)" },
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={
                          showPassword
                            ? "Ocultar contraseña"
                            : "Mostrar contraseña"
                        }
                        onClick={() => setShowPassword((v) => !v)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              {error && (
                <Alert severity="error" sx={{ mt: 2 }}>
                  {error}
                </Alert>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{
                  mt: 3,
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  bgcolor: "#7C3AED",
                  ":hover": { bgcolor: "#6D28D9" },
                }}
                disabled={loading}
              >
                {loading ? (
                  <CircularProgress size={22} sx={{ color: "white" }} />
                ) : (
                  "Entrar"
                )}
              </Button>

              <Button
                fullWidth
                variant="outlined"
                sx={{
                  mt: 1.5,
                  py: 1.5,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  borderColor: "rgba(2,6,23,.12)",
                }}
                component={NextLink}
                href="/admin/register"
              >
                Crear grupo
              </Button>

              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  textAlign: "center",
                  mt: 2,
                  color: "text.secondary",
                }}
              >
                Al ingresar aceptas los{" "}
                <MuiLink component={NextLink} href="#" underline="hover">
                  Términos
                </MuiLink>{" "}
                y{" "}
                <MuiLink component={NextLink} href="#" underline="hover">
                  Privacidad
                </MuiLink>
                .
              </Typography>
            </Box>
          </Paper>
        </Container>
      </Box>
    </Box>
  );
}
