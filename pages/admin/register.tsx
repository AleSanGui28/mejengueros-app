"use client";
import { useState } from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
} from "@mui/material";

export default function Register() {
  const [name, setName] = useState("");
  const [groupId, setGroupId] = useState("");
  const [password, setPassword] = useState("");
  const [recovery, setRecovery] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/groups/create", {
      method: "POST",
      body: JSON.stringify({ name, groupId, password }),
    });
    const data = await r.json();
    if (data.ok) setRecovery(data.recoveryToken);
    else alert(data.error || "Error");
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 6 }}>
      <Typography variant="h5" mb={2}>
        Crear Grupo
      </Typography>
      <Box component="form" onSubmit={onSubmit}>
        <TextField
          fullWidth
          label="Nombre del Grupo"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <TextField
          fullWidth
          sx={{ mt: 2 }}
          label="ID del Grupo (a-z0-9-)"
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
        <Button type="submit" variant="contained" sx={{ mt: 2 }}>
          Registrar
        </Button>
      </Box>
      {recovery && (
        <Alert severity="info" sx={{ mt: 3 }}>
          Guarda este <b>Recovery Token</b> (solo se muestra una vez):
          <br />
          <code style={{ wordBreak: "break-all" }}>{recovery}</code>
        </Alert>
      )}
    </Container>
  );
}
