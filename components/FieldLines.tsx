import * as React from "react";
import { Box } from "@mui/material";

export default function FieldLines({
  opacity = 0.15,
  stroke = "#FFFFFF",
  strokeWidth = 2,
}: {
  opacity?: number;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <Box
      component="svg"
      viewBox="0 0 400 400"
      sx={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity,
        pointerEvents: "none",
      }}
    >
      {/* Bordes exteriores */}
      <rect
        x="20"
        y="20"
        width="360"
        height="360"
        rx="20"
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth + 1}
      />

      {/* Línea central */}
      <line
        x1="200"
        y1="20"
        x2="200"
        y2="380"
        stroke={stroke}
        strokeWidth={strokeWidth}
      />

      {/* Círculo central */}
      <circle
        cx="200"
        cy="200"
        r="28"
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
      />

      {/* Áreas (porterías) */}
      <rect
        x="20"
        y="140"
        width="60"
        height="120"
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
      <rect
        x="320"
        y="140"
        width="60"
        height="120"
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    </Box>
  );
}
