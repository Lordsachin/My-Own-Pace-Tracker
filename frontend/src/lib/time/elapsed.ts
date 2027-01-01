import { Temporal } from "@js-temporal/polyfill";
import type { ElapsedTime, EventTimeInput, YearRingProgress } from "./types";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/**
 * Converts an event's local date, optional local time, and IANA time zone
 * into a Temporal.ZonedDateTime. When no time is provided, midnight (00:00:00)
 * in that time zone is used.
 */
export function toEventZonedDateTime(
  input: EventTimeInput,
): Temporal.ZonedDateTime {
  const plainDate = Temporal.PlainDate.from(input.date);

  if (input.time && input.time.trim().length > 0) {
    const plainTime = Temporal.PlainTime.from(input.time.trim());
    return plainDate.toPlainDateTime(plainTime).toZonedDateTime(input.timeZone);
  }

  return plainDate.toZonedDateTime({
    timeZone: input.timeZone,
    plainTime: Temporal.PlainTime.from("00:00:00"),
  });
}

/**
 * Calculates calendar-aware elapsed time (years, months, days, hours, minutes,
 * seconds) between an event timestamp and `now` (defaults to the current
 * instant in the event's time zone).
 *
 * Uses Temporal so leap years and DST transitions are handled accurately.
 */
export function calculateElapsedTime(
  input: EventTimeInput,
  now: Temporal.Instant = Temporal.Now.instant(),
): ElapsedTime {
  const eventZdt = toEventZonedDateTime(input);
  const nowZdt = now.toZonedDateTimeISO(input.timeZone);

  const comparison = Temporal.ZonedDateTime.compare(eventZdt, nowZdt);
  const isFuture = comparison > 0;

  const start = isFuture ? nowZdt : eventZdt;
  const end = isFuture ? eventZdt : nowZdt;

  const duration = start.until(end, {
    largestUnit: "years",
    smallestUnit: "seconds",
    roundingMode: "trunc",
  });

  const totalDaysDuration = start.until(end, {
    largestUnit: "days",
    smallestUnit: "days",
    roundingMode: "trunc",
  });

  return {
    years: duration.years,
    months: duration.months,
    days: duration.days,
    hours: duration.hours,
    minutes: duration.minutes,
    seconds: duration.seconds,
    isFuture,
    totalDays: totalDaysDuration.days,
  };
}

/**
 * Formats an ISO local date string ("2026-02-01") as "1 February 2026".
 */
export function formatDisplayDate(dateStr: string): string {
  const plainDate = Temporal.PlainDate.from(dateStr);
  const monthName = MONTH_NAMES[plainDate.month - 1] ?? "";
  return `${plainDate.day} ${monthName} ${plainDate.year}`;
}

/**
 * Computes completed years and current-year arc progress (0..1) using real
 * calendar anniversaries in the event's time zone.
 */
export function getYearRingProgress(
  input: EventTimeInput,
  now: Temporal.Instant = Temporal.Now.instant(),
): YearRingProgress {
  const eventZdt = toEventZonedDateTime(input);
  const nowZdt = now.toZonedDateTimeISO(input.timeZone);

  if (Temporal.ZonedDateTime.compare(eventZdt, nowZdt) > 0) {
    return { completedYears: 0, currentYearProgress: 0, isFuture: true };
  }

  const elapsed = eventZdt.until(nowZdt, {
    largestUnit: "years",
    smallestUnit: "seconds",
    roundingMode: "trunc",
  });

  const completedYears = elapsed.years;
  const lastAnniversary = eventZdt.add({ years: completedYears });
  const nextAnniversary = eventZdt.add({ years: completedYears + 1 });

  const spanNs = nextAnniversary.epochNanoseconds - lastAnniversary.epochNanoseconds;
  const elapsedNs = nowZdt.epochNanoseconds - lastAnniversary.epochNanoseconds;

  const progress =
    spanNs > 0n
      ? Math.min(1, Math.max(0, Number(elapsedNs) / Number(spanNs)))
      : 0;

  return {
    completedYears,
    currentYearProgress: progress,
    isFuture: false,
  };
}

/**
 * Formats an ElapsedTime into a short human-readable string, e.g.:
 * "2y 3m 14d" or "5h 12m 8s"
 */
export function formatElapsedCompact(elapsed: ElapsedTime): string {
  const parts: string[] = [];

  if (elapsed.years > 0) parts.push(`${elapsed.years}y`);
  if (elapsed.months > 0) parts.push(`${elapsed.months}m`);
  if (elapsed.days > 0) parts.push(`${elapsed.days}d`);

  if (parts.length === 0) {
    if (elapsed.hours > 0) parts.push(`${elapsed.hours}h`);
    if (elapsed.minutes > 0) parts.push(`${elapsed.minutes}m`);
    parts.push(`${elapsed.seconds}s`);
  }

  return parts.join(" ");
}
