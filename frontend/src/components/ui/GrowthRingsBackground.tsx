import { useMemo } from "react";
import {
  BASE_GROWTH_RINGS,
  MAX_GROWTH_RINGS,
  buildGrowthRingPath,
  seedFromWeekKey,
} from "../../lib/time/growthRings";

interface GrowthRingsBackgroundProps {
  /** Distinct ISO week keys (e.g. ["2026-W53", "2027-W01"]) with >= 1 session */
  weekKeys: string[];
}

// Centre sits just beyond the top-right corner of the 1200x800 viewBox so
// smooth, wide tree-ring arcs sweep noticeably across the upper-right canvas.
const VIEW_WIDTH = 1200;
const VIEW_HEIGHT = 800;
const CENTER_X = 1220;
const CENTER_Y = -40;
const START_RADIUS = 210;
const RING_STEP = 24;

export function GrowthRingsBackground({
  weekKeys,
}: GrowthRingsBackgroundProps) {
  const cappedWeeks = useMemo(
    () => weekKeys.slice(-MAX_GROWTH_RINGS),
    [weekKeys],
  );

  const basePaths = useMemo(
    () =>
      Array.from({ length: BASE_GROWTH_RINGS }, (_, idx) => ({
        key: `base-${idx}`,
        d: buildGrowthRingPath(
          CENTER_X,
          CENTER_Y,
          START_RADIUS + idx * RING_STEP,
          101 + idx * 37,
        ),
      })),
    [],
  );

  const activityPaths = useMemo(
    () =>
      cappedWeeks.map((weekKey, idx) => ({
        key: weekKey,
        d: buildGrowthRingPath(
          CENTER_X,
          CENTER_Y,
          START_RADIUS + (BASE_GROWTH_RINGS + idx) * RING_STEP,
          seedFromWeekKey(weekKey),
        ),
        opacity: 0.3 + (idx % 3) * 0.05,
      })),
    [cappedWeeks],
  );

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        preserveAspectRatio="xMaxYMin slice"
        className="h-full w-full"
        fill="none"
      >
        {basePaths.map((ring, idx) => (
          <path
            key={ring.key}
            d={ring.d}
            pathLength={1}
            stroke="#E8C547"
            strokeOpacity={0.28}
            strokeWidth={1.25}
            strokeLinecap="round"
            className="animate-doodle-draw"
            style={{ animationDelay: `${idx * 120}ms` }}
          />
        ))}

        {activityPaths.map((ring, idx) => (
          <path
            key={ring.key}
            d={ring.d}
            pathLength={1}
            stroke="#E8C547"
            strokeOpacity={ring.opacity}
            strokeWidth={1.25}
            strokeLinecap="round"
            className="animate-doodle-draw"
            style={{ animationDelay: `${(BASE_GROWTH_RINGS + idx) * 120}ms` }}
          />
        ))}
      </svg>
    </div>
  );
}
