import { candlesQuerySchema } from "@/features/chart/schemas/market-query.schema";
import {
  getHistoricalCandles,
  getLatestCandles,
} from "@/features/chart/server/market-service";
import { unwrap } from "@/features/chart/server/market-error";
import { handleMarketRequest } from "@/features/chart/server/market-route";

export function GET(request: Request) {
  return handleMarketRequest(request, candlesQuerySchema, async (query) => ({
    candles: unwrap(
      query.end === undefined
        ? await getLatestCandles(query.source, query.symbol, query.timeframe, query.limit)
        : await getHistoricalCandles(query.source, query.symbol, query.timeframe, query.end, query.limit),
    ),
  }));
}
