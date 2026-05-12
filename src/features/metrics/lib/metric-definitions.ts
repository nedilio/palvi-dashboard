import type {
  MetricDefinition,
  MetricDirection,
  MetricKey,
  MetricsDataset,
} from "@/types/metrics"

export function createMetricDefinitionMap(activeData: MetricsDataset | null) {
  return new Map<MetricKey, MetricDefinition>(
    activeData?.metadata.metrics.map((metric) => [metric.key, metric]) ?? []
  )
}

export function getMetricDirection(
  definitionMap: Map<MetricKey, MetricDefinition>,
  metricKey: MetricKey
): MetricDirection | undefined {
  return definitionMap.get(metricKey)?.direction
}

export function getMetricUnit(
  definitionMap: Map<MetricKey, MetricDefinition>,
  metricKey: MetricKey
) {
  return definitionMap.get(metricKey)?.unit
}
