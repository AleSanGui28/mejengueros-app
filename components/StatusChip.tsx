"use client";
import { Chip } from "@mui/material";

export default function StatusChip({
  state,
}: {
  state: "open" | "locked" | "closed";
}) {
  const map = {
    open: {
      label: "Abierto",
      color: "success" as const,
      variant: "filled" as const,
    },
    locked: {
      label: "Bloqueado",
      color: "warning" as const,
      variant: "outlined" as const,
    },
    closed: {
      label: "Cerrado",
      color: "default" as const,
      variant: "outlined" as const,
    },
  };
  const c = map[state] ?? map.closed;
  return (
    <Chip size="small" label={c.label} color={c.color} variant={c.variant} />
  );
}
