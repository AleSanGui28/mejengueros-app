import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../../auth/[...nextauth]";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";
import { promoteAllPossible } from "@/lib/events-admin";

const Body = z.object({
  field: z.number().int().min(0).max(99).optional(),
  goalkeeper: z.number().int().min(0).max(10).optional(),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "PATCH") return res.status(405).end();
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

  ev.slots = {
    field: parsed.data.field ?? ev.slots.field,
    goalkeeper: parsed.data.goalkeeper ?? ev.slots.goalkeeper,
  };
  promoteAllPossible(ev as any);
  await ev.save();
  res.json({ ok: true });
}
