import type { CSSProperties } from "react";

interface TimeRingsProps {
  completedYears: number;
  currentYearProgress: number;
  isFuture?: boolean;
}

const SIZE = 240;
const CENTER = SIZE / 2;
const MAX_VISIBLE_RINGS = 12;

export function TimeRings({
  completedYears,
  currentYearProgress,
  isFuture = false,
}: TimeRingsProps) {
  const visibleCompleted = Math.min(completedYears, MAX_VISIBLE_RINGS);
  const totalRings = isFuture ? 1 : visibleCompleted + 1;
  const maxRadius = 104;
  const minRadius = 28;
  const step =
    totalRings > 1
      ? Math.min(12, (maxRadius - minRadius) / (totalRings - 1))
      : 0;

  const rings = Array.from({ length: totalRings }, (_, idx) => {
    const radius = maxRadius - idx * step;
    const circumference = 2 * Math.PI * radius;
    const isPartial = !isFuture && idx === visibleCompleted;
    const progress = isFuture ? 0 : isPartial ? currentYearProgress : 1;
    const dashOffset = circumference * (1 - progress);

    return {
      idx,
      radius,
      circumference,
      dashOffset,
      isPartial,
    };
  });

  return (
    <figure className="flex flex-col items-center">
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="h-52 w-52 sm:h-60 sm:w-60"
        role="img"
        aria-label={
          isFuture
            ? "Upcoming event ring"
            : `${completedYears} completed ${completedYears === 1 ? "year" : "years"} and ${Math.round(currentYearProgress * 100)}% of the current year`
        }
      >
        <g transform={`rotate(-90 ${CENTER} ${CENTER})`}>
          {rings.map((ring) => {
            const style = {
              "--ring-circumference": `${ring.circumference}`,
              "--ring-offset": `${ring.dashOffset}`,
              animationDelay: `${ring.idx * 70}ms`,
            } as CSSProperties;

            return (
              <g key={ring.idx}>
                <circle
                  cx={CENTER}
                  cy={CENTER}
                  r={ring.radius}
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth={ring.isPartial ? 2 : 1.25}
                />
                {!isFuture && (
                  <circle
                    cx={CENTER}
                    cy={CENTER}
                    r={ring.radius}
                    fill="none"
                    stroke={
                      ring.isPartial
                        ? "var(--color-accent)"
                        : "var(--color-text)"
                    }
                    strokeOpacity={ring.isPartial ? 1 : 0.42}
                    strokeWidth={ring.isPartial ? 2.25 : 1.25}
                    strokeLinecap="round"
                    strokeDasharray={ring.circumference}
                    strokeDashoffset={ring.dashOffset}
                    className="animate-ring-draw"
                    style={style}
                  />
                )}
              </g>
            );
          })}
        </g>

        <circle
          cx={CENTER}
          cy={CENTER}
          r={2.5}
          fill={isFuture ? "var(--color-muted)" : "var(--color-accent)"}
        />
      </svg>

      <figcaption className="mt-3 text-center text-xs tracking-wide text-muted">
        {isFuture
          ? "Awaiting first day"
          : completedYears > 0
            ? `${completedYears} completed ${completedYears === 1 ? "year" : "years"} · ${Math.round(currentYearProgress * 100)}% of year ${completedYears + 1}`
            : `${Math.round(currentYearProgress * 100)}% through year 1`}
      </figcaption>
    </figure>
  );
}
