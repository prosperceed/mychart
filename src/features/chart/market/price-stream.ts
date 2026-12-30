import { z } from "zod";
import type { Unsubscribe } from "../types/market";

const tickSchema = z.object({ time: z.number().int().positive(), price: z.number().finite().positive() });

export type PriceTick = z.infer<typeof tickSchema>;

export function subscribePrices(symbol: string, onTick: (tick: PriceTick) => void, onUnavailable: () => void): Unsubscribe {
  const source = new EventSource(`/api/market/stream?${new URLSearchParams({ symbol })}`);
  let opened = false;
  source.onopen = () => {
    opened = true;
  };
  source.onmessage = (event: MessageEvent<string>) => {
    try {
      const parsed = tickSchema.safeParse(JSON.parse(event.data));
      if (parsed.success) onTick(parsed.data);
    } catch {
      return;
    }
  };
  source.onerror = () => {
    if (opened || source.readyState !== EventSource.CLOSED) return;
    onUnavailable();
  };
  return () => source.close();
}
