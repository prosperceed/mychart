import type { ChartSettings } from "../store/chart-store";
import type { Drawing } from "./engine";
import type { Instrument } from "./market";

export interface WorkspaceSession {
  settings: ChartSettings;
  watchlist: Instrument[];
}

export interface SavedLayout {
  id: string;
  name: string;
  settings: ChartSettings;
  updatedAt: number;
}

export interface ChartStorage {
  loadSession(): Promise<WorkspaceSession | null>;
  saveSession(session: WorkspaceSession): Promise<void>;
  loadDrawings(instrument: Instrument): Promise<Drawing[]>;
  saveDrawings(instrument: Instrument, drawings: Drawing[]): Promise<void>;
  listLayouts(): Promise<SavedLayout[]>;
  saveLayout(name: string, settings: ChartSettings): Promise<SavedLayout>;
  deleteLayout(id: string): Promise<void>;
}
