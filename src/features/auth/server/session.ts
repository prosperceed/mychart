import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { profiles } from "@/db/schema/users";
import { auth } from "@/lib/auth/server";
import { sessionSchema, type AuthSession } from "../schemas/auth.schema";

export async function getSession(): Promise<AuthSession | null> {
  const { data } = await auth.getSession();
  const user = data?.user;
  if (!user) return null;
  const parsed = sessionSchema.safeParse({
    userId: user.id,
    email: user.email,
    displayName: user.name?.trim() || user.email.split("@")[0],
    image: user.image ?? null,
  });
  return parsed.success ? parsed.data : null;
}

export async function requireUser(): Promise<AuthSession> {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}

export async function requireAdmin(): Promise<AuthSession> {
  const session = await requireUser();
  const [profile] = await getDb()
    .select({ role: profiles.role, status: profiles.status })
    .from(profiles)
    .where(eq(profiles.authUserId, session.userId))
    .limit(1);
  if (profile?.role !== "admin" || profile.status !== "active") redirect("/workspace");
  return session;
}
