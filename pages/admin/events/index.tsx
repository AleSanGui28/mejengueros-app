"use client";
import useSWR from "swr";
import Link from "next/link";
import {
  Container,
  Typography,
  List,
  ListItemButton,
  ListItemText,
  Button,
  Stack,
} from "@mui/material";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function AdminEventsList() {
  const { data, isLoading } = useSWR("/api/admin/events", fetcher);

  return (
    <Container sx={{ mt: 6 }}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5">Eventos</Typography>
        <Link href="/admin/events/new">
          <Button variant="contained">Crear evento</Button>
        </Link>
      </Stack>

      {isLoading ? (
        <Typography>Cargando…</Typography>
      ) : (
        <List>
          {(data?.events || []).map((e: any) => (
            <Link
              key={e.id}
              href={`/admin/events/${e.id}`}
              style={{ textDecoration: "none" }}
            >
              <ListItemButton>
                <ListItemText
                  primary={`${e.title} • ${new Date(e.when).toLocaleString()}`}
                  secondary={`Estado: ${e.state} • /e/${e.publicCode}`}
                />
              </ListItemButton>
            </Link>
          ))}
        </List>
      )}
    </Container>
  );
}
