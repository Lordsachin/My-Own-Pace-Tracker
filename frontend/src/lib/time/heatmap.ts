import { Temporal } from "@js-temporal/polyfill";

export interface HeatmapMonth {
  /** 1-indexed month (1 = January, 12 = December) */
  month: number;
  label: string;
  /** Columns are weeks; each week has 7 rows (index 0 = Monday, 6 = Sunday) */
  weeks: (string | null)[][];
}

export interface HistoryStats {
  totalLogs: number;
  /** Average whole/fractional days between consecutive logged dates, or null if < 2 logs */
  averageGapDays: number | null;
  /** Longest gap in days between consecutive logged dates, or null if < 2 logs */
  longestGapDays: number | null;
}

const SHORT_MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Builds 12 separate month blocks for `year`. Each month block is an array of
 * week columns with 7 rows ordered Monday (0) through Sunday (6).
 */
export function buildYearMonths(year: number): HeatmapMonth[] {
  return SHORT_MONTH_LABELS.map((label, idx) => {
    const month = idx + 1;
    const firstDay = Temporal.PlainDate.from({ year, month, day: 1 });
    const daysInMonth = firstDay.daysInMonth;

    // Temporal.dayOfWeek: 1 = Monday ... 7 = Sunday
    const startRow = firstDay.dayOfWeek - 1;
    const totalCells = startRow + daysInMonth;
    const weekCount = Math.ceil(totalCells / 7);

    const weeks: (string | null)[][] = Array.from({ length: weekCount }, () =>
      Array.from({ length: 7 }, () => null),
    );

    for (let day = 1; day <= daysInMonth; day += 1) {
      const cellIndex = startRow + (day - 1);
      const weekIdx = Math.floor(cellIndex / 7);
      const rowIdx = cellIndex % 7;
      const dateStr = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const col = weeks[weekIdx];
      if (col) {
        col[rowIdx] = dateStr;
      }
    }

    return { month, label, weeks };
  });
}

/**
 * Returns today's local YYYY-MM-DD date in the given IANA time zone.
 */
export function getTodayInTimeZone(
  timeZone: string,
  now: Temporal.Instant = Temporal.Now.instant(),
): string {
  return now.toZonedDateTimeISO(timeZone).toPlainDate().toString();
}

/**
 * Computes yearly log total, average gap, and longest gap from an iterable
 * of YYYY-MM-DD logged dates. Only counts dates inside `year`.
 */
export function computeHistoryStats(
  loggedDates: Iterable<string>,
  year: number,
): HistoryStats {
  const yearPrefix = `${String(year).padStart(4, "0")}-`;
  const uniqueSorted = Array.from(
    new Set(
      Array.from(loggedDates).filter((d) => d.startsWith(yearPrefix)),
    ),
  ).sort();

  const totalLogs = uniqueSorted.length;
  if (totalLogs < 2) {
    return {
      totalLogs,
      averageGapDays: null,
      longestGapDays: null,
    };
  }

  let totalGap = 0;
  let longestGap = 0;

  for (let i = 1; i < uniqueSorted.length; i += 1) {
    const prevStr = uniqueSorted[i - 1];
    const currStr = uniqueSorted[i];
    if (!prevStr || !currStr) continue;
    const prev = Temporal.PlainDate.from(prevStr);
    const curr = Temporal.PlainDate.from(currStr);
    const gap = prev.until(curr, { largestUnit: "days" }).days;
    totalGap += gap;
    if (gap > longestGap) longestGap = gap;
  }

  return {
    totalLogs,
    averageGapDays: totalGap / (totalLogs - 1),
    longestGapDays: longestGap,
  };
}

export interface RollingWeek {
  /** 7 entries ordered Monday (0) through Sunday (6) */
  days: string[];
  /** Short month label shown when a new month starts in this week */
  monthLabel: string | null;
}

export interface RollingHeatmapData {
  weeks: RollingWeek[];
  /** Distinct calendar years spanned by the rolling range (e.g. [2026, 2027]) */
  years: number[];
}

/**
 * Builds a Monday–Sunday rolling grid ending on the week containing `todayStr`.
 * Used for compact activity heatmaps (26 weeks desktop, 12 weeks mobile).
 */
export function buildRollingWeeks(
  todayStr: string,
  weekCount: number,
): RollingHeatmapData {
  const today = Temporal.PlainDate.from(todayStr);
  const currentWeekMonday = today.subtract({ days: today.dayOfWeek - 1 });
  const firstMonday = currentWeekMonday.subtract({
    days: (weekCount - 1) * 7,
  });

  const yearSet = new Set<number>();
  const weeks: RollingWeek[] = [];
  let prevMonth = -1;

  for (let w = 0; w < weekCount; w += 1) {
    const weekStart = firstMonday.add({ days: w * 7 });
    const days: string[] = [];
    let monthLabel: string | null = null;

    for (let d = 0; d < 7; d += 1) {
      const date = weekStart.add({ days: d });
      yearSet.add(date.year);
      days.push(date.toString());

      // Place month label above the week that contains the 1st (or on the first column).
      if (date.day === 1 || (w === 0 && d === 0)) {
        if (date.month !== prevMonth) {
          monthLabel = SHORT_MONTH_LABELS[date.month - 1] ?? null;
          prevMonth = date.month;
        }
      }
    }

    weeks.push({ days, monthLabel });
  }

  return {
    weeks,
    years: Array.from(yearSet).sort((a, b) => a - b),
  };
}
