import { quotesQuerySchema } from "@/features/chart/schemas/market-query.schema";
import { getQuote } from "@/features/chart/server/market-service";
import { handleApiRequest } from "@/lib/server/api-route";

export function GET(request: Request) {
  return handleApiRequest(request, quotesQuerySchema, async ({ items }) => {
    const quotes = await Promise.all(
      items.map((item) => getQuote(item.source, item.symbol).catch(() => null)),
    );
    return { quotes: quotes.filter((quote) => quote !== null) };
  });
}
