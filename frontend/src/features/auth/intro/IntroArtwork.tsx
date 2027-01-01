import { useMemo } from "react";
import { PLANT_STAGE_PATHS } from "../../../components/ui/PlantDoodle";
import { buildGrowthRingPath } from "../../../lib/time/growthRings";

/**
 * Scene 1 decorative artwork: small gold heatmap squares lighting up one by one.
 * Uses only static decorative coordinates (zero user data) and is hidden from
 * screen readers.
 */
const HEATMAP_CELLS = (() => {
  const cols = 12;
  const rows = 4;
  const pattern = [
    0, 2, 4, 7, 9, 11,
    13, 15, 18, 20, 22, 25,
    27, 29, 31, 34, 36, 39,
    41, 43, 45, 47,
  ];
  const litOrder = new Map<number, number>();
  pattern.forEach((cellIndex, order) => {
    litOrder.set(cellIndex, order);
  });

  const cells: { x: number; y: number; delayMs: number | null }[] = [];
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const idx = c * rows + r;
      const order = litOrder.get(idx);
      cells.push({
        x: 22 + c * 17,
        y: 44 + r * 17,
        delayMs: order !== undefined ? 200 + order * 85 : null,
      });
    }
  }
  return cells;
})();

export function HeatmapIntroArtwork() {
  return (
    <svg
      viewBox="0 0 246 160"
      fill="none"
      className="h-36 w-56 sm:h-40 sm:w-64"
      aria-hidden="true"
    >
      {HEATMAP_CELLS.map((cell, i) => (
        <rect
          key={i}
          x={cell.x}
          y={cell.y}
          width={12}
          height={12}
          rx={2.5}
          fill="#E8C547"
          fillOpacity={cell.delayMs === null ? 0.1 : undefined}
          className={
            cell.delayMs !== null ? "animate-intro-square-lit" : undefined
          }
          style={
            cell.delayMs !== null
              ? { animationDelay: `${cell.delayMs}ms` }
              : undefined
          }
        />
      ))}
    </svg>
  );
}

/**
 * Scene 2 decorative artwork: thin organic gold rings matching the dashboard's
 * growth rings, slowly expanding behind the line.
 */
export function RingsIntroArtwork() {
  const rings = useMemo(
    () =>
      [0, 1, 2, 3, 4].map((idx) => ({
        key: idx,
        d: buildGrowthRingPath(120, 80, 26 + idx * 18, 211 + idx * 41, 72),
        opacity: 0.28 - idx * 0.035,
        delayMs: idx * 180,
      })),
    [],
  );

  return (
    <svg
      viewBox="0 0 240 160"
      fill="none"
      className="h-36 w-56 sm:h-40 sm:w-64"
      aria-hidden="true"
    >
      {rings.map((ring) => (
        <path
          key={ring.key}
          d={ring.d}
          stroke="#E8C547"
          strokeWidth={1.25}
          strokeOpacity={ring.opacity}
          className="animate-intro-ring-expand"
          style={{ animationDelay: `${ring.delayMs}ms` }}
        />
      ))}
    </svg>
  );
}

/**
 * Scene 3 decorative artwork: reuses the exact hand-drawn plant sketch paths
 * from PlantDoodle.tsx in light green (#A8D5A2), drawing itself in once.
 */
export function PlantIntroArtwork() {
  const paths = PLANT_STAGE_PATHS.small;

  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      className="h-36 w-36 sm:h-40 sm:w-40"
      style={{ opacity: 0.42 }}
      aria-hidden="true"
    >
      {paths.map((d, index) => (
        <path
          key={index}
          d={d}
          pathLength={1}
          stroke="#A8D5A2"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-doodle-draw"
          style={{ animationDelay: `${180 + index * 140}ms` }}
        />
      ))}
    </svg>
  );
}
