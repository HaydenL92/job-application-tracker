import NextAuth, { type NextAuthOptions } from "next-auth";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GitHub({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
  ],
  // We'll store sessions in the DB since your Prisma schema includes Session
  session: { strategy: "database" },
  // You can add callbacks/pages later if you want custom behavior
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
