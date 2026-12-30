"use client";
import { useState } from "react";
import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import {
  Container,
  Typography,
  TextField,
  Button,
  Stack,
  Grid,
  Card,
  CardContent,
  Alert,
} from "@mui/material";
import { getSession } from "next-auth/react";

export default function NewEvent() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [whenLocal, setWhenLocal] = useState(""); // e.g. "2025-09-07T20:00"
  const [location, setLocation] = useState("");
  const [slotsField, setSlotsField] = useState(12);
  const [slotsGoalkeeper, setSlotsGoalkeeper] = useState(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!whenLocal) return setError("Selecciona fecha y hora");
    setLoading(true);
    try {
      const r = await fetch("/api/events", {
        method: "POST",
        body: JSON.stringify({
          title,
          when: new Date(whenLocal).toISOString(), // envía ISO
          location,
          slotsField,
          slotsGoalkeeper,
        }),
      });
      const j = await r.json();
      if (!j.ok) {
        setError(j.error || "Error al crear el evento");
      } else {
        router.push(`/e/${j.event.publicCode}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de red");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container sx={{ mt: 6 }}>
      <Typography variant="h5" gutterBottom>
        Crear evento
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={onSubmit}>
            <Stack spacing={2}>
              <TextField
                label="Título"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Fecha y hora"
                    type="datetime-local"
                    value={whenLocal}
                    onChange={(e) => setWhenLocal(e.target.value)}
                    InputLabelProps={{ shrink: true }}
                    fullWidth
                    required
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Lugar (opcional)"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    fullWidth
                  />
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Cupos campo"
                    type="number"
                    inputProps={{ min: 0, max: 99 }}
                    value={slotsField}
                    onChange={(e) => setSlotsField(Number(e.target.value))}
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Cupos portero"
                    type="number"
                    inputProps={{ min: 0, max: 10 }}
                    value={slotsGoalkeeper}
                    onChange={(e) => setSlotsGoalkeeper(Number(e.target.value))}
                    fullWidth
                  />
                </Grid>
              </Grid>

              <Stack direction="row" spacing={2}>
                <Button type="submit" variant="contained" disabled={loading}>
                  {loading ? "Creando..." : "Crear y abrir inscripción"}
                </Button>
                <Button variant="text" onClick={() => router.push("/admin")}>
                  Cancelar
                </Button>
              </Stack>
            </Stack>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
}

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const session = await getSession(ctx);
  if (!session) {
    return { redirect: { destination: "/", permanent: false } };
  }
  return { props: {} };
};
