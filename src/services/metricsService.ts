import rawData from "./metrics.json";
import type { MetricsDatasetMap } from "@/types/metrics";

const metricsData = rawData as MetricsDatasetMap;

export const fetchMetrics = async (): Promise<MetricsDatasetMap> => {
  return metricsData;
};
