import type { IEnrollment } from "@/models/Event";
import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";
import { canConfirm } from "@/lib/events-domain";

const Body = z.object({
  name: z.string().min(2),
  role: z.enum(["field", "goalkeeper"]),
  deviceKey: z.string().optional(),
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
  if (event.state !== "open")
    return res.status(400).json({ error: "not_open" });

  const nameLC = parsed.data.name.trim().toLowerCase();
  const already = event.enrollments.find(
    (e: IEnrollment) =>
      (parsed.data.deviceKey && e.deviceKey === parsed.data.deviceKey) ||
      e.name.trim().toLowerCase() === nameLC
  );
  if (already) return res.json({ ok: true }); // idempotent

  const confirm = canConfirm(parsed.data.role, event);
  event.enrollments.push({
    name: parsed.data.name.trim(),
    role: parsed.data.role,
    status: confirm ? "confirmed" : "waitlist",
    deviceKey: parsed.data.deviceKey,
    createdAt: new Date(),
  });

  await event.save();
  return res.json({ ok: true });
}
