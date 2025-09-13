import NextAuth, { Session, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { verify } from "argon2";
import { connectDB } from "@/lib/db";
import Group from "@/models/Group";
import { JWT } from "next-auth/jwt";

export const authOptions: NextAuthOptions = {
  providers: [
    Credentials({
      name: "GroupLogin",
      credentials: { groupId: {}, password: {} },
      async authorize(creds) {
        await connectDB();
        if (!creds?.groupId || !creds?.password) return null;
        const group = await Group.findOne({ groupId: creds.groupId });
        if (!group) return null;
        const ok = await verify(group.passwordHash, creds.password);
        if (!ok) return null;
        return {
          id: group._id.toString(),
          groupId: group.groupId,
          name: group.name,
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }: { token: JWT; user?: any }) {
      if (user) {
        token.groupId = (user as any).groupId;
        token.groupDbId = (user as any).id;
      }
      return token;
    },
    async session({ session, token }: { session: Session; token: JWT }) {
      (session as any).groupId = token.groupId;
      (session as any).groupDbId = token.groupDbId;
      return session;
    },
  },
  pages: { signIn: "/" },
};
export default NextAuth(authOptions);
