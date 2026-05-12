import type {
  MetricDirection,
  MetricKey,
  MetricsDataset,
} from "@/types/metrics";
import type {
  SummaryCardViewModel,
  SummaryTrendSeries,
} from "@/types/metrics-view";
import type { TimeBucket, TimeRange } from "@/types/time-series";
import {
  createMetricDefinitionMap,
  getMetricDirection,
  getMetricUnit,
} from "./metric-definitions";

const integerFormatter = new Intl.NumberFormat("es-CL");
const decimalFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0,
});
const percentFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0,
});
const signedPercentFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 0,
  signDisplay: "always",
});
const signedDecimalFormatter = new Intl.NumberFormat("es-CL", {
  maximumFractionDigits: 1,
  minimumFractionDigits: 0,
  signDisplay: "always",
});

const regularSummarySpecs = [
  {
    id: "leads",
    metricKey: "leads_created",
    emptyMessage:
      "No hay datos suficientes para renderizar la tendencia de leads.",
    titleBase: "Leads",
    subject: "creación de leads",
  },
  {
    id: "dealsWon",
    metricKey: "deals_won",
    emptyMessage:
      "No hay datos suficientes para renderizar la tendencia de deals ganados.",
    titleBase: "Deals Ganados",
    subject: "deals ganados",
  },
  {
    id: "avgResponseTime",
    metricKey: "avg_response_time_min",
    emptyMessage:
      "No hay datos suficientes para renderizar el tiempo de respuesta promedio.",
    titleBase: "Tiempo de Respuesta",
    subject: "tiempo de respuesta promedio",
  },
  {
    id: "staleDeals",
    metricKey: "stale_deals",
    emptyMessage:
      "No hay datos suficientes para renderizar los deals estancados.",
    titleBase: "Stale Deals",
    subject: "deals con mas de 60 dias in resolver",
  },
] as const satisfies Array<{
  id: SummaryCardViewModel["id"];
  metricKey: MetricKey;
  emptyMessage: string;
  titleBase: string;
  subject: string;
}>;

export function buildSummaryCards(
  activeData: MetricsDataset | null,
  visibleBuckets: TimeBucket<MetricKey>[],
  selectedRange: TimeRange,
): SummaryCardViewModel[] {
  const emptySummarySeries = createEmptySummarySeries();

  if (!activeData || visibleBuckets.length === 0) {
    return [
      {
        id: "leads",
        emptyMessage:
          "No hay datos suficientes para renderizar la tendencia de leads.",
        series: emptySummarySeries,
      },
      {
        id: "dealsWon",
        emptyMessage:
          "No hay datos suficientes para renderizar la tendencia de deals ganados.",
        series: emptySummarySeries,
      },
      {
        id: "avgResponseTime",
        emptyMessage:
          "No hay datos suficientes para renderizar el tiempo de respuesta promedio.",
        series: emptySummarySeries,
      },
      {
        id: "winRate",
        emptyMessage:
          "No hay datos suficientes para renderizar la tendencia de win rate.",
        series: emptySummarySeries,
      },
      {
        id: "staleDeals",
        emptyMessage:
          "No hay datos suficientes para renderizar la tendencia de  los deals estancados.",
        series: emptySummarySeries,
      },
    ];
  }

  const definitionMap = createMetricDefinitionMap(activeData);

  const regularCards = regularSummarySpecs.map((spec) => {
    const metricDirection = getMetricDirection(definitionMap, spec.metricKey);
    const metricUnit = getMetricUnit(definitionMap, spec.metricKey);
    const isAverageMetric = spec.metricKey === "avg_response_time_min";

    return {
      id: spec.id,
      emptyMessage: spec.emptyMessage,
      series: createMetricSummaryTrendSeries({
        visibleBuckets,
        metricKey: spec.metricKey,
        metricDirection,
        title: createSummaryTitle(spec.titleBase, selectedRange),
        description: createSummaryDescription(spec.subject, selectedRange),
        valueFormatter: isAverageMetric
          ? (value) =>
              `${decimalFormatter.format(value)} ${metricUnit ?? ""}`.trim()
          : undefined,
        deltaFormatter: isAverageMetric
          ? (value) => `${signedDecimalFormatter.format(value)}%`
          : undefined,
      }),
    } satisfies SummaryCardViewModel;
  });

  const winRateCard: SummaryCardViewModel = {
    id: "winRate",
    emptyMessage:
      "No hay datos suficientes para renderizar la tendencia de win rate.",
    series: createDerivedSummaryTrendSeries({
      visibleBuckets,
      title: createSummaryTitle("Win Rate", selectedRange),
      description: createWinRateDescription(selectedRange),
      metricDirection: "higher_is_better",
      valueFormatter: (value) => `${percentFormatter.format(value)}%`,
      valueSelector: ({ deals_won, deals_lost }) => {
        const dealsWon = deals_won ?? 0;
        const dealsLost = deals_lost ?? 0;
        const totalClosed = dealsWon + dealsLost;
        return totalClosed > 0 ? (dealsWon / totalClosed) * 100 : 0;
      },
    }),
  };

  return [...regularCards, winRateCard];
}

