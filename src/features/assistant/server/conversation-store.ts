import "server-only";
import { and, desc, eq, notInArray } from "drizzle-orm";
import { getDb } from "@/db";
import { assistantConversations } from "@/db/schema/assistant";
import type { AuthSession } from "@/features/auth/schemas/auth.schema";
import { profileIdFor } from "@/features/auth/server/profile";
import { ApiError } from "@/lib/server/api-error";
import { MAX_CONVERSATIONS, turnSchema, type Conversation, type SavedConversation } from "../schemas/conversation.schema";

const table = assistantConversations;
const notFound = () => new ApiError("That conversation was not found.", 404);

export async function listConversations(session: AuthSession) {
  const profileId = await profileIdFor(session);
  const rows = await getDb()
    .select({ id: table.id, title: table.title, updatedAt: table.updatedAt })
    .from(table)
    .where(eq(table.profileId, profileId))
    .orderBy(desc(table.updatedAt))
    .limit(MAX_CONVERSATIONS);
  return { conversations: rows.map((row) => ({ ...row, updatedAt: row.updatedAt.getTime() })) };
}

export async function readConversation(session: AuthSession, id: string): Promise<SavedConversation> {
  const profileId = await profileIdFor(session);
  const [row] = await getDb()
    .select()
    .from(table)
    .where(and(eq(table.id, id), eq(table.profileId, profileId)))
    .limit(1);
  if (!row) throw notFound();
  const turns = row.turns.flatMap((turn) => {
    const parsed = turnSchema.safeParse(turn);
    return parsed.success ? [parsed.data] : [];
  });
  return { id: row.id, title: row.title, turns, updatedAt: row.updatedAt.getTime() };
}

export async function saveConversation(session: AuthSession, conversation: Conversation) {
  const profileId = await profileIdFor(session);
  const updatedAt = new Date();
  const db = getDb();
  const saved = await db
    .insert(table)
    .values({ ...conversation, profileId, updatedAt })
    .onConflictDoUpdate({ target: table.id, set: { title: conversation.title, turns: conversation.turns, updatedAt }, setWhere: eq(table.profileId, profileId) })
    .returning({ id: table.id });
  if (!saved.length) throw notFound();
  const keep = db.select({ id: table.id }).from(table).where(eq(table.profileId, profileId)).orderBy(desc(table.updatedAt)).limit(MAX_CONVERSATIONS);
  await db.delete(table).where(and(eq(table.profileId, profileId), notInArray(table.id, keep)));
  return { updatedAt: updatedAt.getTime() };
}

export async function deleteConversation(session: AuthSession, id: string) {
  const profileId = await profileIdFor(session);
  const removed = await getDb().delete(table).where(and(eq(table.id, id), eq(table.profileId, profileId))).returning({ id: table.id });
  if (!removed.length) throw notFound();
  return { deleted: true };
}
