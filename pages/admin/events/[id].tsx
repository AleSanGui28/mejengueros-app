"use client";
import type { IEnrollment } from "@/models/Event";
import { useRouter } from "next/router";
import useSWR from "swr";
import {
  Container,
  Typography,
  Stack,
  Button,
  Grid,
  Card,
  CardContent,
  TextField,
  Select,
  MenuItem,
} from "@mui/material";
import React from "react";

type Enrollment = Pick<IEnrollment, "name" | "role" | "status"> & { _id: string };

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function AdminEventDetail() {
  const router = useRouter();
  const { id } = router.query as { id: string };
  const { data, mutate, isLoading } = useSWR(
    id ? `/api/admin/events/${id}` : null,
    fetcher
  );

  async function changeState(state: "open" | "locked" | "closed") {
    await fetch(`/api/admin/events/${id}/state`, {
      method: "PATCH",
      body: JSON.stringify({ state }),
    });
    mutate();
  }
  async function updateSlots(field?: number, goalkeeper?: number) {
    await fetch(`/api/admin/events/${id}/slots`, {
      method: "PATCH",
      body: JSON.stringify({ field, goalkeeper }),
    });
    mutate();
  }
  async function removeEnrollment(enrollmentId: string) {
    await fetch(`/api/admin/events/${id}/remove`, {
      method: "POST",
      body: JSON.stringify({ enrollmentId }),
    });
    mutate();
  }
  async function moveEnrollment(
    enrollmentId: string,
    toRole: "field" | "goalkeeper"
  ) {
    await fetch(`/api/admin/events/${id}/move`, {
      method: "POST",
      body: JSON.stringify({ enrollmentId, toRole }),
    });
    mutate();
  }

  if (!id) return null;
  if (isLoading)
    return (
      <Container sx={{ mt: 6 }}>
        <Typography>Cargando…</Typography>
      </Container>
    );
  if (!data?.ok)
    return (
      <Container sx={{ mt: 6 }}>
        <Typography>Error</Typography>
      </Container>
    );

  const ev = data.event;
  const dt = new Date(ev.when);

  return (
    <Container sx={{ mt: 6 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5">{ev.title}</Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={() => changeState("open")}>
            Abrir
          </Button>
          <Button variant="outlined" onClick={() => changeState("locked")}>
            Bloquear
          </Button>
          <Button variant="outlined" onClick={() => changeState("closed")}>
            Cerrar
          </Button>
        </Stack>
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {dt.toLocaleString()} • {ev.location || "Sin ubicación"}
      </Typography>
      <Typography sx={{ mt: 1 }}>
        Estado: {ev.state} • Público: /e/{ev.publicCode}
      </Typography>

      <Grid container spacing={2} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6">
                Campo{" "}
                {
                  ev.enrollments.filter(
                    (x: Enrollment) => x.role === "field" && x.status === "confirmed"
                  ).length
                }
                /{ev.slots.field}
              </Typography>
              <SlotEditor
                label="Cupos campo"
                value={ev.slots.field}
                onChange={(n) => updateSlots(n, undefined)}
              />
              <ListManager
                items={ev.enrollments.filter((x: Enrollment) => x.role === "field")}
                onRemove={removeEnrollment}
                onMove={moveEnrollment}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6">
                Portero{" "}
                {
                  ev.enrollments.filter(
                    (x: Enrollment) =>
                      x.role === "goalkeeper" && x.status === "confirmed"
                  ).length
                }
                /{ev.slots.goalkeeper}
              </Typography>
              <SlotEditor
                label="Cupos portero"
                value={ev.slots.goalkeeper}
                onChange={(n) => updateSlots(undefined, n)}
              />
              <ListManager
                items={ev.enrollments.filter(
                  (x: Enrollment) => x.role === "goalkeeper"
                )}
                onRemove={removeEnrollment}
                onMove={moveEnrollment}
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
}

function SlotEditor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  const [v, setV] = React.useState(value);
  React.useEffect(() => setV(value), [value]);
  return (
    <Stack
      direction="row"
      spacing={1}
      alignItems="center"
      sx={{ mt: 1, mb: 2 }}
    >
      <TextField
        size="small"
        label={label}
        type="number"
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        sx={{ width: 150 }}
      />
      <Button variant="outlined" onClick={() => onChange(v)}>
        Actualizar
      </Button>
    </Stack>
  );
}

function ListManager({
  items,
  onRemove,
  onMove,
}: {
  items: Enrollment[];
  onRemove: (id: string) => void;
  onMove: (id: string, to: "field" | "goalkeeper") => void;
}) {
  return (
    <Stack spacing={1} sx={{ mt: 1 }}>
      {items.map((e) => (
        <Stack key={e._id} direction="row" spacing={1} alignItems="center">
          <Typography sx={{ minWidth: 140 }}>{e.name}</Typography>
          <Select
            size="small"
            value={e.role}
            onChange={(ev) => onMove(e._id, ev.target.value as Enrollment["role"])}
          >
            <MenuItem value="field">Campo</MenuItem>
            <MenuItem value="goalkeeper">Portero</MenuItem>
          </Select>
          <Typography
            sx={{ minWidth: 100 }}
            color={e.status === "confirmed" ? "success.main" : "text.secondary"}
          >
            {e.status}
          </Typography>
          <Button size="small" color="error" onClick={() => onRemove(e._id)}>
            Quitar
          </Button>
        </Stack>
      ))}
    </Stack>
  );
}
