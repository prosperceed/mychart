import { z } from "zod";
import { documentKeySchema, saveDocumentSchema } from "@/features/chart/persistence/document-keys";
import { readDocument, writeDocument } from "@/features/chart/server/workspace/workspace-documents";
import { handleApiRequest, handleJsonPost } from "@/lib/server/api-route";

const MAX_DOCUMENT_BYTES = 1_500_000;
const querySchema = z.object({ key: documentKeySchema });

export function GET(request: Request) {
  return handleApiRequest(request, querySchema, ({ key }, session) => readDocument(session, key));
}

export function POST(request: Request) {
  return handleJsonPost(request, saveDocumentSchema, (body, session) => writeDocument(session, body.key, body.data), MAX_DOCUMENT_BYTES);
}
