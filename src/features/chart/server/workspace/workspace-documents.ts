import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { workspaceDocuments } from "@/db/schema/chart";
import type { AuthSession } from "@/features/auth/schemas/auth.schema";
import { profileIdFor } from "@/features/auth/server/profile";
import { ApiError } from "@/lib/server/api-error";
import { schemaForKey } from "../../persistence/document-keys";

function schemaOrThrow(key: string) {
  const schema = schemaForKey(key);
  if (!schema) throw new ApiError("That document does not exist.", 400);
  return schema;
}

export async function readDocument(session: AuthSession, key: string) {
  const schema = schemaOrThrow(key);
  const profileId = await profileIdFor(session);
  const [row] = await getDb()
    .select({ data: workspaceDocuments.data, updatedAt: workspaceDocuments.updatedAt })
    .from(workspaceDocuments)
    .where(and(eq(workspaceDocuments.profileId, profileId), eq(workspaceDocuments.key, key)))
    .limit(1);
  const parsed = row ? schema.safeParse(row.data) : null;
  return parsed?.success ? { data: parsed.data, updatedAt: row.updatedAt.getTime() } : { data: null, updatedAt: null };
}

export async function writeDocument(session: AuthSession, key: string, data: unknown) {
  const parsed = schemaOrThrow(key).safeParse(data);
  if (!parsed.success) throw new ApiError("That change could not be saved because it was not valid.", 400);
  const profileId = await profileIdFor(session);
  const updatedAt = new Date();
  await getDb()
    .insert(workspaceDocuments)
    .values({ profileId, key, data: parsed.data, updatedAt })
    .onConflictDoUpdate({ target: [workspaceDocuments.profileId, workspaceDocuments.key], set: { data: parsed.data, updatedAt } });
  return { updatedAt: updatedAt.getTime() };
}
