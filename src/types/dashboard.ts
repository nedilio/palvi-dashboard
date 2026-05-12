import type { DatasetKey } from "@/types/metrics";
import type { TimeRange } from "@/types/time-series";

export interface DashboardState {
  datasetKey: DatasetKey;
  selectedRange: TimeRange;
  windowEndDate: string | null;
  setDataset: (key: DatasetKey) => void;
  setRange: (range: TimeRange) => void;
  setWindowEndDate: (date: string | null) => void;
  resetWindow: () => void;
}
