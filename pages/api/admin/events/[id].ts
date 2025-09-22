import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]";
import { connectDB } from "@/lib/db";
import Event, { IEvent } from "@/models/Event";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions as any);
  if (!session) return res.status(401).json({ error: "unauthorized" });

  const { id } = req.query;
  await connectDB();
  const ev = await Event.findOne({
    _id: id,
    groupId: (session as any).groupDbId,
  }).lean<IEvent>();
  if (!ev) return res.status(404).json({ error: "not_found" });

  res.json({ ok: true, event: ev });
}
