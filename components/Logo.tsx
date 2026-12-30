import * as React from "react";
import { Box } from "@mui/material";

export default function Logo({
  size = 140,
  type = "shield",
}: {
  size?: number;
  type?: "shield" | "os";
}) {
  return (
    <Box
      component="img"
      src={type && type === "shield" ? "/logo_escudo.png" : "/icon-512.png"}
      alt="Logo mejenguerOS"
      sx={{
        height: size,
        width: "auto",
        display: "block",
        mx: "auto",
        filter: "drop-shadow(0 10px 20px rgba(0,0,0,.45))",
        userSelect: "none",
      }}
    />
  );
}
