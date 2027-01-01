import { getActiveWeekKeys } from "./growthRings";

export type PlantStage = "seed" | "sprout" | "small" | "bushy" | "tree";

/**
 * Maps the total number of distinct active weeks (Monday–Sunday) across all
 * activities and all years to a growing plant sketch stage.
 * - 0 weeks: seed
 * - 1-3 weeks: sprout
 * - 4-11 weeks: small
 * - 12-25 weeks: bushy
 * - 26+ weeks: tree
 */
export function getPlantStage(activeWeekCount: number): PlantStage {
  if (activeWeekCount <= 0) return "seed";
  if (activeWeekCount <= 3) return "sprout";
  if (activeWeekCount <= 11) return "small";
  if (activeWeekCount <= 25) return "bushy";
  return "tree";
}

/**
 * Counts distinct Monday–Sunday ISO weeks with at least one logged session
 * across multiple per-activity/per-year `dailyCounts` records.
 */
export function countDistinctActiveWeeks(
  dailyCountsList: Record<string, number>[],
): number {
  const weekSet = new Set<string>();
  for (const counts of dailyCountsList) {
    for (const key of getActiveWeekKeys(counts)) {
      weekSet.add(key);
    }
  }
  return weekSet.size;
}
