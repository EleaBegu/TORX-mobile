import "server-only";
import type { DefaultSession, NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";

function envValue(name: "GITHUB_ID" | "GITHUB_SECRET" | "NEXTAUTH_SECRET") {
  const value = process.env[name];
  return value?.trim() || null;
}

const githubId = envValue("GITHUB_ID");
const githubSecret = envValue("GITHUB_SECRET");
const nextAuthSecret = envValue("NEXTAUTH_SECRET");

export const authOptions: NextAuthOptions = {
  secret: nextAuthSecret ?? "torx-local-development-secret-change-before-production",
  providers:
    githubId && githubSecret
      ? [
          GitHubProvider({
            clientId: githubId,
            clientSecret: githubSecret,
          }),
        ]
      : [],
  session: { strategy: "jwt", maxAge: 2 * 60 * 60 },
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
};

declare module "next-auth" {
  interface Session {
    user: { id: string } & DefaultSession["user"];
  }
}
