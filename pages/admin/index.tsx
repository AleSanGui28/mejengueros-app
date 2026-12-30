// pages/admin/index.tsx
"use client";
import { getSession, signOut } from "next-auth/react";
import type { GetServerSideProps } from "next";
import Link from "next/link";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Stack,
  Typography,
  LinearProgress,
} from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import EventIcon from "@mui/icons-material/Event";
import AddIcon from "@mui/icons-material/Add";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import SportsSoccerIcon from "@mui/icons-material/SportsSoccer";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import PercentIcon from "@mui/icons-material/Percent";
import Logo from "@/components/Logo";

export default function AdminHome({ groupId }: { groupId: string }) {
  const theme = useTheme();

  // 📊 Datos dummy (conecta a tu API cuando lo tengas)
  const summary = {
    totalPlayers: 26,
    avgAttendance: 78, // %
    fillRateLastEvent: 85, // %
    streak: "+3", // últimas 3 con cupos llenos
    topPositions: ["Delantero", "Portero"],
  };

  const upcoming: Array<{
    id: string;
    title: string;
    when: string;
    location?: string;
    state: "OPEN" | "LOCKED" | "CLOSED";
  }> = [];

  const recent: Array<{ text: string; time: string }> = [];

  const cardSx = {
    flex: 1,
    bgcolor: "background.paper",
    color: "text.primary",
    borderRadius: 3,
    boxShadow: "0 20px 50px rgba(0,0,0,.25)",
  } as const;

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Header sticky */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backdropFilter: "blur(8px)",
          background:
            "linear-gradient(180deg, rgba(13,27,42,0.92) 0%, rgba(13,27,42,0.78) 100%)",
          borderBottom: `1px solid ${alpha("#fff", 0.06)}`,
        }}
      >
        <Container
          sx={{
            py: 1.5,
            flexDirection: { xs: "column", md: "row" },
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Logo size={28} />
            <Typography
              variant="subtitle1"
              color="common.white"
              fontWeight={700}
            >
              Panel del grupo: {groupId}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" justifyContent="center">
            <Button
              component={Link}
              href="/admin/events"
              startIcon={<EventIcon />}
              variant="contained"
              color="secondary"
            >
              Eventos
            </Button>
            <Button
              component={Link}
              href="/admin/events/new"
              startIcon={<AddIcon />}
              variant="outlined"
              color="primary"
              sx={{
                bgcolor: "#fff",
                color: "primary.main",
                ":hover": { bgcolor: "#F8FAFC" },
              }}
            >
              Crear evento
            </Button>
            <Button
              variant="outlined"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Cerrar sesión
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Contenido */}
      <Container sx={{ py: 4 }}>
        {/* KPIs: Resumen del grupo */}
        <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
          <KpiCard
            icon={<PeopleAltIcon />}
            label="Jugadores"
            value={summary.totalPlayers}
            tone="primary"
          />
          <KpiCard
            icon={<PercentIcon />}
            label="Asistencia promedio"
            value={`${summary.avgAttendance}%`}
            barValue={summary.avgAttendance}
            tone="green"
          />
          <KpiCard
            icon={<SportsSoccerIcon />}
            label="Cupos llenos último evento"
            value={`${summary.fillRateLastEvent}%`}
            barValue={summary.fillRateLastEvent}
            tone="purple"
            foot={`Racha ${summary.streak}`}
          />
        </Stack>

        {/* Próximos eventos + Actividad */}
        <Stack
          direction={{ xs: "column", lg: "row" }}
          spacing={3}
          alignItems="stretch"
          sx={{ mt: 3 }}
        >
          {/* Próximos eventos */}
          <Card sx={{ ...cardSx, flex: 1 }}>
            <CardContent>
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
              >
                <Typography variant="h6" fontWeight={800}>
                  Próximos eventos
                </Typography>
                <Button
                  component={Link}
                  href="/admin/events"
                  size="small"
                  variant="text"
                  color="secondary"
                  startIcon={<TrendingUpIcon />}
                >
                  Ver todos
                </Button>
              </Stack>

              <Stack spacing={1.5} sx={{ mt: 2 }}>
                {upcoming.map((ev) => (
                  <Box
                    key={ev.id}
                    sx={{
                      p: 1.25,
                      borderRadius: 2,
                      border: `1px solid ${alpha("#0F172A", 0.08)}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 2,
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography fontWeight={700} noWrap>
                        {ev.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        noWrap
                        sx={{ mt: 0.25 }}
                      >
                        {ev.when} {ev.location ? `• ${ev.location}` : ""}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box
                        sx={{
                          px: 1,
                          py: 0.25,
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 700,
                          bgcolor: alpha(
                            ev.state === "OPEN"
                              ? theme.palette.success.main
                              : ev.state === "LOCKED"
                              ? theme.palette.warning.main
                              : theme.palette.error.main,
                            0.15
                          ),
                          color:
                            ev.state === "OPEN"
                              ? theme.palette.success.main
                              : ev.state === "LOCKED"
                              ? theme.palette.warning.main
                              : theme.palette.error.main,
                        }}
                      >
                        {ev.state}
                      </Box>
                      <Button
                        component={Link}
                        href={`/admin/events/${ev.id}`}
                        size="small"
                        variant="contained"
                        color="secondary"
                        sx={{ borderRadius: 2 }}
                      >
                        Ver detalles
                      </Button>
                    </Stack>
                  </Box>
                ))}
              </Stack>

              {/* Interacción vacía elegante */}
              {upcoming.length === 0 && (
                <Box sx={{ mt: 1.5, color: "text.secondary" }}>
                  Aún no hay más eventos programados.
                </Box>
              )}
            </CardContent>
          </Card>

          <Card sx={{ ...cardSx, flex: 1 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={800}>
                Actividad reciente
              </Typography>
              <Stack spacing={1.2} sx={{ mt: 1.5 }}>
                {recent.map((r, idx) => (
                  <ActivityItem key={idx} text={r.text} time={r.time} />
                ))}
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" color="text.secondary">
                Posiciones más solicitadas
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
                {["Delantero", "Defensa", "Portero"].map((p) => (
                  <Chip
                    key={p}
                    label={p}
                    sx={{
                      bgcolor: "#F1F5F9",
                      color: "#0F172A",
                      borderRadius: 999,
                      fontWeight: 600,
                    }}
                  />
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Container>
    </Box>
  );
}

function KpiCard({
  icon,
  label,
  value,
  barValue,
  tone = "primary",
  foot,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  barValue?: number;
  tone?: "primary" | "green" | "purple";
  foot?: string;
}) {
  const theme = useTheme();
  const color =
    tone === "purple"
      ? theme.palette.secondary.main
      : theme.palette.primary.main;

  return (
    <Card
      sx={{
        flex: 1,
        bgcolor: "background.paper",
        borderRadius: 3,
        boxShadow: "0 20px 50px rgba(0,0,0,.25)",
      }}
    >
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              display: "grid",
              placeItems: "center",
              bgcolor: alpha(color, 0.15),
              color,
            }}
          >
            {icon}
          </Box>
          <Typography color="text.secondary" fontWeight={600}>
            {label}
          </Typography>
        </Stack>

        <Typography variant="h5" fontWeight={800} sx={{ mt: 1 }}>
          {value}
        </Typography>

        {typeof barValue === "number" && (
          <Box sx={{ mt: 1 }}>
            <LinearProgress
              variant="determinate"
              value={barValue}
              sx={{
                height: 8,
                borderRadius: 999,
                backgroundColor: alpha(color, 0.12),
                "& .MuiLinearProgress-bar": {
                  backgroundColor: color,
                  borderRadius: 999,
                },
              }}
            />
          </Box>
        )}

        {foot && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 1, display: "block" }}
          >
            {foot}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}

function ActivityItem({ text, time }: { text: string; time: string }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <Box
        sx={{ width: 8, height: 8, borderRadius: 999, bgcolor: "#7C3AED" }}
      />
      <Box sx={{ flex: 1 }}>
        <Typography fontWeight={600}>{text}</Typography>
        <Typography variant="caption" color="#64748B">
          {time}
        </Typography>
      </Box>
    </Stack>
  );
}

export const getServerSideProps: GetServerSideProps = async (ctx) => {
  const session = await getSession(ctx);
  if (!session)
    return { redirect: { destination: "/admin/login", permanent: false } };
  return { props: { groupId: session.groupId || "" } };
};
