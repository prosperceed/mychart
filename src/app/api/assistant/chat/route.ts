import { chatRequestSchema } from "@/features/assistant/schemas/evidence.schema";
import { answerQuestion } from "@/features/assistant/server/chat-service";
import { drizzleAssistantStore } from "@/features/assistant/server/drizzle-assistant-store";
import { handleJsonPost } from "@/lib/server/api-route";

export function POST(request: Request) {
  return handleJsonPost(request, chatRequestSchema, (body, session) => answerQuestion(drizzleAssistantStore, session, body));
}
