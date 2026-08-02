import { create } from "zustand";
import { generateAlert, type LiveAlert } from "../lib/simulate";

interface OpsState {
  tick: number;
  now: number;
  alerts: LiveAlert[];
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  pushAlert: () => void;
  advance: () => void;
}

export const useOpsStore = create<OpsState>((set) => ({
  tick: 0,
  now: Date.now(),
  alerts: [],
  paletteOpen: false,
  setPaletteOpen: (v) => set({ paletteOpen: v }),
  sidebarOpen: false,
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
  pushAlert: () =>
    set((s) => ({ alerts: [generateAlert(), ...s.alerts].slice(0, 40) })),
  advance: () => set((s) => ({ tick: s.tick + 1, now: Date.now() })),
}));

let started = false;
export function startSimulationClock() {
  if (started) return;
  started = true;
  useOpsStore.getState().pushAlert();
  setInterval(() => useOpsStore.getState().advance(), 1000);
  setInterval(() => useOpsStore.getState().pushAlert(), 4500);
}
