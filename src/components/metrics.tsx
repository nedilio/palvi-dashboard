import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MetricsFunnelChartCard } from "@/components/metrics/metrics-funnel-chart-card";
import { MetricsPageControls } from "@/components/metrics/metrics-page-controls";
import { MetricsSummaryCard } from "@/components/metrics/metrics-summary-card";
import { MetricsTrafficChartCard } from "@/components/metrics/metrics-traffic-chart-card";
import {
  isRangeValue,
  summaryCardAppearance,
} from "@/components/metrics/metrics.config";
import { useMetricsViewModel } from "@/features/metrics/hooks/use-metrics-view-model";

export default function Metrics() {
  const {
    canGoNext,
    canGoPrevious,
    datasetName,
    goToNextWindow,
    goToPreviousWindow,
    resetWindow,
    setDataset,
    setRange,
    viewModel,
  } = useMetricsViewModel();

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 text-left">
      <div>
        <h1>Metrics</h1>
        <p>Dataset: {datasetName}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Controles del reporte</CardTitle>
          <CardDescription>
            Cambia el dataset, el rango visible y navega por la ventana
            temporal.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <MetricsPageControls
            canGoNext={canGoNext}
            canGoPrevious={canGoPrevious}
            datasetName={viewModel.datasetName}
            latestVisibleDateLabel={viewModel.latestVisibleDateLabel}
            onDatasetChange={setDataset}
            onNextWindow={goToNextWindow}
            onPreviousWindow={goToPreviousWindow}
            onRangeChange={(value) => {
              if (isRangeValue(value)) {
                setRange(value);
              }
            }}
            onResetWindow={resetWindow}
            rangeOptions={viewModel.rangeOptions}
            selectedRange={viewModel.selectedRange}
            visibleGroupCountLabel={viewModel.visibleGroupCountLabel}
            visibleRangeLabel={viewModel.visibleRangeLabel}
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 grid-cols-2 2xl:grid-cols-4">
        {viewModel.summaryCards.map((summaryCard) => {
          const appearance = summaryCardAppearance[summaryCard.id];

          return (
            <MetricsSummaryCard
              key={summaryCard.id}
              emptyMessage={summaryCard.emptyMessage}
              icon={appearance.icon}
              series={summaryCard.series}
              trendConfig={appearance.trendConfig}
            />
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <MetricsFunnelChartCard
          data={viewModel.funnelData}
          domainMax={viewModel.funnelDomainMax}
        />
        <MetricsTrafficChartCard
          data={viewModel.trafficData}
          totalTrafficLabel={viewModel.totalTrafficLabel}
        />
      </div>
    </section>
  );
}
