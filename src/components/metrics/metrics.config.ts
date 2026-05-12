import {
  BadgePercent,
  Clock3,
  ClockAlertIcon,
  Trophy,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { ChartConfig } from "@/types/chart";
import type { MetricsRangeOption, SummaryCardId } from "@/types/metrics-view";
import type { TimeRange } from "@/types/time-series";

export const funnelConfig = {
  leads_created: {
    label: "Leads",
    color: "oklch(0.68 0.17 180)",
  },
  leads_qualified: {
    label: "Leads calificados",
    color: "oklch(0.72 0.15 140)",
  },
  deals_created: {
    label: "Deals",
    color: "oklch(0.76 0.16 95)",
  },
  deals_won: {
    label: "Deals ganados",
    color: "oklch(0.68 0.18 25)",
  },
} satisfies ChartConfig;

export const trafficConfig = {
  traffic: {
    label: "Tráfico",
    color: "oklch(0.72 0.16 230)",
  },
} satisfies ChartConfig;

export const summaryChartConfig = {
  value: {
    label: "Valor",
    color: "oklch(0.62 0.12 240)",
  },
} satisfies ChartConfig;

export const dealsWonSummaryChartConfig = {
  value: {
    label: "Deals ganados",
    color: "oklch(0.62 0.12 240)",
  },
} satisfies ChartConfig;

export const avgResponseTimeSummaryChartConfig = {
  value: {
    label: "Minutos promedio",
    color: "oklch(0.62 0.12 240)",
  },
} satisfies ChartConfig;

export const winRateSummaryChartConfig = {
  value: {
    label: "Win rate",
    color: "oklch(0.62 0.12 240)",
  },
} satisfies ChartConfig;

export const staleDealsSummaryChartConfig = {
  value: {
    label: "Stale Deals",
    color: "oklch(0.62 0.12 240)",
  },
} satisfies ChartConfig;

export const funnelKeys = [
  "leads_created",
  "leads_qualified",
  "deals_created",
  "deals_won",
] as const;

export const rangeOptions: MetricsRangeOption[] = [
  { label: "7 días", value: "7d" },
  { label: "30 días", value: "30d" },
  { label: "Anual", value: "1y" },
];

export const tooltipDateFormatter = new Intl.DateTimeFormat("es-CL", {
  day: "2-digit",
  month: "long",
  timeZone: "UTC",
  year: "numeric",
});

export const percentFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0,
});

export const integerFormatter = new Intl.NumberFormat("es-CL");

export const signedPercentFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 0,
  signDisplay: "always",
});

export const decimalFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0,
});

export const signedDecimalFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0,
  signDisplay: "always",
});

export const summaryCardAppearance: Record<
  SummaryCardId,
  {
    icon: LucideIcon;
    trendConfig: ChartConfig;
  }
> = {
  leads: {
    icon: UsersRound,
    trendConfig: summaryChartConfig,
  },
  dealsWon: {
    icon: Trophy,
    trendConfig: dealsWonSummaryChartConfig,
  },
  avgResponseTime: {
    icon: Clock3,
    trendConfig: avgResponseTimeSummaryChartConfig,
  },
  winRate: {
    icon: BadgePercent,
    trendConfig: winRateSummaryChartConfig,
  },
  staleDeals: {
    icon: ClockAlertIcon,
    trendConfig: staleDealsSummaryChartConfig,
  },
};

export function isRangeValue(value: string): value is TimeRange {
  return rangeOptions.some((option) => option.value === value);
}
