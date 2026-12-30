// pages/events/[code].tsx
"use client";
import { useEffect, useMemo, useState } from "react";
import type { GetServerSideProps } from "next";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Stack,
  Chip,
  Button,
  TextField,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import Logo from "@/components/Logo"; // usa el Logo que creamos (escudo). Asegúrate que exista.

type Player = { _id: string; name: string };

type EventView = {
  title: string;
  when: string;
  location?: string;
  state: "scheduled" | "open" | "locked" | "closed";
  slots: { field: number; goalkeeper: number };
  confirmed: { field: number; goalkeeper: number };
  lists: {
    field: { confirmed: Player[]; waitlist: Player[] };
    goalkeeper: { confirmed: Player[]; waitlist: Player[] };
  };
};

const DATE_FMT_OPTIONS: Intl.DateTimeFormatOptions = {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Costa_Rica",
};

export default function EventPublic({
  code,
  initial,
}: {
  code: string;
  initial: EventView | null;
}) {
  const theme = useTheme();
  const [data, setData] = useState<EventView | null>(initial);
  const [name, setName] = useState("");

  const formatter = useMemo(
    () => new Intl.DateTimeFormat("es-CR", DATE_FMT_OPTIONS),
    []
  );

  useEffect(() => {
    if (!localStorage.getItem("deviceKey")) {
      localStorage.setItem("deviceKey", crypto.randomUUID());
    }
  }, []);

  async function refresh() {
    const r = await fetch(`/api/events/${code}`);
    const j = await r.json();
    if (j.ok) setData(j.event);
  }

  async function enroll(role: "field" | "goalkeeper") {
    const deviceKey = localStorage.getItem("deviceKey") || "";
    await fetch(`/api/events/${code}/enroll`, {
      method: "POST",
      body: JSON.stringify({ name, role, deviceKey }),
    });
    setName("");
    refresh();
  }

  async function leave() {
    const deviceKey = localStorage.getItem("deviceKey") || "";
    await fetch(`/api/events/${code}/leave`, {
      method: "POST",
      body: JSON.stringify({ deviceKey }),
    });
    refresh();
  }

  async function shareLink() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: data?.title ?? "mejenguerOS", url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        // opcional: feedback visual con un snackbar en tu app real
      }
    } catch {
      // silenciar; puedes mostrar snackbar de error si quieres
    }
  }

  if (!data) {
    return (
      <Container sx={{ mt: 6 }}>
        <Typography variant="h6" color="common.white">
          Evento no encontrado
        </Typography>
      </Container>
    );
  }

  const dt = new Date(data.when);
  const stateColor =
    data.state === "open"
      ? theme.palette.success.main
      : data.state === "closed"
      ? theme.palette.error.main
      : data.state === "locked"
      ? theme.palette.warning.main
      : theme.palette.text.secondary;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Header fijo con logo + compartir */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backdropFilter: "blur(8px)",
          background:
            "linear-gradient(180deg, rgba(13,27,42,0.92) 0%, rgba(13,27,42,0.75) 100%)",
          borderBottom: `1px solid ${alpha("#fff", 0.06)}`,
        }}
      >
        <Container
          sx={{
            py: 1,
            flexWrap: "wrap",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Logo size={42} type="os" />
            <Typography
              variant="subtitle1"
              color="common.white"
              fontWeight={700}
            >
              mejenguerOS
            </Typography>
          </Box>

          <Button
            onClick={shareLink}
            variant="contained"
            color="secondary"
            sx={{ borderRadius: 999, fontWeight: 700 }}
          >
            Compartir invitación
          </Button>
        </Container>
      </Box>

      {/* Contenido */}
      <Container sx={{ py: 4 }}>
        {/* Encabezado del evento */}
        <Box>
          <Typography variant="h5" fontWeight={800} color="common.white">
            {data.title}
          </Typography>
          <Typography variant="body2" color="grey.300" sx={{ mt: 0.5 }}>
            {formatter.format(dt)} {data.location ? `• ${data.location}` : ""}
          </Typography>
          <Box
            sx={{
              mt: 1,
              display: "inline-flex",
              alignItems: "center",
              px: 1,
              py: 0.25,
              borderRadius: 999,
              fontWeight: 700,
              fontSize: 13,
              bgcolor: alpha(stateColor, 0.15),
              color: stateColor,
            }}
          >
            Estado: {data.state.toUpperCase()}
          </Box>
        </Box>

        {/* Tarjetas del mismo tamaño (sin Grid) */}
        <Box
          sx={{
            mt: 3,
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 3,
            alignItems: "stretch",
          }}
        >
          <RoleCard
            title={`Campo ${data.confirmed.field}/${data.slots.field}`}
            confirmed={data.lists.field.confirmed}
            waitlist={data.lists.field.waitlist}
            canEnroll={data.state === "open"}
            name={name}
            onName={setName}
            onEnroll={() => enroll("field")}
            onLeave={leave}
          />

          <RoleCard
            title={`Portero ${data.confirmed.goalkeeper}/${data.slots.goalkeeper}`}
            confirmed={data.lists.goalkeeper.confirmed}
            waitlist={data.lists.goalkeeper.waitlist}
            canEnroll={data.state === "open"}
            name={name}
            onName={setName}
            onEnroll={() => enroll("goalkeeper")}
            onLeave={leave}
          />
        </Box>
      </Container>
    </Box>
  );
}

