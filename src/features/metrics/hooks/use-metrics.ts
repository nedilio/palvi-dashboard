import { startTransition, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useShallow } from "zustand/react/shallow";

import {
  buildVisibleTimeSeries,
  clampIsoDate,
  shiftWindowEnd,
} from "@/lib/time-series";
import type {
  MetricKey,
  MetricsDataset,
  MetricsDatasetMap,
} from "@/types/metrics";
import { fetchMetrics } from "@/services/metricsService";
import { useDashboardStore } from "@/store/dashboard";

export const useMetrics = () => {
  const {
    selectedDataset,
    selectedRange,
    windowEndDate,
    setDataset,
    setRange,
    setWindowEndDate,
    resetWindow,
  } = useDashboardStore(
    useShallow((state) => ({
      selectedDataset: state.datasetKey,
      selectedRange: state.selectedRange,
      windowEndDate: state.windowEndDate,
      setDataset: state.setDataset,
      setRange: state.setRange,
      setWindowEndDate: state.setWindowEndDate,
      resetWindow: state.resetWindow,
    })),
  );

  const { data, isLoading, isError } = useQuery<MetricsDatasetMap>({
    queryKey: ["metrics"],
    queryFn: fetchMetrics,
    staleTime: Number.POSITIVE_INFINITY,
  });

  const activeData: MetricsDataset | null = data ? data[selectedDataset] : null;
  const earliestAvailableDate = activeData?.days[0]?.date ?? null;
  const latestAvailableDate = activeData?.days.at(-1)?.date ?? null;
  const resolvedWindowEndDate =
    latestAvailableDate && earliestAvailableDate
      ? clampIsoDate(
          windowEndDate ?? latestAvailableDate,
          earliestAvailableDate,
          latestAvailableDate,
        )
      : null;

  const visibleSeries = useMemo(() => {
    if (!activeData || !resolvedWindowEndDate) {
      return null;
    }

    return buildVisibleTimeSeries({
      days: activeData.days,
      range: selectedRange,
      endDate: resolvedWindowEndDate,
      metricKeys: activeData.metadata.metrics.map(
        (metric) => metric.key as MetricKey,
      ),
    });
  }, [activeData, resolvedWindowEndDate, selectedRange]);

  const canGoPrevious =
    visibleSeries != null && earliestAvailableDate != null
      ? visibleSeries.startDate > earliestAvailableDate
      : false;
  const canGoNext =
    resolvedWindowEndDate != null && latestAvailableDate != null
      ? resolvedWindowEndDate < latestAvailableDate
      : false;

  const handleSetDataset = useCallback(
    (datasetKey: typeof selectedDataset) => {
      startTransition(() => {
        setDataset(datasetKey);
      });
    },
    [setDataset],
  );

  const handleSetRange = useCallback(
    (range: typeof selectedRange) => {
      startTransition(() => {
        setRange(range);
      });
    },
    [setRange],
  );

  const handleResetWindow = useCallback(() => {
    startTransition(() => {
      resetWindow();
    });
  }, [resetWindow]);

  const goToPreviousWindow = useCallback(() => {
    if (!resolvedWindowEndDate) {
      return;
    }

    startTransition(() => {
      setWindowEndDate(
        shiftWindowEnd(resolvedWindowEndDate, selectedRange, -1),
      );
    });
  }, [resolvedWindowEndDate, selectedRange, setWindowEndDate]);

  const goToNextWindow = useCallback(() => {
    if (!resolvedWindowEndDate || !latestAvailableDate) {
      return;
    }

    startTransition(() => {
      setWindowEndDate(
        clampIsoDate(
          shiftWindowEnd(resolvedWindowEndDate, selectedRange, 1),
          earliestAvailableDate ?? latestAvailableDate,
          latestAvailableDate,
        ),
      );
    });
  }, [
    earliestAvailableDate,
    latestAvailableDate,
    resolvedWindowEndDate,
    selectedRange,
    setWindowEndDate,
  ]);

  return {
    activeData,
    isLoading,
    isError,
    datasetName: selectedDataset,
    selectedRange,
    visibleSeries,
    latestAvailableDate,
    canGoPrevious,
    canGoNext,
    setDataset: handleSetDataset,
    setRange: handleSetRange,
    resetWindow: handleResetWindow,
    goToPreviousWindow,
    goToNextWindow,
  };
};
