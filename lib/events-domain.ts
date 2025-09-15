import type { IEvent, Role } from "@/models/Event";

export function countsByRole(event: IEvent) {
  const confirmedField = event.enrollments.filter(
    (e) => e.role === "field" && e.status === "confirmed"
  ).length;
  const confirmedGK = event.enrollments.filter(
    (e) => e.role === "goalkeeper" && e.status === "confirmed"
  ).length;
  return { confirmedField, confirmedGK };
}

export function canConfirm(role: Role, event: IEvent) {
  const { confirmedField, confirmedGK } = countsByRole(event);
  return role === "field"
    ? confirmedField < event.slots.field
    : confirmedGK < event.slots.goalkeeper;
}

export function promoteFirstWaitlistSameRole(event: IEvent, role: Role) {
  const idx = event.enrollments.findIndex(
    (e) => e.role === role && e.status === "waitlist"
  );
  if (idx >= 0) event.enrollments[idx].status = "confirmed";
}

export function makePublicCode(title: string, whenISO: string) {
  const dt = new Date(whenISO);
  const wd = ["dom", "lun", "mar", "mie", "jue", "vie", "sab"][dt.getUTCDay()];
  const hh = dt.getUTCHours().toString().padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 7);
  return `${wd}-${hh}h-${rand}`;
}
