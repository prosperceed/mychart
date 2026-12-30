import { beforeEach, describe, expect, it, vi } from "vitest";
import { INSTRUMENTS } from "../data/instruments";
import { DEFAULT_SETTINGS } from "../store/chart-store";
import { DEFAULT_FAVOURITE_TIMEFRAMES } from "../market/timeframes";
import { DEFAULT_APPEARANCE } from "../types/appearance";
import { DEFAULT_DRAWING_STYLE, type Drawing } from "../types/engine";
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
  style: { ...DEFAULT_DRAWING_STYLE, color: "#5b8def", lineWidth: 1, lineStyle: "dashed" },
};

describe("local chart storage", () => {
  it("keeps each user's drawings apart", async () => {
    const alice = createLocalChartStorage("alice");
    const bob = createLocalChartStorage("bob");
    await alice.saveDrawings(INSTRUMENTS[0], [line]);
    expect(await alice.loadDrawings(INSTRUMENTS[0])).toEqual([line]);
    expect(await bob.loadDrawings(INSTRUMENTS[0])).toEqual([]);
  });

  it("upgrades drawings saved before line styles and text existed", async () => {
    memory.set(
      "mychart:alice:drawings:gateio:BTC/USDT",
      JSON.stringify([{ ...line, style: { color: "#5b8def", lineWidth: 1, dashed: true } }]),
    );
    const [loaded] = await createLocalChartStorage("alice").loadDrawings(INSTRUMENTS[0]);
    expect(loaded.style.lineStyle).toBe("dashed");
    expect(loaded.style.textAlign).toBe(DEFAULT_DRAWING_STYLE.textAlign);
  });

  it("keeps the arrowhead on arrows saved before line ends existed", async () => {
    memory.set(
      "mychart:alice:drawings:gateio:BTC/USDT",
      JSON.stringify([{ ...line, tool: "arrow", style: { color: "#5b8def", lineWidth: 2, dashed: false } }]),
    );
    const [loaded] = await createLocalChartStorage("alice").loadDrawings(INSTRUMENTS[0]);
    expect(loaded.style.arrowEnd).toBe(true);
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
    const session = { settings: DEFAULT_SETTINGS, watchlist: INSTRUMENTS.slice(0, 3), appearance: DEFAULT_APPEARANCE, favouriteTimeframes: DEFAULT_FAVOURITE_TIMEFRAMES };
    await storage.saveSession(session);
    expect(await storage.loadSession()).toEqual(session);
  });

  it("restores default appearance for sessions saved before chart settings existed", async () => {
    memory.set(
      "mychart:alice:session",
      JSON.stringify({ settings: DEFAULT_SETTINGS, watchlist: [] }),
    );
    const session = await createLocalChartStorage("alice").loadSession();
    expect(session?.appearance).toEqual(DEFAULT_APPEARANCE);
    expect(session?.favouriteTimeframes).toEqual(DEFAULT_FAVOURITE_TIMEFRAMES);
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
