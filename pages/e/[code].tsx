"use client";
import { useEffect, useMemo, useState } from "react";
import type { GetServerSideProps } from "next";
import {
  Container,
  Typography,
  Box,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  Stack,
} from "@mui/material";

type EventView = {
  title: string;
  when: string;
  location?: string;
  state: "scheduled" | "open" | "locked" | "closed";
  slots: { field: number; goalkeeper: number };
  confirmed: { field: number; goalkeeper: number };
  lists: {
    field: { confirmed: any[]; waitlist: any[] };
    goalkeeper: { confirmed: any[]; waitlist: any[] };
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

  if (!data) {
    return (
      <Container sx={{ mt: 6 }}>
        <Typography variant="h6">Evento no encontrado</Typography>
      </Container>
    );
  }

  const dt = useMemo(() => new Date(data.when), [data.when]);

  return (
    <Container sx={{ mt: 6 }}>
      <Typography variant="h5" gutterBottom>
        {data.title}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {formatter.format(dt)} {data.location ? `• ${data.location}` : ""}
      </Typography>
      <Typography
        sx={{ mt: 1 }}
        color={data.state === "open" ? "success.main" : "warning.main"}
      >
        Estado: {data.state.toUpperCase()}
      </Typography>

      <Grid container spacing={2} sx={{ mt: 2 }}>
        <SideList
          title={`Campo ${data.confirmed.field}/${data.slots.field}`}
          confirmed={data.lists.field.confirmed}
          waitlist={data.lists.field.waitlist}
          canEnroll={data.state === "open"}
          name={name}
          onName={setName}
          onEnroll={() => enroll("field")}
          onLeave={leave}
        />
        <SideList
          title={`Portero ${data.confirmed.goalkeeper}/${data.slots.goalkeeper}`}
          confirmed={data.lists.goalkeeper.confirmed}
          waitlist={data.lists.goalkeeper.waitlist}
          canEnroll={data.state === "open"}
          name={name}
          onName={setName}
          onEnroll={() => enroll("goalkeeper")}
          onLeave={leave}
        />
      </Grid>
    </Container>
  );
}

function SideList(props: {
  title: string;
  confirmed: any[];
  waitlist: any[];
  canEnroll: boolean;
  name: string;
  onName: (s: string) => void;
  onEnroll: () => void;
  onLeave: () => void;
}) {
  return (
    <Container sx={{ mt: 6 }}>
      <Grid container spacing={2}>
        <Card>
          <CardContent>
            <Typography variant="h6">{props.title}</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" mt={1}>
              {props.confirmed.map((e: any) => (
                <ChipName key={e._id} name={e.name} />
              ))}
            </Stack>
            <Typography variant="subtitle2" sx={{ mt: 2 }}>
              Espera ({props.waitlist.length})
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" mt={1}>
              {props.waitlist.map((e: any) => (
                <ChipName key={e._id} name={e.name} variant="outlined" />
              ))}
            </Stack>
            <Box sx={{ mt: 2 }}>
              <TextField
                fullWidth
                label="Tu nombre"
                value={props.name}
                onChange={(e) => props.onName(e.target.value)}
              />
              <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                <Button
                  variant="contained"
                  disabled={!props.canEnroll || !props.name.trim()}
                  onClick={props.onEnroll}
                >
                  Apuntarme
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={props.onLeave}
                >
                  Borrarme
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Container>
  );
}

function ChipName({
  name,
  variant = "filled",
}: {
  name: string;
  variant?: "filled" | "outlined";
}) {
  return (
    <Box
      sx={{
        px: 1.2,
        py: 0.4,
        borderRadius: 999,
        bgcolor: variant === "filled" ? "grey.200" : "transparent",
        border: variant === "outlined" ? "1px solid rgba(0,0,0,0.2)" : "none",
        fontSize: 13,
      }}
    >
      {name}
    </Box>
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
