import type { FilterQuery } from "mongoose";
import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]";
import { connectDB } from "@/lib/db";
import Event, { type IEvent } from "@/models/Event";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ error: "unauthorized" });
  await connectDB();

  const {
    query = "",
    from,
    to,
    state,
  } = req.query as {
    query?: string;
    from?: string;
    to?: string;
    state?: "open" | "locked" | "closed" | "";
  };

  const filter: FilterQuery<IEvent> = { groupId: session.groupDbId };

  if (query) {
    filter.title = { $regex: query, $options: "i" };
  }
  if (state) {
    filter.state = state;
  }
  if (from || to) {
    filter.when = {};
    if (from) filter.when.$gte = new Date(from);
    if (to) filter.when.$lte = new Date(to);
  }

  const events = await Event.find(filter)
    .sort({ when: -1 })
    .limit(100) // ajusta si quieres paginado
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
