import type { NextAuthConfig } from "next-auth";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { db } from "@/lib/db";
import { hashPassword, isHashed, verifyPassword } from "@/lib/password";

const credentialsConfig = Credentials({
  name: "Credentials",
  credentials: {
    name: { label: "User Name" },
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" },
  },

  async authorize(credentials: any) {
    const { name, email, password, isLogin } = credentials;
    const user = await db.user.findUnique({
      where: {
        email,
      },
    });
    if (isLogin === "false" && !user) {
      if (!name?.trim() || !email || !password) return null;
      // Someone has to be able to approve: the very first account becomes the admin.
      const isFirst = (await db.user.count()) === 0;
      const settings = await db.settings.findUnique({ where: { id: "app" } });
      const result = await db.user.create({
        data: {
          name,
          email,
          password: await hashPassword(password),
          isAdmin: isFirst,
          pending: !isFirst && !settings?.autoApprove,
        },
      });

      if (result) return result;
      return null;
    } else if (user && password && (await verifyPassword(password, user.password))) {
      if (!isHashed(user.password)) {
        await db.user.update({
          where: { id: user.id },
          data: { password: await hashPassword(password) },
        });
      }
      return user;
    } else {
      return null;
    }
  },
});
const config = {
  providers: [credentialsConfig],
  callbacks: {
    // Identify users by id: the email in the token goes stale when it is changed.
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
} satisfies NextAuthConfig;

export const { handlers, auth, signIn, signOut } = NextAuth(config);
