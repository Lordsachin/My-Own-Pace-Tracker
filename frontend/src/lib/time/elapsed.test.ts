import { Temporal } from "@js-temporal/polyfill";
import { describe, expect, it } from "vitest";
import {
  calculateElapsedTime,
  formatDisplayDate,
  formatElapsedCompact,
  getYearRingProgress,
} from "./elapsed";

describe("calculateElapsedTime", () => {
  it("matches the required test case: 2026-02-01 to 2026-12-31 is 10 months, 30 days (333 days total)", () => {
    const now = Temporal.ZonedDateTime.from(
      "2026-12-31T00:00:00+00:00[UTC]",
    ).toInstant();

    const elapsed = calculateElapsedTime(
      { date: "2026-02-01", timeZone: "UTC" },
      now,
    );

    expect(elapsed.isFuture).toBe(false);
    expect(elapsed.years).toBe(0);
    expect(elapsed.months).toBe(10);
    expect(elapsed.days).toBe(30);
    expect(elapsed.totalDays).toBe(333);
  });

  it("calculates elapsed time for a past date and time in the same time zone", () => {
    const now = Temporal.ZonedDateTime.from(
      "2026-06-15T12:30:45+05:30[Asia/Kolkata]",
    ).toInstant();

    const elapsed = calculateElapsedTime(
      {
        date: "2024-03-10",
        time: "10:15",
        timeZone: "Asia/Kolkata",
      },
      now,
    );

    expect(elapsed.isFuture).toBe(false);
    expect(elapsed.years).toBe(2);
    expect(elapsed.months).toBe(3);
    expect(elapsed.days).toBe(5);
    expect(elapsed.hours).toBe(2);
    expect(elapsed.minutes).toBe(15);
    expect(elapsed.seconds).toBe(45);
  });

  it("handles leap day anniversaries accurately", () => {
    const feb28 = Temporal.ZonedDateTime.from(
      "2025-02-28T00:00:00+00:00[UTC]",
    ).toInstant();
    const mar01 = Temporal.ZonedDateTime.from(
      "2025-03-01T00:00:00+00:00[UTC]",
    ).toInstant();

    const onFeb28 = calculateElapsedTime(
      { date: "2024-02-29", timeZone: "UTC" },
      feb28,
    );
    expect(onFeb28.years).toBe(0);
    expect(onFeb28.months).toBe(11);
    expect(onFeb28.days).toBe(30);
    expect(onFeb28.totalDays).toBe(365);

    const onMar01 = calculateElapsedTime(
      { date: "2024-02-29", timeZone: "UTC" },
      mar01,
    );
    expect(onMar01.years).toBe(1);
    expect(onMar01.months).toBe(0);
    expect(onMar01.days).toBe(1);
    expect(onMar01.totalDays).toBe(366);
  });

  it("handles month-end clamping (Jan 31 to Feb 28 and Mar 1)", () => {
    const feb28 = Temporal.ZonedDateTime.from(
      "2026-02-28T00:00:00+00:00[UTC]",
    ).toInstant();
    const mar01 = Temporal.ZonedDateTime.from(
      "2026-03-01T00:00:00+00:00[UTC]",
    ).toInstant();

    const onFeb28 = calculateElapsedTime(
      { date: "2026-01-31", timeZone: "UTC" },
      feb28,
    );
    expect(onFeb28.months).toBe(0);
    expect(onFeb28.days).toBe(28);
    expect(onFeb28.totalDays).toBe(28);

    const onMar01 = calculateElapsedTime(
      { date: "2026-01-31", timeZone: "UTC" },
      mar01,
    );
    expect(onMar01.months).toBe(1);
    expect(onMar01.days).toBe(1);
    expect(onMar01.totalDays).toBe(29);
  });

  it("respects each event's IANA time zone for the same instant", () => {
    // 2026-06-01 02:00 UTC is still May 31 in New York (EDT, UTC-4),
    // but already June 1 in Kolkata (IST, UTC+5:30).
    const now = Temporal.Instant.from("2026-06-01T02:00:00Z");

    const ny = calculateElapsedTime(
      { date: "2026-05-31", timeZone: "America/New_York" },
      now,
    );
    const ist = calculateElapsedTime(
      { date: "2026-05-31", timeZone: "Asia/Kolkata" },
      now,
    );

    expect(ny.totalDays).toBe(0);
    expect(ist.totalDays).toBe(1);
  });

  it("handles future dates cleanly with isFuture set to true", () => {
    const now = Temporal.ZonedDateTime.from(
      "2026-01-01T00:00:00+00:00[UTC]",
    ).toInstant();

    const elapsed = calculateElapsedTime(
      { date: "2026-01-04", time: "12:00", timeZone: "UTC" },
      now,
    );

    expect(elapsed.isFuture).toBe(true);
    expect(elapsed.days).toBe(3);
    expect(elapsed.hours).toBe(12);
  });
});

describe("formatDisplayDate", () => {
  it("formats ISO dates as day Month year", () => {
    expect(formatDisplayDate("2026-02-01")).toBe("1 February 2026");
    expect(formatDisplayDate("2024-12-31")).toBe("31 December 2024");
  });
});

describe("getYearRingProgress", () => {
  it("returns completed years and current-year fraction", () => {
    const now = Temporal.ZonedDateTime.from(
      "2026-07-02T00:00:00+00:00[UTC]",
    ).toInstant();

    const progress = getYearRingProgress(
      { date: "2024-01-01", timeZone: "UTC" },
      now,
    );

    expect(progress.isFuture).toBe(false);
    expect(progress.completedYears).toBe(2);
    expect(progress.currentYearProgress).toBeGreaterThan(0.49);
    expect(progress.currentYearProgress).toBeLessThan(0.51);
  });
});

describe("formatElapsedCompact", () => {
  it("formats years, months, and days when present", () => {
    expect(
      formatElapsedCompact({
        years: 2,
        months: 3,
        days: 14,
        hours: 5,
        minutes: 10,
        seconds: 20,
        isFuture: false,
        totalDays: 836,
      }),
    ).toBe("2y 3m 14d");
  });
});
