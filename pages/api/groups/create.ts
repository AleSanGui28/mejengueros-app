import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { hash } from "argon2";
import crypto from "node:crypto";
import { connectDB } from "@/lib/db";
import Group from "@/models/Group";

const schema = z.object({
  name: z.string().min(3),
  groupId: z.string().regex(/^[a-z0-9-]{3,32}$/),
  password: z.string().min(8),
});

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") return res.status(405).end();
  await connectDB();
  const parsed = schema.safeParse(JSON.parse(req.body || "{}"));
  if (!parsed.success) return res.status(400).json({ error: "invalid" });

  const exists = await Group.findOne({ groupId: parsed.data.groupId });
  if (exists) return res.status(409).json({ error: "groupId_taken" });

  const passwordHash = await hash(parsed.data.password);
  const recoveryToken = crypto.randomUUID() + crypto.randomUUID();
  const recoveryTokenHash = await hash(recoveryToken);

  const group = await Group.create({
    name: parsed.data.name,
    groupId: parsed.data.groupId,
    passwordHash,
    recoveryTokenHash,
  });

  res.json({
    ok: true,
    group: {
      id: group._id.toString(),
      groupId: group.groupId,
      name: group.name,
    },
    recoveryToken, // ¡mostrar una sola vez en la UI!
  });
}
