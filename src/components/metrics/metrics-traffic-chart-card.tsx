import type { TrafficChartRow } from "@/types/metrics-view"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { integerFormatter, trafficConfig } from "./metrics.config"

type MetricsTrafficChartCardProps = {
  data: TrafficChartRow[]
  totalTrafficLabel: string
}

export function MetricsTrafficChartCard({
  data,
  totalTrafficLabel,
}: MetricsTrafficChartCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tráfico visible</CardTitle>
        <CardDescription>
          Volumen real de tráfico para la misma ventana y agrupación visibles.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <p className="text-sm text-muted-foreground">Tráfico total visible</p>
              <p className="text-2xl font-semibold text-foreground">
                {totalTrafficLabel}
              </p>
            </div>

            <ChartContainer className="h-96 w-full" config={trafficConfig}>
              <BarChart
                accessibilityLayer
                data={data}
                margin={{ top: 12, right: 12, left: 12, bottom: 12 }}
              >
                <CartesianGrid vertical={false} />
                <XAxis axisLine={false} dataKey="label" minTickGap={24} tickLine={false} />
                <YAxis
                  axisLine={false}
                  tickFormatter={(value: number) => integerFormatter.format(value)}
                  tickLine={false}
                  width={56}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      indicator="dot"
                      formatter={(value, name) => (
                        <div className="grid gap-1.5">
                          <span className="text-muted-foreground">
                            {typeof name === "string"
                              ? (trafficConfig[name as keyof typeof trafficConfig]?.label ?? name)
                              : String(name)}
                          </span>
                          <span className="font-mono font-medium text-foreground tabular-nums">
                            {integerFormatter.format(Number(value))}
                          </span>
                        </div>
                      )}
                      labelFormatter={(_, payload) => {
                        const tooltipLabel = payload?.[0]?.payload?.tooltipLabel
                        return typeof tooltipLabel === "string" ? tooltipLabel : ""
                      }}
                    />
                  }
                />
                <Bar
                  dataKey="traffic"
                  fill="var(--color-traffic)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-10 text-sm text-muted-foreground">
            No hay datos suficientes para renderizar el tráfico visible.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
