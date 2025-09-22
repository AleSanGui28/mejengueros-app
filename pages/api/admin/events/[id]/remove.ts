import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";
import { removeEnrollment } from "@/lib/events-admin";

const Body = z.object({ enrollmentId: z.string().min(5) });

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") return res.status(405).end();
  const session = await getServerSession(req, res, authOptions as any);
  if (!session) return res.status(401).json({ error: "unauthorized" });

  const { id } = req.query;
  const parsed = Body.safeParse(JSON.parse(req.body || "{}"));
  if (!parsed.success) return res.status(400).json({ error: "invalid" });

  await connectDB();
  const ev = await Event.findOne({
    _id: id,
    groupId: (session as any).groupDbId,
  });
  if (!ev) return res.status(404).json({ error: "not_found" });

  const ok = removeEnrollment(ev as any, parsed.data.enrollmentId);
  if (!ok) return res.status(400).json({ error: "enrollment_not_found" });

  await ev.save();
  res.json({ ok: true });
}
