import "server-only";
import { oandaStreamLineSchema } from "../../schemas/oanda.schema";
import { getOandaConfig } from "./oanda-config";

export interface PriceTick {
  time: number;
  price: number;
}

type Listener = (tick: PriceTick) => void;

const RECONNECT_DELAY_MS = 300;
const SILENCE_LIMIT_MS = 20_000;
const MAX_RETRY_MS = 30_000;

class OandaStreamHub {
  private listeners = new Map<string, Set<Listener>>();
  private controller: AbortController | null = null;
  private streaming = "";
  private timer: ReturnType<typeof setTimeout> | undefined;
  private retryMs = 1_000;

  subscribe(instrument: string, listener: Listener): () => void {
    const set = this.listeners.get(instrument) ?? new Set();
    set.add(listener);
    this.listeners.set(instrument, set);
    this.schedule(RECONNECT_DELAY_MS);
    return () => {
      set.delete(listener);
      if (set.size === 0) this.listeners.delete(instrument);
      this.schedule(RECONNECT_DELAY_MS);
    };
  }

  private schedule(delay: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.connect(), delay);
  }

  private async connect() {
    const wanted = [...this.listeners.keys()].sort().join(",");
    if (wanted === this.streaming && this.controller) return;
    this.controller?.abort();
    this.controller = null;
    this.streaming = wanted;
    const config = getOandaConfig();
    if (!wanted || !config) return;

    const controller = new AbortController();
    this.controller = controller;
    let lastSeen = Date.now();
    const watchdog = setInterval(() => {
      if (Date.now() - lastSeen > SILENCE_LIMIT_MS) controller.abort();
    }, 5_000);
    try {
      const params = new URLSearchParams({ instruments: wanted, snapshot: "true" });
      const response = await fetch(`${config.stream}/v3/accounts/${config.accountId}/pricing/stream?${params}`, {
        headers: config.headers,
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error(`OANDA stream returned ${response.status}`);
      this.retryMs = 1_000;
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        lastSeen = Date.now();
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        lines.forEach((line) => this.dispatch(line));
      }
    } catch (error) {
      if (this.controller === controller && !controller.signal.aborted) console.error("oanda stream failed", error);
    } finally {
      clearInterval(watchdog);
    }
    if (this.controller !== controller) return;
    this.controller = null;
    this.streaming = "";
    this.schedule(this.retryMs);
    this.retryMs = Math.min(this.retryMs * 2, MAX_RETRY_MS);
  }

  private dispatch(line: string) {
    if (!line.trim()) return;
    let json: unknown;
    try {
      json = JSON.parse(line);
    } catch {
      return;
    }
    const parsed = oandaStreamLineSchema.safeParse(json);
    if (!parsed.success || !("instrument" in parsed.data)) return;
    const { instrument, time, bids, asks } = parsed.data;
    const tick = { time, price: (bids[0].price + asks[0].price) / 2 };
    this.listeners.get(instrument)?.forEach((listener) => listener(tick));
  }
}

const holder = globalThis as typeof globalThis & { oandaStreamHub?: OandaStreamHub };

export const oandaStreamHub = (holder.oandaStreamHub ??= new OandaStreamHub());
