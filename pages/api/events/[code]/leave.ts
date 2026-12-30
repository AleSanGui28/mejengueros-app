import type { IEnrollment } from "@/models/Event";
import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";
import { promoteFirstWaitlistSameRole } from "@/lib/events-domain";

const Body = z.object({
  deviceKey: z.string().optional(),
  enrollmentId: z.string().optional(),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") return res.status(405).end();
  const code = req.query.code;
  if (!code || typeof code !== "string")
    return res.status(400).json({ error: "invalid" });

  const parsed = Body.safeParse(JSON.parse(req.body || "{}"));
  if (!parsed.success) return res.status(400).json({ error: "invalid" });

  await connectDB();
  const event = await Event.findOne({ publicCode: code });
  if (!event) return res.status(404).json({ error: "not_found" });

  const idx = event.enrollments.findIndex(
    (e: IEnrollment) =>
      (parsed.data.enrollmentId &&
        String(e._id) === parsed.data.enrollmentId) ||
      (parsed.data.deviceKey && e.deviceKey === parsed.data.deviceKey)
  );
  if (idx < 0) return res.json({ ok: true });

  const removed = event.enrollments[idx];
  event.enrollments.splice(idx, 1);

  if (removed.status === "confirmed") {
    promoteFirstWaitlistSameRole(event, removed.role);
  }

  await event.save();
  return res.json({ ok: true });
}
