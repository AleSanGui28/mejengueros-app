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
  Snackbar,
  Alert,
  TextField,
  MenuItem,
  CardActionArea,
  Box,
  Divider,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import LinkIcon from "@mui/icons-material/Link";
import ShareIcon from "@mui/icons-material/Share";
import LockOpenTwoToneIcon from "@mui/icons-material/LockOpenTwoTone";
import LockIcon from "@mui/icons-material/Lock";
import CancelIcon from "@mui/icons-material/Cancel";
import AddIcon from "@mui/icons-material/Add";
import HomeIcon from "@mui/icons-material/Home";
import StatusChip from "@/components/StatusChip";
import ConfirmDialog from "@/components/ConfirmDialog";
import { fmtCR } from "@/lib/format";
import { useRouter } from "next/router";
import Logo from "@/components/Logo";

type EventSummary = {
  id: string;
  title: string;
  when: string;
  state: "open" | "locked" | "closed";
  publicCode: string;
};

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
  const theme = useTheme();
  const router = useRouter();

  // Filtros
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

  const events: EventSummary[] = data?.events || [];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      {/* HEADER con logo y navegación */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backdropFilter: "blur(10px)",
          background:
            "linear-gradient(180deg, rgba(13,27,42,0.92) 0%, rgba(13,27,42,0.78) 100%)",
          borderBottom: `1px solid ${alpha("#fff", 0.06)}`,
        }}
      >
        <Container
          sx={{
            py: 1.5,
            flexDirection: { xs: "column", sm: "row" },
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Logo size={36} type="os" />
            <Typography
              variant="subtitle1"
              color="common.white"
              fontWeight={700}
            >
              Eventos del grupo
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1}>
            <Button
              component={Link}
              href="/admin"
              startIcon={<HomeIcon />}
              variant="outlined"
              color="primary"
              sx={{
                bgcolor: "#fff",
                color: "primary.main",
                ":hover": { bgcolor: "#F8FAFC" },
              }}
            >
              Inicio
            </Button>

            <Button
              component={Link}
              href="/admin/events/new"
              startIcon={<AddIcon />}
              variant="contained"
              color="secondary"
              sx={{
                px: 3,
                borderRadius: 10,
                boxShadow: `0 8px 16px ${alpha(
                  theme.palette.secondary.main,
                  0.25
                )}`,
              }}
            >
              Crear
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* CONTENIDO */}
      <Container sx={{ py: 4 }}>
        {/* Barra de filtros */}
        <Box
          sx={{
            p: 2,
            bgcolor: "background.paper",
            borderRadius: 3,
            boxShadow: "0 10px 30px rgba(0,0,0,.25)",
            mb: 3,
          }}
        >
          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", lg: "center" }}
          >
            <TextField
              fullWidth
              placeholder="Buscar por título…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              sx={{ width: { xs: "100%", lg: "auto" } }}
            >
              <TextField
                label="Desde"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: 180 }}
              />
              <TextField
                label="Hasta"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: 180 }}
              />
              <TextField
                select
                label="Estado"
                value={state}
                onChange={(e) => setState(e.target.value as typeof state)}
                sx={{ minWidth: 160 }}
              >
                <MenuItem value="">Todos</MenuItem>
                <MenuItem value="open">Abierto</MenuItem>
                <MenuItem value="locked">Bloqueado</MenuItem>
                <MenuItem value="closed">Cerrado</MenuItem>
              </TextField>
            </Stack>
          </Stack>
        </Box>

        {/* Cards */}
        {isLoading ? (
          <Typography color="common.white">Cargando…</Typography>
        ) : events.length === 0 ? (
          <Card sx={{ bgcolor: "background.paper", borderRadius: 3, p: 2 }}>
            <CardContent sx={{ textAlign: "center" }}>
              <Typography variant="h6" fontWeight={800}>
                No hay eventos que coincidan
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                Ajustá los filtros o creá un nuevo evento.
              </Typography>
              <Button
                component={Link}
                href="/admin/events/new"
                startIcon={<AddIcon />}
                variant="outlined"
                color="primary"
                sx={{
                  mt: 2,
                  borderColor: "#E2E8F0",
                  color: "primary.main",
                  bgcolor: "#fff",
                  ":hover": { bgcolor: "#F8FAFC", borderColor: "#CBD5E1" },
                }}
              >
                Crear evento
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
            {events.map((e) => (
              <Card
                key={e.id}
                sx={{
                  bgcolor: "background.paper",
                  borderRadius: 3,
                  boxShadow: "0 10px 30px rgba(0,0,0,.20)",
                }}
              >
                <CardContent>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={2}
                  >
                    <CardActionArea
                      onClick={() => router.push("/admin/events/" + e.id)}
                      sx={{ minWidth: 0, textAlign: "left" }}
                    >
                      <Typography variant="subtitle1" fontWeight={700} noWrap>
                        {e.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        noWrap
                      >
                        {fmtCR(e.when)}
                      </Typography>
                      <Box sx={{ mt: 0.5 }}>
                        <StatusChip state={e.state} />
                      </Box>
                    </CardActionArea>

                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Tooltip title="Abrir">
                        <span>
                          <IconButton
                            onClick={(ev) => {
                              ev.stopPropagation();
                              changeState(e.id, "open");
                            }}
                            disabled={e.state === "open"}
                            color="success"
                            size="small"
                          >
                            <LockOpenTwoToneIcon fontSize="small" />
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
                            size="small"
                          >
                            <LockIcon fontSize="small" />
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
                            size="small"
                          >
                            <CancelIcon fontSize="small" />
                          </IconButton>
                        </span>
                      </Tooltip>

                      <Divider
                        flexItem
                        orientation="vertical"
                        sx={{ mx: 0.5, opacity: 0.2 }}
                      />

                      <Tooltip title="Copiar link público">
                        <IconButton
                          onClick={(ev) => {
                            ev.stopPropagation();
                            copyLink(e.publicCode);
                          }}
                          size="small"
                        >
                          <LinkIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Compartir">
                        <IconButton
                          onClick={(ev) => {
                            ev.stopPropagation();
                            shareLink(e.publicCode, e.title);
                          }}
                          size="small"
                        >
                          <ShareIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Stack>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 1 }}
                  >
                    /e/{e.publicCode}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}

        {/* Diálogo y Snack */}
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
    </Box>
  );
}
