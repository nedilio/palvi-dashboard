import type { DatasetKey } from "@/types/metrics";
import type { TimeRange } from "@/types/time-series";

export interface MetricsRangeOption {
  label: string;
  value: TimeRange;
}

export interface FunnelChartRow {
  label: string;
  tooltipLabel: string;
  leads_created: number;
  leads_qualified: number;
  deals_created: number;
  deals_won: number;
  raw: {
    traffic: number;
    leads_created: number;
    leads_qualified: number;
    deals_created: number;
    deals_won: number;
  };
}

export interface TrafficChartRow {
  label: string;
  tooltipLabel: string;
  traffic: number;
}

export interface SummaryTrendRow {
  date: string;
  label: string;
  tooltipLabel: string;
  value: number;
}

export interface SummaryTrendSeries {
  title: string;
  description: string;
  valueLabel: string;
  deltaLabel: string;
  deltaDirection: "up" | "down" | "neutral";
  deltaTone: "positive" | "negative" | "neutral";
  data: SummaryTrendRow[];
}

export type SummaryCardId =
  | "leads"
  | "dealsWon"
  | "avgResponseTime"
  | "winRate"
  | "staleDeals";

export interface SummaryCardViewModel {
  id: SummaryCardId;
  emptyMessage: string;
  series: SummaryTrendSeries;
}

export interface MetricsViewModel {
  datasetName: DatasetKey;
  selectedRange: TimeRange;
  rangeOptions: MetricsRangeOption[];
  visibleGroupCountLabel: string;
  visibleRangeLabel: string;
  latestVisibleDateLabel: string;
  totalTrafficLabel: string;
  totalTrafficValue: number;
  summaryCards: SummaryCardViewModel[];
  funnelData: FunnelChartRow[];
  trafficData: TrafficChartRow[];
  funnelDomainMax: number;
  isEmpty: boolean;
}
