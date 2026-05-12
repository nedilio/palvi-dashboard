import type {
  MetricValue,
  TimeBucket,
  TimeGrouping,
  TimeRange,
  TimeSeriesPoint,
  VisibleTimeSeries,
} from "@/types/time-series";

const shortDateFormatter = new Intl.DateTimeFormat("es-CL", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

const longDateFormatter = new Intl.DateTimeFormat("es-CL", {
  day: "2-digit",
  month: "long",
  timeZone: "UTC",
  year: "numeric",
});

const monthLabelFormatter = new Intl.DateTimeFormat("es-CL", {
  month: "short",
  timeZone: "UTC",
});

const monthFormatter = new Intl.DateTimeFormat("es-CL", {
  month: "short",
  timeZone: "UTC",
  year: "numeric",
});

const averageMetricMatcher = /(^avg_|_avg_)/;

export function getGroupingForRange(range: TimeRange): TimeGrouping {
  switch (range) {
    case "7d":
      return "day";
    case "30d":
      return "week";
    case "1y":
      return "month";
  }
}

export function parseIsoDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatIsoDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function addUtcDays(value: Date, amount: number): Date {
  const next = new Date(value);
  next.setUTCDate(next.getUTCDate() + amount);
  return next;
}

export function addUtcMonths(value: Date, amount: number): Date {
  const next = new Date(value);
  next.setUTCMonth(next.getUTCMonth() + amount);
  return next;
}

export function startOfUtcMonth(value: Date): Date {
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), 1));
}

export function clampIsoDate(
  value: string,
  minIsoDate: string,
  maxIsoDate: string,
): string {
  if (value < minIsoDate) {
    return minIsoDate;
  }

  if (value > maxIsoDate) {
    return maxIsoDate;
  }

  return value;
}

export function shiftWindowEnd(
  endDate: string,
  range: TimeRange,
  direction: -1 | 1,
): string {
  const parsedEndDate = parseIsoDate(endDate);

  switch (range) {
    case "7d":
      return formatIsoDate(addUtcDays(parsedEndDate, direction * 7));
    case "30d":
      return formatIsoDate(addUtcDays(parsedEndDate, direction * 30));
    case "1y":
      return formatIsoDate(addUtcMonths(parsedEndDate, direction * 12));
  }
}

export function getWindowBounds(endDate: string, range: TimeRange) {
  const parsedEndDate = parseIsoDate(endDate);

  switch (range) {
    case "7d":
      return {
        startDate: formatIsoDate(addUtcDays(parsedEndDate, -6)),
        endDate,
      };
    case "30d":
      return {
        startDate: formatIsoDate(addUtcDays(parsedEndDate, -29)),
        endDate,
      };
    case "1y":
      return {
        startDate: formatIsoDate(startOfUtcMonth(addUtcMonths(parsedEndDate, -11))),
        endDate,
      };
  }
}

export function buildVisibleTimeSeries<T extends string>({
  days,
  range,
  endDate,
  metricKeys,
}: {
  days: TimeSeriesPoint<T>[];
  range: TimeRange;
  endDate: string;
  metricKeys: readonly T[];
}): VisibleTimeSeries<T> {
  const grouping = getGroupingForRange(range);
  const { startDate, endDate: boundedEndDate } = getWindowBounds(endDate, range);
  const visibleDays = days.filter(
    (day) => day.date >= startDate && day.date <= boundedEndDate,
  );

  return {
    range,
    grouping,
    startDate,
    endDate: boundedEndDate,
    label: formatVisibleRangeLabel(startDate, boundedEndDate),
    buckets: buildBuckets({
      days,
      visibleDays,
      grouping,
      startDate,
      endDate: boundedEndDate,
      metricKeys,
    }),
  };
}

function buildBuckets<T extends string>({
  days,
  visibleDays,
  grouping,
  startDate,
  endDate,
  metricKeys,
}: {
  days: TimeSeriesPoint<T>[];
  visibleDays: TimeSeriesPoint<T>[];
  grouping: TimeGrouping;
  startDate: string;
  endDate: string;
  metricKeys: readonly T[];
}): TimeBucket<T>[] {
  switch (grouping) {
    case "day":
      return visibleDays.map((day) => ({
        key: day.date,
        label: shortDateFormatter.format(parseIsoDate(day.date)),
        tooltipLabel: longDateFormatter.format(parseIsoDate(day.date)),
        startDate: day.date,
        endDate: day.date,
        metrics: aggregateMetrics([day], metricKeys),
        sourceCount: 1,
      }));
    case "week":
      return buildWeeklyBuckets(days, startDate, endDate, metricKeys);
    case "month":
      return buildMonthlyBuckets(visibleDays, metricKeys);
  }
}

