import mongoose from "mongoose";

const uri = process.env.MONGODB_URI!;
if (!uri) throw new Error("MONGODB_URI no definido");

type ConnectionCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const shared = globalThis as typeof globalThis & { _mongoose?: ConnectionCache };
const cached: ConnectionCache = (shared._mongoose ??= { conn: null, promise: null });

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) cached.promise = mongoose.connect(uri).then((m) => m);
  cached.conn = await cached.promise;
  return cached.conn;
}
