import { z } from "zod";
import { getSession } from "@/features/auth/server/session";
import { toOandaInstrument } from "@/features/chart/market/provider-routing";
import { symbolSchema } from "@/features/chart/schemas/market-query.schema";
import { getOandaInstruments } from "@/features/chart/server/market-service";
import { isOandaConfigured } from "@/features/chart/server/oanda/oanda-config";
import { oandaStreamHub } from "@/features/chart/server/oanda/oanda-stream-hub";

const querySchema = z.object({ symbol: symbolSchema });
const PING_MS = 15_000;

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Sign in to continue." }, { status: 401 });
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return Response.json({ error: "That request was not valid." }, { status: 400 });
  if (!isOandaConfigured()) return new Response(null, { status: 204 });

  const instrument = toOandaInstrument(parsed.data.symbol);
  const known = await getOandaInstruments().catch(() => []);
  if (!known.some((item) => item.symbol.replace("/", "_") === instrument)) return new Response(null, { status: 204 });

  const encoder = new TextEncoder();
  let cleanup = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (text: string) => {
        try {
          controller.enqueue(encoder.encode(text));
        } catch {
          cleanup();
        }
      };
      const unsubscribe = oandaStreamHub.subscribe(instrument, (tick) => send(`data: ${JSON.stringify(tick)}\n\n`));
      const ping = setInterval(() => send(": ping\n\n"), PING_MS);
      cleanup = () => {
        unsubscribe();
        clearInterval(ping);
      };
      send("retry: 3000\n\n");
      request.signal.addEventListener("abort", () => {
        cleanup();
        try {
          controller.close();
        } catch {}
      });
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
    },
  });
}
