import type { DashboardState } from "@/types/dashboard";
import { create } from "zustand";

export const useDashboardStore = create<DashboardState>((set) => ({
  datasetKey: "A",
  selectedRange: "30d",
  windowEndDate: null,
  setDataset: (datasetKey) => set({ datasetKey, windowEndDate: null }),
  setRange: (selectedRange) => set({ selectedRange, windowEndDate: null }),
  setWindowEndDate: (windowEndDate) => set({ windowEndDate }),
  resetWindow: () => set({ windowEndDate: null }),
}));
