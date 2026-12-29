"use server";

import { createHash } from "node:crypto";
import { redirect } from "next/navigation";
import { signInSchema } from "../schemas/auth.schema";
import {
  clearSessionCookie,
  isMockAuthMode,
  setSessionCookie,
} from "./session";

export interface AuthActionState {
  error: string | null;
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    displayName: formData.get("displayName"),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { error: firstIssue?.message ?? "Please check your sign-in details" };
  }

  if (!isMockAuthMode()) {
    return {
      error:
        "Live Neon Auth endpoint is configured. Connect @neondatabase/auth handler before signing in.",
    };
  }

  const userId = `mock_${createHash("sha256").update(parsed.data.email).digest("hex").slice(0, 16)}`;

  await setSessionCookie({
    userId,
    email: parsed.data.email,
    displayName: parsed.data.displayName,
  });

  redirect("/workspace");
}

export async function signOutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/");
}
