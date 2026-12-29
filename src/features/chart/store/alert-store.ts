import { create } from "zustand";
import type { PriceAlert } from "../types/alert";

export interface AlertNotice {
  id: string;
  alertId: string;
  title: string;
  body: string;
}

interface AlertState {
  alerts: PriceAlert[];
  notices: AlertNotice[];
  setAlerts: (alerts: PriceAlert[]) => void;
  addAlert: (alert: Omit<PriceAlert, "id" | "createdAt" | "triggeredAt" | "active">) => PriceAlert;
  updateAlert: (id: string, patch: Partial<Omit<PriceAlert, "id">>) => void;
  removeAlert: (id: string) => void;
  pushNotice: (notice: Omit<AlertNotice, "id">) => void;
  dismissNotice: (id: string) => void;
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],
  notices: [],
  setAlerts: (alerts) => set({ alerts }),
  addAlert: (input) => {
    const alert: PriceAlert = {
      ...input,
      id: crypto.randomUUID(),
      active: true,
      createdAt: Date.now(),
      triggeredAt: null,
    };
    set((state) => ({ alerts: [alert, ...state.alerts] }));
    return alert;
  },
  updateAlert: (id, patch) =>
    set((state) => ({ alerts: state.alerts.map((item) => (item.id === id ? { ...item, ...patch } : item)) })),
  removeAlert: (id) => set((state) => ({ alerts: state.alerts.filter((item) => item.id !== id) })),
  pushNotice: (notice) =>
    set((state) => ({ notices: [...state.notices, { ...notice, id: crypto.randomUUID() }].slice(-4) })),
  dismissNotice: (id) => set((state) => ({ notices: state.notices.filter((item) => item.id !== id) })),
}));
