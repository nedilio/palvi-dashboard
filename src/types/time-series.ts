export type TimeRange = "7d" | "30d" | "1y";
export type TimeGrouping = "day" | "week" | "month";
export type MetricValue = number | null | undefined;

export type TimeSeriesPoint<T extends string = string> = {
  date: string;
  metrics: Partial<Record<T, MetricValue>>;
};

export type TimeBucket<T extends string = string> = {
  key: string;
  label: string;
  tooltipLabel: string;
  startDate: string;
  endDate: string;
  metrics: Partial<Record<T, number | null>>;
  sourceCount: number;
};

export type VisibleTimeSeries<T extends string = string> = {
  range: TimeRange;
  grouping: TimeGrouping;
  startDate: string;
  endDate: string;
  label: string;
  buckets: TimeBucket<T>[];
};
