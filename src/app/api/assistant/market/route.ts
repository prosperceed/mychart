import { marketRequestSchema } from "@/features/assistant/schemas/market.schema";
import { drizzleAssistantStore } from "@/features/assistant/server/drizzle-assistant-store";
import { marketContext } from "@/features/assistant/server/market-service";
import { handleJsonPost } from "@/lib/server/api-route";

export function POST(request: Request) {
  return handleJsonPost(request, marketRequestSchema, (body, session) => marketContext(drizzleAssistantStore, session, body));
}
