import {
  MoveDownRight,
  MoveRight,
  MoveUpRight,
  type LucideIcon,
} from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import type { ChartConfig } from "@/types/chart";
import type { SummaryTrendSeries } from "@/types/metrics-view";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

type MetricsSummaryCardProps = {
  emptyMessage: string;
  icon: LucideIcon;
  series: SummaryTrendSeries;
  trendConfig: ChartConfig;
};

const deltaToneClassName = {
  positive: "text-emerald-600",
  negative: "text-rose-600",
  neutral: "text-muted-foreground",
} as const;

const deltaIcon = {
  up: MoveUpRight,
  down: MoveDownRight,
  neutral: MoveRight,
} as const;

export function MetricsSummaryCard({
  emptyMessage,
  icon: Icon,
  series,
  trendConfig,
}: MetricsSummaryCardProps) {
  const {
    data,
    deltaDirection,
    deltaLabel,
    deltaTone,
    description,
    title,
    valueLabel,
  } = series;
  const DeltaIcon = deltaIcon[deltaDirection];

  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle>{title}</CardTitle>
            <CardDescription> {description}</CardDescription>
          </div>
          <div className="rounded-full border border-border bg-muted/30 p-2 text-muted-foreground">
            <Icon className="size-5" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex items-end gap-3">
          <div className="text-3xl leading-none font-semibold tracking-tight text-foreground">
            {valueLabel}
          </div>
          <div
            className={`mb-1 inline-flex items-center gap-1 text-xl font-medium ${deltaToneClassName[deltaTone]}`}
          >
            <DeltaIcon className="size-5" />
            <span>{deltaLabel}</span>
          </div>
        </div>

        {data.length ? (
          <ChartContainer className="h-36 w-full" config={trendConfig}>
            <LineChart
              accessibilityLayer
              data={data}
              margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis axisLine={false} dataKey="label" hide tickLine={false} />
              <YAxis axisLine={false} hide tickLine={false} width={0} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    indicator="line"
                    labelFormatter={(_, payload) => {
                      const tooltipLabel = payload?.[0]?.payload?.tooltipLabel;
                      return typeof tooltipLabel === "string"
                        ? tooltipLabel
                        : "";
                    }}
                  />
                }
              />
              <Line
                dataKey="value"
                dot={false}
                stroke="var(--color-value)"
                strokeLinecap="round"
                strokeWidth={3}
                type="monotone"
              />
            </LineChart>
          </ChartContainer>
        ) : (
          <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-10 text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
