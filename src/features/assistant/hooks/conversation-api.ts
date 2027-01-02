import { z } from "zod";
import { conversationListSchema, savedConversationSchema, type Conversation } from "../schemas/conversation.schema";

const KEEPALIVE_LIMIT = 60_000;
const errorSchema = z.object({ error: z.string() });
const savedSchema = z.object({ updatedAt: z.number() });

async function read<S extends z.ZodType>(response: Response, schema: S, fallback: string): Promise<z.infer<S>> {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = errorSchema.safeParse(body);
    throw new Error(parsed.success ? parsed.data.error : fallback);
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new Error(fallback);
  return parsed.data;
}

export async function fetchConversations() {
  const response = await fetch("/api/assistant/conversations", { cache: "no-store" });
  return (await read(response, conversationListSchema, "Your chats could not be loaded.")).conversations;
}

export async function fetchConversation(id: string) {
  const response = await fetch(`/api/assistant/conversations?id=${encodeURIComponent(id)}`, { cache: "no-store" });
  return read(response, savedConversationSchema, "That chat could not be opened.");
}

export async function saveConversation(conversation: Conversation) {
  const body = JSON.stringify(conversation);
  const response = await fetch("/api/assistant/conversations", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: body.length < KEEPALIVE_LIMIT,
  });
  return read(response, savedSchema, "This chat could not be saved.");
}

export async function removeConversation(id: string) {
  const response = await fetch(`/api/assistant/conversations?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  await read(response, z.object({ deleted: z.literal(true) }), "That chat could not be deleted.");
}
