import { candlesQuerySchema } from "@/features/chart/schemas/market-query.schema";
import {
  getHistoricalCandles,
  getLatestCandles,
} from "@/features/chart/server/market-service";
import { unwrap } from "@/lib/server/api-result";
import { handleApiRequest } from "@/lib/server/api-route";

export function GET(request: Request) {
  return handleApiRequest(request, candlesQuerySchema, async (query) => ({
    candles: unwrap(
      query.end === undefined
        ? await getLatestCandles(query.source, query.symbol, query.timeframe, query.limit)
        : await getHistoricalCandles(query.source, query.symbol, query.timeframe, query.end, query.limit),
    ),
  }));
}
