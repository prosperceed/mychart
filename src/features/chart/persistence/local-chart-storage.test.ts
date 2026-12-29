import { beforeEach, describe, expect, it, vi } from "vitest";
import { INSTRUMENTS } from "../data/instruments";
import { DEFAULT_SETTINGS } from "../store/chart-store";
import type { Drawing } from "../types/engine";
import { createLocalChartStorage } from "./local-chart-storage";

const memory = new Map<string, string>();

beforeEach(() => {
  memory.clear();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => memory.set(key, value),
    },
  });
});

const line: Drawing = {
  id: "d1",
  tool: "horizontal_line",
  points: [{ time: 1_700_000_000_000, price: 42_000 }],
  style: { color: "#5b8def", lineWidth: 1, dashed: true },
};

describe("local chart storage", () => {
  it("keeps each user's drawings apart", async () => {
    const alice = createLocalChartStorage("alice");
    const bob = createLocalChartStorage("bob");
    await alice.saveDrawings(INSTRUMENTS[0], [line]);
    expect(await alice.loadDrawings(INSTRUMENTS[0])).toEqual([line]);
    expect(await bob.loadDrawings(INSTRUMENTS[0])).toEqual([]);
  });

  it("keeps drawings per symbol", async () => {
    const storage = createLocalChartStorage("alice");
    await storage.saveDrawings(INSTRUMENTS[0], [line]);
    expect(await storage.loadDrawings(INSTRUMENTS[1])).toEqual([]);
  });

  it("ignores stored data that fails validation", async () => {
    memory.set("mychart:alice:session", JSON.stringify({ settings: { timeframe: "7h" } }));
    expect(await createLocalChartStorage("alice").loadSession()).toBeNull();
  });

  it("round-trips the session", async () => {
    const storage = createLocalChartStorage("alice");
    const session = { settings: DEFAULT_SETTINGS, watchlist: INSTRUMENTS.slice(0, 3) };
    await storage.saveSession(session);
    expect(await storage.loadSession()).toEqual(session);
  });

  it("replaces a layout saved again under the same name", async () => {
    const storage = createLocalChartStorage("alice");
    const first = await storage.saveLayout("Morning FX", DEFAULT_SETTINGS);
    const second = await storage.saveLayout("morning fx", { ...DEFAULT_SETTINGS, timeframe: "1h" });
    const layouts = await storage.listLayouts();
    expect(second.id).toBe(first.id);
    expect(layouts).toHaveLength(1);
    expect(layouts[0].settings.timeframe).toBe("1h");
  });
});
