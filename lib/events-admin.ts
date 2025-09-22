import type { IEvent, Role } from "@/models/Event";

export function promoteAllPossible(event: IEvent) {
  // field
  let confirmedField = event.enrollments.filter(
    (e) => e.role === "field" && e.status === "confirmed"
  ).length;
  while (confirmedField < event.slots.field) {
    const idx = event.enrollments.findIndex(
      (e) => e.role === "field" && e.status === "waitlist"
    );
    if (idx < 0) break;
    event.enrollments[idx].status = "confirmed";
    confirmedField++;
  }
  // goalkeeper
  let confirmedGK = event.enrollments.filter(
    (e) => e.role === "goalkeeper" && e.status === "confirmed"
  ).length;
  while (confirmedGK < event.slots.goalkeeper) {
    const idx = event.enrollments.findIndex(
      (e) => e.role === "goalkeeper" && e.status === "waitlist"
    );
    if (idx < 0) break;
    event.enrollments[idx].status = "confirmed";
    confirmedGK++;
  }
}

export function moveEnrollment(
  event: IEvent,
  enrollmentId: string,
  toRole: Role
) {
  const i = event.enrollments.findIndex((e) => String(e._id) === enrollmentId);
  if (i < 0) return false;
  const was = event.enrollments[i];
  const confirmedInDest = event.enrollments.filter(
    (e) => e.role === toRole && e.status === "confirmed"
  ).length;
  const limit = toRole === "field" ? event.slots.field : event.slots.goalkeeper;
  event.enrollments[i].role = toRole;
  event.enrollments[i].status =
    confirmedInDest < limit ? "confirmed" : "waitlist";
  if (was.status === "confirmed") {
    const idx = event.enrollments.findIndex(
      (e) => e.role === was.role && e.status === "waitlist"
    );
    if (idx >= 0) event.enrollments[idx].status = "confirmed";
  }
  return true;
}

export function removeEnrollment(event: IEvent, enrollmentId: string) {
  const i = event.enrollments.findIndex((e) => String(e._id) === enrollmentId);
  if (i < 0) return false;
  const was = event.enrollments[i];
  event.enrollments.splice(i, 1);
  if (was.status === "confirmed") {
    const idx = event.enrollments.findIndex(
      (e) => e.role === was.role && e.status === "waitlist"
    );
    if (idx >= 0) event.enrollments[idx].status = "confirmed";
  }
  return true;
}
