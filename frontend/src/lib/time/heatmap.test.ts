import { Temporal } from "@js-temporal/polyfill";
import { describe, expect, it } from "vitest";
import {
  buildRollingWeeks,
  buildYearMonths,
  computeHistoryStats,
  getTodayInTimeZone,
} from "./heatmap";

describe("buildYearMonths", () => {
  it("handles leap year February (29 days in 2024, 28 days in 2026)", () => {
    const months2024 = buildYearMonths(2024);
    const feb2024Days = months2024[1]!.weeks.flat().filter(Boolean);
    expect(feb2024Days).toHaveLength(29);
    expect(feb2024Days).toContain("2024-02-29");

    const months2026 = buildYearMonths(2026);
    const feb2026Days = months2026[1]!.weeks.flat().filter(Boolean);
    expect(feb2026Days).toHaveLength(28);
    expect(feb2026Days).not.toContain("2026-02-29");
  });

  it("places days in Monday (0) through Sunday (6) rows", () => {
    // 2026-02-01 is a Sunday -> row index 6 of week 0
    const months2026 = buildYearMonths(2026);
    const feb = months2026[1]!;
    expect(feb.label).toBe("Feb");
    expect(feb.weeks[0]![6]).toBe("2026-02-01");
    expect(feb.weeks[0]![0]).toBeNull();
    // 2026-02-02 is Monday -> row index 0 of week 1
    expect(feb.weeks[1]![0]).toBe("2026-02-02");
  });
});

describe("getTodayInTimeZone", () => {
  it("returns different dates for the same UTC instant across time zones", () => {
    const instant = Temporal.Instant.from("2026-06-01T02:00:00Z");
    expect(getTodayInTimeZone("America/New_York", instant)).toBe("2026-05-31");
    expect(getTodayInTimeZone("Asia/Kolkata", instant)).toBe("2026-06-01");
  });
});

describe("computeHistoryStats", () => {
  it("hides gaps when there are fewer than 2 logs in the year", () => {
    expect(computeHistoryStats([], 2026)).toEqual({
      totalLogs: 0,
      averageGapDays: null,
      longestGapDays: null,
    });
    expect(computeHistoryStats(["2026-03-01"], 2026)).toEqual({
      totalLogs: 1,
      averageGapDays: null,
      longestGapDays: null,
    });
  });

  it("calculates total logs, average gap, and longest gap accurately", () => {
    // Logs on Jan 1, Jan 6 (gap 5), Jan 16 (gap 10); 2025 date ignored
    const stats = computeHistoryStats(
      ["2025-12-31", "2026-01-01", "2026-01-06", "2026-01-16", "2026-01-06"],
      2026,
    );
    expect(stats.totalLogs).toBe(3);
    expect(stats.averageGapDays).toBe(7.5);
    expect(stats.longestGapDays).toBe(10);
  });
});

describe("buildRollingWeeks", () => {
  it("returns 26 Monday-Sunday weeks and both years when crossing Jan 1", () => {
    const rolling = buildRollingWeeks("2027-01-01", 26);
    expect(rolling.weeks).toHaveLength(26);
    expect(rolling.years).toEqual([2026, 2027]);

    const lastWeek = rolling.weeks[25]!;
    expect(lastWeek.days).toHaveLength(7);
    // 2027-01-01 is a Friday -> index 4 (Mon=0..Fri=4)
    expect(lastWeek.days[4]).toBe("2027-01-01");
    expect(lastWeek.days[0]).toBe("2026-12-28");
    expect(lastWeek.monthLabel).toBe("Jan");
  });

  it("returns 12 weeks for compact mobile view within a single year", () => {
    const rolling = buildRollingWeeks("2026-09-15", 12);
    expect(rolling.weeks).toHaveLength(12);
    expect(rolling.years).toEqual([2026]);
  });
});
