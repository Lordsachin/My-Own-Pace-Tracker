import { describe, expect, it } from "vitest";
import { countDistinctActiveWeeks, getPlantStage } from "./plant";

describe("getPlantStage", () => {
  it("maps every stage threshold accurately", () => {
    expect(getPlantStage(0)).toBe("seed");
    expect(getPlantStage(1)).toBe("sprout");
    expect(getPlantStage(3)).toBe("sprout");
    expect(getPlantStage(4)).toBe("small");
    expect(getPlantStage(11)).toBe("small");
    expect(getPlantStage(12)).toBe("bushy");
    expect(getPlantStage(25)).toBe("bushy");
    expect(getPlantStage(26)).toBe("tree");
    expect(getPlantStage(40)).toBe("tree");
  });
});

describe("countDistinctActiveWeeks", () => {
  it("deduplicates across activities and handles weeks crossing a new year", () => {
    // 2026-12-31 (Thu) and 2027-01-01 (Fri) are both ISO week 2026-W53
    // 2027-01-04 (Mon) starts 2027-W01
    const count = countDistinctActiveWeeks([
      { "2026-12-31": 1, "2027-01-04": 2 },
      { "2027-01-01": 1, "2026-12-21": 1 }, // 2026-W52
    ]);
    expect(count).toBe(3);
  });

  it("returns 0 when there are no logged sessions", () => {
    expect(countDistinctActiveWeeks([{}, { "2027-01-01": 0 }])).toBe(0);
  });
});
