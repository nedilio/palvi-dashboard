export type DatasetKey = "A" | "B" | "C" | "D";

export type MetricKey =
  | "traffic"
  | "leads_created"
  | "leads_qualified"
  | "deals_created"
  | "deals_won"
  | "deals_lost"
  | "avg_response_time_min"
  | "avg_deal_cycle_days"
  | "stale_deals"
  | "support_tickets_opened"
  | "support_avg_resolution_hours";

export type MetricDirection = "higher_is_better" | "lower_is_better";

export type MetricValue = number | null;

export interface MetricDefinition {
  key: MetricKey;
  label: string;
  unit: string;
  direction: MetricDirection;
  description: string;
}

export type MetricsValues = Record<MetricKey, MetricValue>;

export interface MetricsDay {
  date: string;
  metrics: MetricsValues;
}

export interface MetricsMetadata {
  start_date: string;
  end_date: string;
  days: number;
  metrics: MetricDefinition[];
}

export interface MetricsDataset {
  metadata: MetricsMetadata;
  days: MetricsDay[];
}

export type MetricsDatasetMap = Record<DatasetKey, MetricsDataset>;
