import type { HydratedDocument } from "mongoose";
import Event from "@/models/Event";

export function countsByRole(event: HydratedDocument<any>) {
  const confirmedField = event.enrollments.filter(
    (e: any) => e.role === "field" && e.status === "confirmed"
  ).length;
  const confirmedGK = event.enrollments.filter(
    (e: any) => e.role === "goalkeeper" && e.status === "confirmed"
  ).length;
  return { confirmedField, confirmedGK };
}

export function canConfirm(
  role: "field" | "goalkeeper",
  event: HydratedDocument<any>
) {
  const { confirmedField, confirmedGK } = countsByRole(event);
  return role === "field"
    ? confirmedField < event.slots.field
    : confirmedGK < event.slots.goalkeeper;
}

export function promoteFirstWaitlistSameRole(
  event: HydratedDocument<any>,
  role: "field" | "goalkeeper"
) {
  const idx = event.enrollments.findIndex(
    (e: any) => e.role === role && e.status === "waitlist"
  );
  if (idx >= 0) event.enrollments[idx].status = "confirmed";
}

export function makePublicCode(title: string, whenISO: string) {
  // ex: "mie-20h", plus 5 random chars
  const dt = new Date(whenISO);
  const weekday = ["dom", "lun", "mar", "mie", "jue", "vie", "sab"][
    dt.getUTCDay()
  ];
  const hh = dt.getUTCHours().toString().padStart(2, "0");
  const code = Math.random().toString(36).slice(2, 7);
  return `${weekday}-${hh}h-${code}`;
}
