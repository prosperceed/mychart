import { gateStreamCandleSchema } from "../schemas/upstream.schema";
import type { Candle, Unsubscribe } from "../types/market";

const STREAM_URL = "wss://api.gateio.ws/ws/v4/";
const PING_INTERVAL_MS = 20_000;
const MAX_RETRY_MS = 30_000;

type Listener = (candle: Candle) => void;

class GateCandleStream {
  private socket: WebSocket | null = null;
  private listeners = new Map<string, Set<Listener>>();
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private retryDelay = 1_000;

  subscribe(interval: string, pair: string, listener: Listener): Unsubscribe {
    const key = `${interval}_${pair}`;
    const set = this.listeners.get(key) ?? new Set<Listener>();
    const isNewStream = set.size === 0;
    set.add(listener);
    this.listeners.set(key, set);

    if (!this.socket) {
      this.connect();
    } else if (isNewStream) {
      this.send("subscribe", interval, pair);
    }

    return () => {
      set.delete(listener);
      if (set.size > 0) return;
      this.listeners.delete(key);
      this.send("unsubscribe", interval, pair);
      if (this.listeners.size === 0) this.disconnect();
    };
  }

  private connect() {
    const socket = new WebSocket(STREAM_URL);
    this.socket = socket;

    socket.onopen = () => {
      this.retryDelay = 1_000;
      for (const key of this.listeners.keys()) {
        const [interval, ...pair] = key.split("_");
        this.send("subscribe", interval, pair.join("_"));
      }
      this.pingTimer = setInterval(() => {
        this.sendRaw({ time: Math.floor(Date.now() / 1000), channel: "spot.ping" });
      }, PING_INTERVAL_MS);
    };

    socket.onmessage = (event) => {
      const parsed = gateStreamCandleSchema.safeParse(JSON.parse(String(event.data)));
      if (!parsed.success) return;
      this.listeners.get(parsed.data.stream)?.forEach((listener) => listener(parsed.data.candle));
    };

    socket.onclose = () => {
      this.clearPing();
      if (this.socket !== socket || this.listeners.size === 0) return;
      this.socket = null;
      this.retryTimer = setTimeout(() => this.connect(), this.retryDelay);
      this.retryDelay = Math.min(this.retryDelay * 2, MAX_RETRY_MS);
    };
  }

  private disconnect() {
    this.clearPing();
    if (this.retryTimer) clearTimeout(this.retryTimer);
    const socket = this.socket;
    this.socket = null;
    socket?.close();
  }

  private clearPing() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = null;
  }

  private send(event: "subscribe" | "unsubscribe", interval: string, pair: string) {
    this.sendRaw({
      time: Math.floor(Date.now() / 1000),
      channel: "spot.candlesticks",
      event,
      payload: [interval, pair],
    });
  }

  private sendRaw(message: Record<string, unknown>) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    }
  }
}

export const gateCandleStream = new GateCandleStream();
