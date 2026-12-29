import { searchQuerySchema } from "@/features/chart/schemas/market-query.schema";
import { searchInstruments } from "@/features/chart/server/market-service";
import { handleMarketRequest } from "@/features/chart/server/market-route";

export function GET(request: Request) {
  return handleMarketRequest(request, searchQuerySchema, async ({ q }) => ({
    instruments: await searchInstruments(q),
  }));
}
