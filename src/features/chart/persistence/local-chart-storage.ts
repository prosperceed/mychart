import type { z } from "zod";
import {
  alertsSchema,
  drawingsSchema,
  savedLayoutsSchema,
  sessionSchema,
} from "../schemas/workspace.schema";
import type { ChartStorage, SavedLayout } from "../types/storage";
import type { Instrument } from "../types/market";

function read<S extends z.ZodType>(key: string, schema: S): z.infer<S> | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error("Browser storage is full or blocked, so this change was not saved.");
  }
}

export function createLocalChartStorage(userId: string): ChartStorage {
  const prefix = `mychart:${userId}`;
  const drawingsKey = (instrument: Instrument) =>
    `${prefix}:drawings:${instrument.source}:${instrument.symbol}`;
  const layoutsKey = `${prefix}:layouts`;
  const listLayouts = () => read(layoutsKey, savedLayoutsSchema) ?? [];

  return {
    loadSession: async () => read(`${prefix}:session`, sessionSchema),
    saveSession: async (session) => write(`${prefix}:session`, session),
    loadDrawings: async (instrument) => read(drawingsKey(instrument), drawingsSchema) ?? [],
    saveDrawings: async (instrument, drawings) => write(drawingsKey(instrument), drawings),
    listLayouts: async () => listLayouts().sort((a, b) => b.updatedAt - a.updatedAt),
    saveLayout: async (name, settings) => {
      const existing = listLayouts();
      const match = existing.find((layout) => layout.name.toLowerCase() === name.toLowerCase());
      const layout: SavedLayout = {
        id: match?.id ?? crypto.randomUUID(),
        name,
        settings,
        updatedAt: Date.now(),
      };
      write(layoutsKey, [layout, ...existing.filter((item) => item.id !== layout.id)]);
      return layout;
    },
    deleteLayout: async (id) => write(layoutsKey, listLayouts().filter((item) => item.id !== id)),
    loadAlerts: async () => read(`${prefix}:alerts`, alertsSchema) ?? [],
    saveAlerts: async (alerts) => write(`${prefix}:alerts`, alerts),
  };
}
