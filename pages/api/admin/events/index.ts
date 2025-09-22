import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]";
import { connectDB } from "@/lib/db";
import Event from "@/models/Event";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions as any);
  if (!session) return res.status(401).json({ error: "unauthorized" });
  await connectDB();
  const events = await Event.find({ groupId: (session as any).groupDbId })
    .sort({ when: -1 })
    .limit(30)
    .lean();
  res.json({
    ok: true,
    events: events.map((e) => ({
      id: String(e._id),
      title: e.title,
      when: e.when,
      state: e.state,
      publicCode: e.publicCode,
    })),
  });
}
