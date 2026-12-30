import { searchQuerySchema } from "@/features/chart/schemas/market-query.schema";
import { searchInstruments } from "@/features/chart/server/market-service";
import { handleApiRequest } from "@/lib/server/api-route";

export function GET(request: Request) {
  return handleApiRequest(request, searchQuerySchema, async ({ q }) => ({
    instruments: await searchInstruments(q),
  }));
}
