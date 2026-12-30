import { reportRequestSchema } from "@/features/assistant/schemas/evidence.schema";
import { drizzleAssistantStore } from "@/features/assistant/server/drizzle-assistant-store";
import { createReport } from "@/features/assistant/server/report-service";
import { handleJsonPost } from "@/lib/server/api-route";

export function POST(request: Request) {
  return handleJsonPost(request, reportRequestSchema, (body, session) => createReport(drizzleAssistantStore, session, body));
}
