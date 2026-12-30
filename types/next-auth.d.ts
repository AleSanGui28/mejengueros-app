import type { DefaultSession } from "next-auth";
import { JWT as DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface User {
    groupId?: string;
  }

  interface Session extends DefaultSession {
    groupId?: string;
    groupDbId?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    groupId?: string;
    groupDbId?: string;
  }
}
