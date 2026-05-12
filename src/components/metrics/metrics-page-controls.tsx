import type { DashboardState } from "@/types/dashboard"
import type { MetricsRangeOption } from "@/types/metrics-view"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type MetricsPageControlsProps = {
  canGoNext: boolean
  canGoPrevious: boolean
  datasetName: DashboardState["datasetKey"]
  latestVisibleDateLabel: string
  onDatasetChange: (datasetKey: DashboardState["datasetKey"]) => void
  onNextWindow: () => void
  onPreviousWindow: () => void
  onResetWindow: () => void
  onRangeChange: (range: MetricsRangeOption["value"]) => void
  rangeOptions: MetricsRangeOption[]
  selectedRange: MetricsRangeOption["value"]
  visibleGroupCountLabel: string
  visibleRangeLabel: string
}

export function MetricsPageControls({
  canGoNext,
  canGoPrevious,
  datasetName,
  latestVisibleDateLabel,
  onDatasetChange,
  onNextWindow,
  onPreviousWindow,
  onRangeChange,
  onResetWindow,
  rangeOptions,
  selectedRange,
  visibleGroupCountLabel,
  visibleRangeLabel,
}: MetricsPageControlsProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-foreground">Dataset activo</span>
          <Select onValueChange={(value) => onDatasetChange(value as DashboardState["datasetKey"])} value={datasetName}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Selecciona un dataset" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="A">A</SelectItem>
              <SelectItem value="B">B</SelectItem>
              <SelectItem value="C">C</SelectItem>
              <SelectItem value="D">D</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button size="sm" type="button" variant="outline">
          {visibleGroupCountLabel}
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-foreground">Rango visible</span>
        <ToggleGroup
          onValueChange={(value) => {
            if (value) {
              onRangeChange(value as MetricsRangeOption["value"])
            }
          }}
          type="single"
          value={selectedRange}
        >
          {rangeOptions.map((rangeOption) => (
            <ToggleGroupItem key={rangeOption.value} value={rangeOption.value}>
              {rangeOption.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          disabled={!canGoPrevious}
          onClick={onPreviousWindow}
          size="sm"
          type="button"
          variant="outline"
        >
          Anterior
        </Button>
        <Button
          disabled={!canGoNext}
          onClick={onNextWindow}
          size="sm"
          type="button"
          variant="outline"
        >
          Siguiente
        </Button>
        <Button
          onClick={onResetWindow}
          size="sm"
          type="button"
          variant="ghost"
        >
          Ir al más reciente
        </Button>
      </div>

      <div className="rounded-lg border border-border bg-muted/40 p-4">
        <p className="text-sm text-muted-foreground">
          {`Rango visible: ${visibleRangeLabel}`}
        </p>
        <p className="text-sm text-muted-foreground">
          {`Último punto disponible: ${latestVisibleDateLabel}`}
        </p>
      </div>
    </>
  )
}
