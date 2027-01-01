import type { CSSProperties } from "react";

interface TimeRingsProps {
  completedYears: number;
  currentYearProgress: number;
  isFuture?: boolean;
  /** Diameter in pixels for responsive placement (e.g., ticket stub vs Your year panel) */
  size?: number;
  showCaption?: boolean;
  captionOverride?: string;
}

const MAX_VISIBLE_RINGS = 12;

export function TimeRings({
  completedYears,
  currentYearProgress,
  isFuture = false,
  size = 220,
  showCaption = true,
  captionOverride,
}: TimeRingsProps) {
  const center = size / 2;
  const visibleCompleted = Math.min(completedYears, MAX_VISIBLE_RINGS);
  const totalRings = isFuture ? 1 : visibleCompleted + 1;
  const maxRadius = size * 0.43;
  const minRadius = size * 0.16;
  const step =
    totalRings > 1
      ? Math.min(size * 0.055, (maxRadius - minRadius) / (totalRings - 1))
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

  const strokeBase = size < 130 ? 2.5 : 2;
  const strokePartial = size < 130 ? 3.5 : 3;

  const defaultCaption = isFuture
    ? "Awaiting start"
    : completedYears > 0
      ? `${completedYears} ${completedYears === 1 ? "year" : "years"} · ${Math.round(currentYearProgress * 100)}% of year ${completedYears + 1}`
      : `${Math.round(currentYearProgress * 100)}% of year 1`;

  return (
    <figure className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="shrink-0"
        style={{ width: size, height: size }}
        role="img"
        aria-label={captionOverride ?? defaultCaption}
      >
        <g transform={`rotate(-90 ${center} ${center})`}>
          {rings.map((ring) => {
            const style = {
              "--ring-circumference": `${ring.circumference}`,
              "--ring-offset": `${ring.dashOffset}`,
              animationDelay: `${ring.idx * 70}ms`,
            } as CSSProperties;

            return (
              <g key={ring.idx}>
                <circle
                  cx={center}
                  cy={center}
                  r={ring.radius}
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth={ring.isPartial ? strokePartial - 0.5 : strokeBase}
                />
                {!isFuture && (
                  <circle
                    cx={center}
                    cy={center}
                    r={ring.radius}
                    fill="none"
                    stroke={
                      ring.isPartial
                        ? "var(--color-accent)"
                        : "var(--color-text)"
                    }
                    strokeOpacity={ring.isPartial ? 1 : 0.35}
                    strokeWidth={ring.isPartial ? strokePartial : strokeBase}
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
          cx={center}
          cy={center}
          r={size < 130 ? 2 : 2.5}
          fill={isFuture ? "var(--color-muted)" : "var(--color-accent)"}
        />
      </svg>

      {showCaption && (
        <figcaption className="mt-2.5 text-center text-xs text-muted">
          {captionOverride ?? defaultCaption}
        </figcaption>
      )}
    </figure>
  );
}
