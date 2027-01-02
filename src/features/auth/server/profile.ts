import "server-only";
import { cache } from "react";
import { getDb } from "@/db";
import { profiles } from "@/db/schema/users";
import type { AuthSession } from "../schemas/auth.schema";

export const profileIdFor = cache(async (session: AuthSession): Promise<string> => {
  const [row] = await getDb()
    .insert(profiles)
    .values({ authUserId: session.userId, email: session.email, displayName: session.displayName })
    .onConflictDoUpdate({ target: profiles.authUserId, set: { updatedAt: new Date() } })
    .returning({ id: profiles.id });
  return row.id;
});
