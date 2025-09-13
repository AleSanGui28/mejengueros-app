// pages/index.tsx
"use client";
import { useState } from "react";
import { Container, TextField, Button, Typography, Box } from "@mui/material";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/router";
import { useEffect } from "react";

export default function RootLogin() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") router.replace("/admin");
  }, [status, router]);

  const [groupId, setGroupId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await signIn("credentials", {
      groupId,
      password,
      redirect: false,
    });
    if (res?.ok) router.replace("/admin");
    else setError("Credenciales inválidas");
  }

  // Mientras verifica sesión, opcional: un mini loading
  if (status === "loading") return null;

  return (
    <Container maxWidth="xs" sx={{ mt: 8 }}>
      <Typography variant="h5" mb={2}>
        Ingreso del Grupo
      </Typography>
      <Box component="form" onSubmit={onSubmit}>
        <TextField
          fullWidth
          label="ID del Grupo"
          value={groupId}
          onChange={(e) => setGroupId(e.target.value)}
        />
        <TextField
          fullWidth
          sx={{ mt: 2 }}
          label="Contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
          <Typography color="error" variant="body2" sx={{ mt: 1 }}>
            {error}
          </Typography>
        )}
        <Button type="submit" fullWidth variant="contained" sx={{ mt: 2 }}>
          Entrar
        </Button>
      </Box>
      <Button
        variant="text"
        sx={{ mt: 2 }}
        onClick={() => router.push("/admin/register")}
      >
        Crear grupo
      </Button>
    </Container>
  );
}
