import { useMemo } from "react";

import { buildSummaryCards } from "@/features/metrics/lib/summary-cards";
import {
  rangeOptions,
  tooltipDateFormatter,
} from "@/components/metrics/metrics.config";
import type { MetricsViewModel } from "@/types/metrics-view";
import { useMetrics } from "./use-metrics";

const integerFormatter = new Intl.NumberFormat("es-CL");

export function useMetricsViewModel() {
  const metricsState = useMetrics();
  const {
    activeData,
    datasetName,
    selectedRange,
    visibleSeries,
    latestAvailableDate,
  } = metricsState;

  const viewModel = useMemo<MetricsViewModel>(() => {
    const latestVisibleDate = visibleSeries?.endDate ?? latestAvailableDate;
    const visibleBuckets = visibleSeries?.buckets ?? [];
    const totalTrafficValue = visibleBuckets.reduce(
      (sum, bucket) => sum + (bucket.metrics.traffic ?? 0),
      0,
    );

    const funnelData = visibleBuckets.map((bucket) => {
      const traffic = bucket.metrics.traffic ?? 0;
      const leadsCreated = bucket.metrics.leads_created ?? 0;
      const leadsQualified = bucket.metrics.leads_qualified ?? 0;
      const dealsCreated = bucket.metrics.deals_created ?? 0;
      const dealsWon = bucket.metrics.deals_won ?? 0;

      return {
        label: bucket.label,
        tooltipLabel: bucket.tooltipLabel,
        leads_created: traffic > 0 ? 100 : 0,
        leads_qualified:
          leadsCreated > 0 ? (leadsQualified / leadsCreated) * 100 : 0,
        deals_created:
          leadsQualified > 0 ? (dealsCreated / leadsQualified) * 100 : 0,
        deals_won: dealsCreated > 0 ? (dealsWon / dealsCreated) * 100 : 0,
        raw: {
          traffic,
          leads_created: leadsCreated,
          leads_qualified: leadsQualified,
          deals_created: dealsCreated,
          deals_won: dealsWon,
        },
      };
    });

    const trafficData = visibleBuckets.map((bucket) => ({
      label: bucket.label,
      tooltipLabel: bucket.tooltipLabel,
      traffic: bucket.metrics.traffic ?? 0,
    }));

    const maxFunnelValue = funnelData.reduce((maxValue, bucket) => {
      const bucketMaxValue = Math.max(
        bucket.leads_created,
        bucket.leads_qualified,
        bucket.deals_created,
        bucket.deals_won,
      );

      return Math.max(maxValue, bucketMaxValue);
    }, 0);

    return {
      datasetName,
      selectedRange,
      rangeOptions,
      visibleGroupCountLabel: visibleSeries
        ? `${visibleSeries.buckets.length} grupos visibles`
        : "Loading",
      visibleRangeLabel:
        visibleSeries?.label ?? "No hay métricas cargadas todavía.",
      latestVisibleDateLabel: latestVisibleDate
        ? tooltipDateFormatter.format(new Date(latestVisibleDate))
        : "No hay métricas cargadas todavía.",
      totalTrafficLabel: integerFormatter.format(totalTrafficValue),
      totalTrafficValue,
      summaryCards: buildSummaryCards(
        activeData,
        visibleBuckets,
        selectedRange,
      ),
      funnelData,
      trafficData,
      funnelDomainMax: Math.max(5, Math.ceil(maxFunnelValue + 1)),
      isEmpty: visibleBuckets.length === 0,
    };
  }, [
    activeData,
    datasetName,
    latestAvailableDate,
    selectedRange,
    visibleSeries,
  ]);

  return {
    ...metricsState,
    viewModel,
  };
}
