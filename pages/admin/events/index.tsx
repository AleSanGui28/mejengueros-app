"use client";
import useSWR from "swr";
import Link from "next/link";
import * as React from "react";
import {
  Container,
  Typography,
  Card,
  CardContent,
  Stack,
  IconButton,
  Tooltip,
  Button,
  Grid,
  Snackbar,
  Alert,
  TextField,
  MenuItem,
  CardActionArea,
} from "@mui/material";
import LinkIcon from "@mui/icons-material/Link";
import ShareIcon from "@mui/icons-material/Share";
import LockOpenTwoToneIcon from "@mui/icons-material/LockOpenTwoTone";
import LockIcon from "@mui/icons-material/Lock";
import CancelIcon from "@mui/icons-material/Cancel";
import AddIcon from "@mui/icons-material/Add";
import StatusChip from "@/components/StatusChip";
import ConfirmDialog from "@/components/ConfirmDialog";
import { fmtCR } from "@/lib/format";
import { useRouter } from "next/router";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

function useDebounced<T>(value: T, delay = 300) {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const id = setTimeout(() => setV(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return v;
}

export default function AdminEventsList() {
  const router = useRouter();
  // filtros
  const [q, setQ] = React.useState("");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [state, setState] = React.useState<"" | "open" | "locked" | "closed">(
    ""
  );

  const qDeb = useDebounced(q, 300);

  const params = new URLSearchParams();
  if (qDeb) params.set("query", qDeb);
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  if (state) params.set("state", state);

  const key = `/api/admin/events${params.toString() ? `?${params}` : ""}`;
  const { data, mutate, isLoading } = useSWR(key, fetcher);

  const [snack, setSnack] = React.useState<{
    open: boolean;
    msg: string;
    sev: "success" | "error";
  }>({ open: false, msg: "", sev: "success" });
  const [confirm, setConfirm] = React.useState<{
    open: boolean;
    id?: string;
    to?: "open" | "locked" | "closed";
  }>({ open: false });

  async function changeState(id: string, to: "open" | "locked" | "closed") {
    try {
      await fetch(`/api/admin/events/${id}/state`, {
        method: "PATCH",
        body: JSON.stringify({ state: to }),
      });
      setSnack({ open: true, msg: `Estado cambiado a ${to}`, sev: "success" });
      mutate();
    } catch {
      setSnack({ open: true, msg: "Error al cambiar estado", sev: "error" });
    }
  }

  function copyLink(code: string) {
    const url = `${window.location.origin}/e/${code}`;
    navigator.clipboard.writeText(url);
    setSnack({ open: true, msg: "Link copiado", sev: "success" });
  }

  function shareLink(code: string, title: string) {
    const url = `${window.location.origin}/e/${code}`;
    const text = `¡Apúntate a ${title}! ${url}`;
    if (navigator.share) {
      navigator.share({ title, text, url }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    }
  }

  return (
    <Container sx={{ mt: 6 }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        mb={2}
      >
        <Typography variant="h5" sx={{ flex: 1 }}>
          Eventos
        </Typography>
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          sx={{ width: "100%" }}
        >
          <TextField
            fullWidth
            placeholder="Buscar por título…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <TextField
            label="Desde"
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Hasta"
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            select
            label="Estado"
            value={state}
            onChange={(e) => setState(e.target.value as any)}
            sx={{ minWidth: 140 }}
          >
            <MenuItem value="">Todos</MenuItem>
            <MenuItem value="open">Abierto</MenuItem>
            <MenuItem value="locked">Bloqueado</MenuItem>
            <MenuItem value="closed">Cerrado</MenuItem>
          </TextField>
          <Link href="/admin/events/new">
            <Button startIcon={<AddIcon />} variant="contained">
              Crear
            </Button>
          </Link>
        </Stack>
      </Stack>

      {isLoading ? (
        <Typography>Cargando…</Typography>
      ) : (
        <Grid container spacing={2}>
          {(data?.events || []).map((e: any) => (
            <Grid key={e.id} size={{ xs: 12, md: 6 }}>
              <Card>
                <CardActionArea
                  onClick={() => router.push(`/admin/events/${e.id}`)}
                >
                  <CardContent>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Stack spacing={0.5}>
                        <Typography variant="subtitle1">{e.title}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {fmtCR(e.when)}
                        </Typography>
                        <StatusChip state={e.state} />
                      </Stack>
                      <Stack direction="row" spacing={1}>
                        <Tooltip title="Abrir">
                          <span>
                            <IconButton
                              onClick={(ev) => {
                                ev.stopPropagation();
                                changeState(e.id, "open");
                              }}
                              disabled={e.state === "open"}
                              color="success"
                            >
                              <LockOpenTwoToneIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Bloquear">
                          <span>
                            <IconButton
                              onClick={(ev) => {
                                ev.stopPropagation();
                                changeState(e.id, "locked");
                              }}
                              disabled={e.state === "locked"}
                            >
                              <LockIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Cerrar">
                          <span>
                            <IconButton
                              onClick={(ev) => {
                                ev.stopPropagation();
                                setConfirm({
                                  open: true,
                                  id: e.id,
                                  to: "closed",
                                });
                              }}
                              disabled={e.state === "closed"}
                              color="error"
                            >
                              <CancelIcon />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Copiar link público">
                          <IconButton
                            onClick={(ev) => {
                              ev.stopPropagation();
                              copyLink(e.publicCode);
                            }}
                          >
                            <LinkIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Compartir">
                          <IconButton
                            onClick={(ev) => {
                              ev.stopPropagation();
                              shareLink(e.publicCode, e.title);
                            }}
                          >
                            <ShareIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      /e/{e.publicCode}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <ConfirmDialog
        open={confirm.open}
        title="Cerrar evento"
        message="¿Seguro que querés cerrar el evento? No permitirá más inscripciones."
        confirmText="Cerrar"
        onClose={() => setConfirm({ open: false })}
        onConfirm={async () => {
          if (confirm.id && confirm.to)
            await changeState(confirm.id, confirm.to);
          setConfirm({ open: false });
        }}
      />

      <Snackbar
        open={snack.open}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
        autoHideDuration={2000}
      >
        <Alert severity={snack.sev} variant="filled">
          {snack.msg}
        </Alert>
      </Snackbar>
    </Container>
  );
}