function RoleCard(props: {
  title: string;
  confirmed: Player[];
  waitlist: Player[];
  canEnroll: boolean;
  name: string;
  onName: (s: string) => void;
  onEnroll: () => void;
  onLeave: () => void;
}) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        flex: 1, // ambas tarjetas toman el mismo ancho
        display: "flex", // igualamos alturas
        flexDirection: "column",
        borderRadius: 3,
        boxShadow: "0 20px 50px rgba(0,0,0,.25)",
        bgcolor: "background.paper",
        minHeight: 380, // asegura misma altura en desktop
      }}
    >
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Typography variant="h6" fontWeight={700}>
          {props.title}
        </Typography>

        {/* Confirmados */}
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {props.confirmed.map((e) => (
            <Chip
              key={e._id}
              label={e.name}
              sx={{
                bgcolor: "#F1F5F9",
                color: "#0F172A",
                borderRadius: 999,
                fontWeight: 600,
              }}
            />
          ))}
        </Stack>

        {/* Espera */}
        <Typography variant="subtitle2" sx={{ mt: 1 }} color="text.secondary">
          Espera ({props.waitlist.length})
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {props.waitlist.map((e) => (
            <Chip
              key={e._id}
              label={e.name}
              variant="outlined"
              sx={{
                borderColor: alpha(theme.palette.secondary.main, 0.45),
                color: theme.palette.secondary.main,
                borderRadius: 999,
                fontWeight: 600,
              }}
            />
          ))}
        </Stack>

        {/* Empuja el formulario al fondo para igualar alturas visuales */}
        <Box sx={{ flex: 1 }} />

        {/* Formulario */}
        <Box>
          <TextField
            fullWidth
            label="Tu nombre"
            value={props.name}
            onChange={(e) => props.onName(e.target.value)}
            InputProps={{
              sx: {
                borderRadius: 2,
                bgcolor: "#F8FAFC",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#CBD5E1",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#94A3B8",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: theme.palette.primary.main,
                  boxShadow: `0 0 0 4px ${alpha(
                    theme.palette.primary.main,
                    0.2
                  )}`,
                },
                "& input": { color: "#0F172A" },
              },
            }}
          />

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ mt: 2 }}
          >
            {/* CTA morado como en login */}
            <Button
              onClick={props.onEnroll}
              disabled={!props.canEnroll || !props.name.trim()}
              variant="contained"
              color="secondary"
              sx={{
                flex: 1,
                py: 1.2,
                fontWeight: 700,
                borderRadius: 10,
                boxShadow: `0 10px 22px ${alpha(
                  theme.palette.secondary.main,
                  0.35
                )}`,
              }}
            >
              Apuntarme
            </Button>

            {/* Secundario outlined verde */}
            <Button
              onClick={props.onLeave}
              variant="outlined"
              color="primary"
              sx={{
                flex: 1,
                py: 1.2,
                fontWeight: 700,
                borderRadius: 10,
                borderColor: "#E2E8F0",
                color: theme.palette.primary.main,
                ":hover": {
                  borderColor: "#CBD5E1",
                  backgroundColor: "#F8FAFC",
                },
              }}
            >
              Borrarme
            </Button>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const code = ctx.params?.code as string;
  const base = process.env.NEXTAUTH_URL || "http://localhost:3000";
  try {
    const r = await fetch(`${base}/api/events/${code}`);
    const j = await r.json();
    return { props: { code, initial: j.ok ? j.event : null } };
  } catch {
    return { props: { code, initial: null } };
  }
};
