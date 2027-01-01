import { Temporal } from "@js-temporal/polyfill";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { formatDisplayDate } from "../../lib/time/elapsed";
import { buildRollingWeeks } from "../../lib/time/heatmap";

interface RollingActivityHeatmapProps {
  activityTitle: string;
  today: string;
  dailyCounts: Record<string, number>;
  onSelectDate: (dateStr: string) => void;
}

export function RollingActivityHeatmap({
  activityTitle,
  today,
  dailyCounts,
  onSelectDate,
}: RollingActivityHeatmapProps) {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(min-width: 640px)").matches
      : true,
  );
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const weekCount = isDesktop ? 26 : 12;
  const rolling = useMemo(
    () => buildRollingWeeks(today, weekCount),
    [today, weekCount],
  );

  const visibleLoggedDays = useMemo(() => {
    let total = 0;
    for (const week of rolling.weeks) {
      for (const dateStr of week.days) {
        if ((dailyCounts[dateStr] ?? 0) > 0) total += 1;
      }
    }
    return total;
  }, [rolling, dailyCounts]);

  function handleCellKeyDown(
    e: KeyboardEvent<HTMLButtonElement>,
    dateStr: string,
  ) {
    let deltaDays = 0;
    if (e.key === "ArrowDown") deltaDays = 1;
    else if (e.key === "ArrowUp") deltaDays = -1;
    else if (e.key === "ArrowRight") deltaDays = 7;
    else if (e.key === "ArrowLeft") deltaDays = -7;
    else return;

    e.preventDefault();
    const nextDate = Temporal.PlainDate.from(dateStr)
      .add({ days: deltaDays })
      .toString();
    const target = cellRefs.current.get(nextDate);
    if (target && !target.disabled) {
      target.focus();
      setActiveDate(nextDate);
    }
  }

  const activeText = useMemo(() => {
    if (!activeDate) return null;
    const formatted = formatDisplayDate(activeDate);
    if (activeDate > today) return `${formatted} · Future`;
    const count = dailyCounts[activeDate] ?? 0;
    if (count === 0) return `${formatted} · Not logged`;
    return `${formatted} · ${count} ${count === 1 ? "session" : "sessions"}`;
  }, [activeDate, today, dailyCounts]);

  return (
    <div className="mt-5 w-full overflow-x-auto">
      <p className="sr-only">
        {activityTitle}, last {weekCount} weeks: {visibleLoggedDays}{" "}
        {visibleLoggedDays === 1 ? "day" : "days"} logged.
      </p>

      <div
        className="grid w-full max-w-[300px] gap-[4px] sm:max-w-[560px]"
        style={{
          gridTemplateColumns: `repeat(${weekCount}, minmax(0, 1fr))`,
        }}
      >
        {rolling.weeks.map((week, wIdx) => (
          <div key={wIdx} className="flex flex-col gap-[4px]">
            <span className="h-4 truncate text-[10px] leading-4 text-muted">
              {week.monthLabel ?? ""}
            </span>

            {week.days.map((dateStr) => {
              const isFuture = dateStr > today;
              const isToday = dateStr === today;
              const count = dailyCounts[dateStr] ?? 0;

              const colorClass = isFuture
                ? "bg-border/35 cursor-not-allowed"
                : count === 0
                  ? "bg-border hover:bg-muted/35"
                  : count === 1
                    ? "bg-accent/55 hover:bg-accent-hover"
                    : count === 2
                      ? "bg-accent/80 hover:bg-accent-hover"
                      : "bg-accent hover:bg-accent-hover";

              const outlineClass = isToday
                ? "ring-1 ring-text ring-offset-1 ring-offset-bg"
                : "";

              return (
                <button
                  key={dateStr}
                  ref={(el) => {
                    if (el) cellRefs.current.set(dateStr, el);
                    else cellRefs.current.delete(dateStr);
                  }}
                  type="button"
                  disabled={isFuture}
                  aria-label={`${formatDisplayDate(dateStr)}, ${
                    isFuture
                      ? "future date"
                      : count === 0
                        ? "not logged"
                        : `${count} ${count === 1 ? "session" : "sessions"}`
                  }`}
                  onMouseEnter={() => setActiveDate(dateStr)}
                  onMouseLeave={() => setActiveDate(null)}
                  onFocus={() => setActiveDate(dateStr)}
                  onBlur={() => setActiveDate(null)}
                  onClick={() => onSelectDate(dateStr)}
                  onKeyDown={(e) => handleCellKeyDown(e, dateStr)}
                  className={`aspect-square w-full rounded-[2px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${colorClass} ${outlineClass}`}
                />
              );
            })}
          </div>
        ))}
      </div>

      <p
        className="mt-2 min-h-[16px] text-[11px] text-muted"
        aria-live="polite"
      >
        {activeText ?? `Last ${weekCount} weeks`}
      </p>
    </div>
  );
}
