import { Temporal } from "@js-temporal/polyfill";

export const MAX_GROWTH_RINGS = 52;
export const BASE_GROWTH_RINGS = 3;

/**
 * Returns sorted unique ISO week keys ("YYYY-Www") for every date in
 * `dailyCounts` that has at least one logged session. Handles year boundaries
 * accurately using Temporal's week-of-year calendar fields.
 */
export function getActiveWeekKeys(
  dailyCounts: Record<string, number>,
): string[] {
  const weekSet = new Set<string>();

  for (const [dateStr, count] of Object.entries(dailyCounts)) {
    if (count <= 0) continue;
    const plainDate = Temporal.PlainDate.from(dateStr);
    const weekYear = plainDate.yearOfWeek;
    const weekNum = plainDate.weekOfYear;
    if (weekYear === undefined || weekNum === undefined) continue;
    weekSet.add(
      `${String(weekYear).padStart(4, "0")}-W${String(weekNum).padStart(2, "0")}`,
    );
  }

  return Array.from(weekSet).sort();
}

/**
 * Converts a week key ("2026-W53") into a stable positive integer seed so the
 * ring's slight organic irregularity never changes across reloads.
 */
export function seedFromWeekKey(weekKey: string): number {
  let hash = 0;
  for (let i = 0; i < weekKey.length; i += 1) {
    hash = (hash * 31 + weekKey.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Generates a closed, slightly irregular tree-ring SVG path centred at
 * `(cx, cy)` with nominal `radius`, deterministically perturbed by `seed`.
 */
export function buildGrowthRingPath(
  cx: number,
  cy: number,
  radius: number,
  seed: number,
  segments = 96,
): string {
  const p1 = (seed % 360) * (Math.PI / 180);
  const p2 = ((seed * 7) % 360) * (Math.PI / 180);
  const p3 = ((seed * 13) % 360) * (Math.PI / 180);

  const wobble = Math.min(10, Math.max(2.5, radius * 0.018));
  const points: string[] = [];

  for (let i = 0; i < segments; i += 1) {
    const angle = (i / segments) * Math.PI * 2;
    const offset =
      wobble *
      (0.55 * Math.sin(angle * 3 + p1) +
        0.3 * Math.cos(angle * 5 + p2) +
        0.15 * Math.sin(angle * 8 + p3));
    const r = radius + offset;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    points.push(
      `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`,
    );
  }

  return `${points.join(" ")} Z`;
}
