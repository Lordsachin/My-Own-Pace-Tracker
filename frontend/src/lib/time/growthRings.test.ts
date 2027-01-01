import { describe, expect, it } from "vitest";
import {
  buildGrowthRingPath,
  getActiveWeekKeys,
  seedFromWeekKey,
} from "./growthRings";

describe("getActiveWeekKeys", () => {
  it("deduplicates multiple days in the same week and ignores zero counts", () => {
    const keys = getActiveWeekKeys({
      "2026-06-01": 1, // Monday W23
      "2026-06-03": 2, // Wednesday W23
      "2026-06-04": 0, // ignored
      "2026-06-10": 1, // Wednesday W24
    });
    expect(keys).toEqual(["2026-W23", "2026-W24"]);
  });

  it("handles ISO week year boundaries accurately", () => {
    // 2026-12-31 (Thu) and 2027-01-01 (Fri) are both in ISO week 2026-W53
    const keys = getActiveWeekKeys({
      "2026-12-31": 1,
      "2027-01-01": 1,
      "2027-01-04": 1, // Monday -> 2027-W01
    });
    expect(keys).toEqual(["2026-W53", "2027-W01"]);
  });
});

describe("buildGrowthRingPath", () => {
  it("produces identical SVG paths for the same seed", () => {
    const seed = seedFromWeekKey("2027-W01");
    const first = buildGrowthRingPath(100, 100, 220, seed);
    const second = buildGrowthRingPath(100, 100, 220, seed);
    expect(first).toBe(second);
    expect(first.startsWith("M")).toBe(true);
    expect(first.endsWith("Z")).toBe(true);
  });

  it("produces distinct paths for different week keys", () => {
    const p1 = buildGrowthRingPath(100, 100, 220, seedFromWeekKey("2026-W52"));
    const p2 = buildGrowthRingPath(100, 100, 220, seedFromWeekKey("2027-W01"));
    expect(p1).not.toBe(p2);
  });
});
