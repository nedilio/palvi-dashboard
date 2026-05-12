import type { FunnelChartRow } from "@/types/metrics-view";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  funnelConfig,
  funnelKeys,
  integerFormatter,
  percentFormatter,
} from "./metrics.config";

type MetricsFunnelChartCardProps = {
  data: FunnelChartRow[];
  domainMax: number;
};

export function MetricsFunnelChartCard({
  data,
  domainMax,
}: MetricsFunnelChartCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Funnel visible</CardTitle>
        <CardDescription>
          Barras agrupadas por tramo con conversión porcentual paso a paso.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <p className="text-sm text-muted-foreground">
                Lectura del gráfico
              </p>
              <p className="text-sm text-foreground">
                Cada grupo muestra el flujo de conversión por tramo. Leads
                parte en 100% y las etapas siguientes muestran la conversión
                desde la etapa anterior.
              </p>
            </div>

            <ChartContainer className="h-96 w-full" config={funnelConfig}>
              <BarChart
                accessibilityLayer
                data={data}
                margin={{ top: 12, right: 12, left: 12, bottom: 12 }}
                barCategoryGap="18%"
                barGap={4}
              >
                <CartesianGrid vertical={false} />
                <XAxis
                  axisLine={false}
                  dataKey="label"
                  minTickGap={24}
                  tickLine={false}
                />
                <YAxis
                  axisLine={false}
                  domain={[0, domainMax]}
                  orientation="right"
                  tickFormatter={(value: number) => `${value}%`}
                  tickLine={false}
                  width={48}
                  yAxisId="percent"
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      indicator="line"
                      formatter={(value, name, item) => {
                        const payload = item.payload as
                          | FunnelChartRow
                          | undefined;
                        const rawValue =
                          typeof name === "string"
                            ? payload?.raw?.[
                                name as keyof FunnelChartRow["raw"]
                              ]
                            : undefined;

                        return (
                          <div className="grid gap-1.5">
                            <span className="text-muted-foreground">
                              {typeof name === "string"
                                ? (funnelConfig[
                                    name as keyof typeof funnelConfig
                                  ]?.label ?? name)
                                : String(name)}
                            </span>
                            <span className="font-mono font-medium text-foreground tabular-nums">
                              {percentFormatter.format(Number(value))}%
                              {typeof rawValue === "number"
                                ? ` · ${integerFormatter.format(rawValue)}`
                                : ""}
                            </span>
                          </div>
                        );
                      }}
                      labelFormatter={(_, payload) => {
                        const tooltipLabel =
                          payload?.[0]?.payload?.tooltipLabel;
                        return typeof tooltipLabel === "string"
                          ? tooltipLabel
                          : "";
                      }}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                {funnelKeys.map((key) => (
                  <Bar
                    dataKey={key}
                    key={key}
                    fill={`var(--color-${key})`}
                    radius={[6, 6, 0, 0]}
                    stroke={`var(--color-${key})`}
                    yAxisId="percent"
                  />
                ))}
              </BarChart>
            </ChartContainer>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-10 text-sm text-muted-foreground">
            No hay datos suficientes para renderizar el funnel visible.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
