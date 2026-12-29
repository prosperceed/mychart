import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getServerEnv } from "@/lib/env";
import type { AuthSession, UserRole } from "../schemas/auth.schema";
import { createSessionToken, verifySessionToken } from "./session-token";

export const SESSION_COOKIE_NAME = "mychart_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7;

export function isMockAuthMode(): boolean {
  const { NEON_AUTH_BASE_URL } = getServerEnv();
  return new URL(NEON_AUTH_BASE_URL).hostname === "auth.mock.neon.tech";
}

export async function getSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  await connection();
  const { NEON_AUTH_COOKIE_SECRET } = getServerEnv();
  return verifySessionToken(token, NEON_AUTH_COOKIE_SECRET);
}

export async function requireUser(): Promise<AuthSession> {
  const session = await getSession();
  if (!session) {
    redirect("/sign-in");
  }
  return session;
}

export async function requireAdmin(): Promise<AuthSession> {
  const session = await requireUser();
  if (session.role !== "admin") {
    redirect("/workspace");
  }
  return session;
}

export function assertOwner(
  resourceUserId: string,
  currentUserId: string,
): void {
  if (resourceUserId !== currentUserId) {
    throw new Error("Forbidden: resource belongs to another user");
  }
}

export async function setSessionCookie(input: {
  userId: string;
  email: string;
  displayName: string;
  role?: UserRole;
}): Promise<AuthSession> {
  const env = getServerEnv();
  const now = Date.now();
  const session: AuthSession = {
    userId: input.userId,
    email: input.email,
    displayName: input.displayName,
    role: input.role ?? "trader",
    issuedAt: now,
    expiresAt: now + SESSION_DURATION_MS,
    mode: isMockAuthMode() ? "mock" : "neon",
  };

  const token = createSessionToken(session, env.NEON_AUTH_COOKIE_SECRET);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production" && !isMockAuthMode(),
    path: "/",
    maxAge: SESSION_DURATION_MS / 1000,
  });

  return session;
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
