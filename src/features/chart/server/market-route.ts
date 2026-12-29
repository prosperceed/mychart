import "server-only";
import type { z } from "zod";
import { getSession } from "@/features/auth/server/session";
import { MarketDataError } from "./market-error";

export async function handleMarketRequest<S extends z.ZodType>(
  request: Request,
  schema: S,
  run: (query: z.infer<S>) => Promise<unknown>,
): Promise<Response> {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Sign in to load market data." }, { status: 401 });
  }

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = schema.safeParse(params);
  if (!parsed.success) {
    return Response.json({ error: "Invalid market data request." }, { status: 400 });
  }

  try {
    return Response.json(await run(parsed.data));
  } catch (error) {
    if (error instanceof MarketDataError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error("market data request failed", error);
    return Response.json({ error: "Market data is unavailable right now." }, { status: 500 });
  }
}
