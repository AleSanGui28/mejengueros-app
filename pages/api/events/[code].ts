import type { NextApiRequest, NextApiResponse } from "next";
import { connectDB } from "@/lib/db";
import Event, { IEvent } from "@/models/Event";
import { countsByRole } from "@/lib/events-domain";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") return res.status(405).end();
  const code = req.query.code;
  if (!code || typeof code !== "string")
    return res.status(400).json({ error: "invalid" });

  await connectDB();

  // ⬇️ TIPADO del lean()
  const event = await Event.findOne({ publicCode: code }).lean<IEvent>();
  if (!event) return res.status(404).json({ error: "not_found" });

  const { confirmedField, confirmedGK } = countsByRole(event);

  return res.json({
    ok: true,
    event: {
      title: event.title,
      when: event.when,
      location: event.location,
      state: event.state,
      slots: event.slots,
      confirmed: { field: confirmedField, goalkeeper: confirmedGK },
      lists: {
        field: {
          confirmed: event.enrollments.filter(
            (e) => e.role === "field" && e.status === "confirmed"
          ),
          waitlist: event.enrollments.filter(
            (e) => e.role === "field" && e.status === "waitlist"
          ),
        },
        goalkeeper: {
          confirmed: event.enrollments.filter(
            (e) => e.role === "goalkeeper" && e.status === "confirmed"
          ),
          waitlist: event.enrollments.filter(
            (e) => e.role === "goalkeeper" && e.status === "waitlist"
          ),
        },
      },
    },
  });
}
