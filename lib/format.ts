export const crFormatter = new Intl.DateTimeFormat("es-CR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Costa_Rica",
});

export function fmtCR(d: Date | string | number) {
  const dt = typeof d === "string" || typeof d === "number" ? new Date(d) : d;
  return crFormatter.format(dt);
}
