import { z } from "zod";
import { conversationIdSchema, conversationSchema } from "@/features/assistant/schemas/conversation.schema";
import { deleteConversation, listConversations, readConversation, saveConversation } from "@/features/assistant/server/conversation-store";
import { handleApiRequest, handleJsonPost } from "@/lib/server/api-route";

const MAX_CONVERSATION_BYTES = 1_000_000;
const readSchema = z.object({ id: z.uuid().optional() });

export function GET(request: Request) {
  return handleApiRequest(request, readSchema, ({ id }, session) => (id ? readConversation(session, id) : listConversations(session)));
}

export function POST(request: Request) {
  return handleJsonPost(request, conversationSchema, (body, session) => saveConversation(session, body), MAX_CONVERSATION_BYTES);
}

export function DELETE(request: Request) {
  return handleApiRequest(request, conversationIdSchema, ({ id }, session) => deleteConversation(session, id));
}