function buildWeeklyBuckets<T extends string>(
  days: TimeSeriesPoint<T>[],
  startDate: string,
  endDate: string,
  metricKeys: readonly T[],
): TimeBucket<T>[] {
  const buckets: TimeBucket<T>[] = [];
  const parsedStartDate = parseIsoDate(startDate);
  const parsedEndDate = parseIsoDate(endDate);
  const parsedEarliestDate = parseIsoDate(days[0]?.date ?? startDate);
  let cursor = parsedEndDate;

  while (cursor >= parsedStartDate) {
    const bucketEnd = formatIsoDate(cursor);
    const bucketStart = formatIsoDate(
      addUtcDays(cursor, -Math.min(6, diffInDays(parsedEarliestDate, cursor))),
    );
    const bucketDays = days.filter(
      (day) => day.date >= bucketStart && day.date <= bucketEnd,
    );

    if (bucketDays.length > 0) {
      buckets.push({
        key: `${bucketStart}:${bucketEnd}`,
        label: formatWeekLabel(bucketStart, bucketEnd),
        tooltipLabel: formatVisibleRangeLabel(bucketStart, bucketEnd),
        startDate: bucketStart,
        endDate: bucketEnd,
        metrics: aggregateMetrics(bucketDays, metricKeys),
        sourceCount: bucketDays.length,
      });
    }

    cursor = addUtcDays(cursor, -7);
  }

  return buckets.reverse();
}

function buildMonthlyBuckets<T extends string>(
  days: TimeSeriesPoint<T>[],
  metricKeys: readonly T[],
): TimeBucket<T>[] {
  const monthMap = new Map<string, TimeSeriesPoint<T>[]>();

  for (const day of days) {
    const parsedDate = parseIsoDate(day.date);
    const monthKey = `${parsedDate.getUTCFullYear()}-${String(
      parsedDate.getUTCMonth() + 1,
    ).padStart(2, "0")}`;
    const bucket = monthMap.get(monthKey);

    if (bucket) {
      bucket.push(day);
    } else {
      monthMap.set(monthKey, [day]);
    }
  }

  return Array.from(monthMap.values()).map((monthDays) => {
    const firstDay = monthDays[0];
    const lastDay = monthDays[monthDays.length - 1];
    const parsedFirstDay = parseIsoDate(firstDay.date);

    return {
      key: `${firstDay.date}:${lastDay.date}`,
      label: monthFormatter.format(parsedFirstDay),
      tooltipLabel: formatVisibleRangeLabel(firstDay.date, lastDay.date),
      startDate: firstDay.date,
      endDate: lastDay.date,
      metrics: aggregateMetrics(monthDays, metricKeys),
      sourceCount: monthDays.length,
    };
  });
}

function aggregateMetrics<T extends string>(
  days: TimeSeriesPoint<T>[],
  metricKeys: readonly T[],
): Partial<Record<T, number | null>> {
  const metrics: Partial<Record<T, number | null>> = {};

  for (const metricKey of metricKeys) {
    const values = days.map((day) => day.metrics[metricKey]);

    metrics[metricKey] = isAverageMetric(metricKey)
      ? averageMetricValues(values)
      : sumMetricValues(values);
  }

  return metrics;
}

function isAverageMetric(metricKey: string) {
  return averageMetricMatcher.test(metricKey);
}

function sumMetricValues(values: MetricValue[]) {
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

function averageMetricValues(values: MetricValue[]) {
  const validValues = values.filter((value): value is number => value != null);

  if (!validValues.length) {
    return null;
  }

  const total = validValues.reduce<number>((sum, value) => sum + value, 0);
  return total / validValues.length;
}

function diffInDays(startDate: Date, endDate: Date) {
  return Math.abs(
    Math.floor(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24),
    ),
  );
}

function formatVisibleRangeLabel(startDate: string, endDate: string) {
  return `${longDateFormatter.format(parseIsoDate(startDate))} - ${longDateFormatter.format(parseIsoDate(endDate))}`;
}

function formatWeekLabel(startDate: string, endDate: string) {
  const parsedStartDate = parseIsoDate(startDate);
  const parsedEndDate = parseIsoDate(endDate);
  const sameMonth =
    parsedStartDate.getUTCFullYear() === parsedEndDate.getUTCFullYear() &&
    parsedStartDate.getUTCMonth() === parsedEndDate.getUTCMonth();

  if (sameMonth) {
    return `${String(parsedStartDate.getUTCDate()).padStart(2, "0")}-${String(
      parsedEndDate.getUTCDate(),
    ).padStart(2, "0")} ${monthLabelFormatter.format(parsedStartDate)}`;
  }

  return `${shortDateFormatter.format(parsedStartDate)} - ${shortDateFormatter.format(parsedEndDate)}`;
}