function createSummaryTitle(titleBase: string, range: TimeRange) {
  switch (range) {
    case "7d":
      return `${titleBase} Hoy vs. Ayer`;
    case "30d":
      return `${titleBase} Última Semana vs. Anterior`;
    case "1y":
      return `${titleBase} Último Mes vs. Anterior`;
  }
}

function createSummaryDescription(subject: string, range: TimeRange) {
  switch (range) {
    case "7d":
      return `Últimos 7 días de ${subject}.`;
    case "30d":
      return `Último mes de ${subject} agrupado por semana.`;
    case "1y":
      return `Último año de ${subject} agrupado por mes.`;
  }
}

function createWinRateDescription(range: TimeRange) {
  switch (range) {
    case "7d":
      return "Últimos 7 días del win rate sobre deals cerrados del período.";
    case "30d":
      return "Último mes del win rate sobre deals cerrados del período, agrupado por semana.";
    case "1y":
      return "Último año del win rate sobre deals cerrados del período, agrupado por mes.";
  }
}

function createEmptySummarySeries(): SummaryTrendSeries {
  return {
    title: "Resumen reciente",
    description: "No hay métricas cargadas todavía.",
    valueLabel: "0",
    deltaLabel: "0%",
    deltaDirection: "neutral",
    deltaTone: "neutral",
    data: [],
  };
}

function createMetricSummaryTrendSeries({
  visibleBuckets,
  metricKey,
  metricDirection,
  title,
  description,
  valueFormatter = (value: number) => integerFormatter.format(value),
  deltaFormatter = (value: number) =>
    `${signedPercentFormatter.format(Math.round(value))}%`,
}: {
  visibleBuckets: TimeBucket<MetricKey>[];
  metricKey: MetricKey;
  metricDirection?: MetricDirection;
  title: string;
  description: string;
  valueFormatter?: (value: number) => string;
  deltaFormatter?: (value: number) => string;
}): SummaryTrendSeries {
  return createDerivedSummaryTrendSeries({
    visibleBuckets,
    title,
    description,
    metricDirection,
    valueFormatter,
    deltaFormatter,
    valueSelector: (metrics) => metrics[metricKey] ?? 0,
  });
}

function createDerivedSummaryTrendSeries<T extends MetricKey>({
  visibleBuckets,
  title,
  description,
  metricDirection,
  valueSelector,
  valueFormatter = (value: number) => integerFormatter.format(value),
  deltaFormatter = (value: number) =>
    `${signedPercentFormatter.format(Math.round(value))}%`,
}: {
  visibleBuckets: TimeBucket<MetricKey>[];
  title: string;
  description: string;
  metricDirection?: MetricDirection;
  valueSelector: (metrics: Partial<Record<T, number | null>>) => number;
  valueFormatter?: (value: number) => string;
  deltaFormatter?: (value: number) => string;
}): SummaryTrendSeries {
  const data = visibleBuckets.map((bucket) => ({
    date: bucket.endDate,
    label: bucket.label,
    tooltipLabel: bucket.tooltipLabel,
    value: valueSelector(bucket.metrics as Partial<Record<T, number | null>>),
  }));

  const latestValue = data.at(-1)?.value ?? 0;
  const previousValue = data.at(-2)?.value ?? 0;
  const deltaPercent =
    previousValue > 0
      ? ((latestValue - previousValue) / previousValue) * 100
      : latestValue > 0
        ? 100
        : 0;

  return {
    title,
    description,
    valueLabel: valueFormatter(latestValue),
    deltaLabel: deltaFormatter(deltaPercent),
    deltaDirection:
      deltaPercent > 0 ? "up" : deltaPercent < 0 ? "down" : "neutral",
    deltaTone: resolveDeltaTone(deltaPercent, metricDirection),
    data,
  };
}

function resolveDeltaTone(
  deltaPercent: number,
  metricDirection: MetricDirection | undefined,
): SummaryTrendSeries["deltaTone"] {
  if (deltaPercent === 0 || !metricDirection) {
    return "neutral";
  }

  if (metricDirection === "higher_is_better") {
    return deltaPercent > 0 ? "positive" : "negative";
  }

  return deltaPercent < 0 ? "positive" : "negative";
}
