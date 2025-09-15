import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";
import Group from "@/models/Group";
import { makePublicCode } from "@/lib/events-domain";

const CreateEventSchema = z.object({
  title: z.string().min(3),
  when: z.string().datetime(), // ISO string
  location: z.string().optional(),
  slotsField: z.number().int().min(0).max(99).default(12),
  slotsGoalkeeper: z.number().int().min(0).max(10).default(2),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") return res.status(405).end();

  const session = await getServerSession(req, res, authOptions as any);
  if (!session) return res.status(401).json({ error: "unauthorized" });

  const parsed = CreateEventSchema.safeParse(JSON.parse(req.body || "{}"));
  if (!parsed.success) return res.status(400).json({ error: "invalid" });

  await connectDB();

  const group = await Group.findById((session as any).groupDbId);
  if (!group) return res.status(401).json({ error: "group_not_found" });

  const publicCode = makePublicCode(parsed.data.title, parsed.data.when);

  const ev = await Event.create({
    groupId: group._id,
    title: parsed.data.title,
    when: new Date(parsed.data.when),
    location: parsed.data.location,
    slots: {
      field: parsed.data.slotsField,
      goalkeeper: parsed.data.slotsGoalkeeper,
    },
    enrollments: [],
    state: "open",
    publicCode,
  });

  return res.json({
    ok: true,
    event: { id: ev._id.toString(), publicCode: ev.publicCode },
  });
}
