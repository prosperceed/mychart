import type { ChartEngineEvents, EngineListener } from "../types/engine";

type Listeners = { [K in keyof ChartEngineEvents]?: Set<EngineListener<K>> };

export class EngineEvents {
  private listeners: Listeners = {};

  on<K extends keyof ChartEngineEvents>(event: K, listener: EngineListener<K>): () => void {
    const set = (this.listeners[event] ?? new Set()) as Set<EngineListener<K>>;
    set.add(listener);
    this.listeners[event] = set as Listeners[K];
    return () => set.delete(listener);
  }

  emit<K extends keyof ChartEngineEvents>(event: K, payload: ChartEngineEvents[K]) {
    (this.listeners[event] as Set<EngineListener<K>> | undefined)?.forEach((listener) =>
      listener(payload),
    );
  }

  clear() {
    this.listeners = {};
  }
}
