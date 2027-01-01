import { Temporal } from "@js-temporal/polyfill";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { formatDisplayDate } from "../../lib/time/elapsed";
import { buildYearMonths, getTodayInTimeZone } from "../../lib/time/heatmap";

interface ActivityHeatmapProps {
  title: string;
  timeZone: string;
  year: number;
  today: string;
  dailyCounts: Record<string, number>;
  dailyQuantities: Record<string, number>;
  unit: string | null;
  onYearChange: (nextYear: number) => void;
  onSelectDate: (dateStr: string) => void;
}

const WEEKDAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"] as const;

export function ActivityHeatmap({
  title,
  timeZone,
  year,
  today,
  dailyCounts,
  dailyQuantities,
  unit,
  onYearChange,
  onSelectDate,
}: ActivityHeatmapProps) {
  const defaultToday = useMemo(() => getTodayInTimeZone(timeZone), [timeZone]);
  const currentYear = Number(defaultToday.slice(0, 4));
  const currentMonth = Number(defaultToday.slice(5, 7));

  const [activeDate, setActiveDate] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const currentMonthRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const months = useMemo(() => buildYearMonths(year), [year]);

  useEffect(() => {
    if (year !== currentYear) return;
    const container = scrollContainerRef.current;
    const target = currentMonthRef.current;
    if (!container || !target) return;
    if (container.scrollWidth > container.clientWidth) {
      container.scrollLeft = Math.max(0, target.offsetLeft - 16);
    }
  }, [year, currentYear]);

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
    if (!nextDate.startsWith(`${String(year).padStart(4, "0")}-`)) return;
    const target = cellRefs.current.get(nextDate);
    if (target && !target.disabled) {
      target.focus();
      setActiveDate(nextDate);
    }
  }

  const totalSessionsInYear = useMemo(
    () => Object.values(dailyCounts).reduce((sum, n) => sum + n, 0),
    [dailyCounts],
  );

  const activeDescription = useMemo(() => {
    if (!activeDate) return null;
    const formatted = formatDisplayDate(activeDate);
    if (activeDate > today) return `${formatted} · Future`;
    const count = dailyCounts[activeDate] ?? 0;
    if (count === 0) return `${formatted} · No sessions`;
    const qty = dailyQuantities[activeDate];
    const qtyText =
      qty != null && unit ? ` · ${qty} ${unit}` : qty != null ? ` · ${qty}` : "";
    return `${formatted} · ${count} ${count === 1 ? "session" : "sessions"}${qtyText}`;
  }, [activeDate, today, dailyCounts, dailyQuantities, unit]);

  return (
    <section aria-label="Activity heatmap" className="border-t border-border pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[11px] font-medium tracking-[0.2em] text-muted uppercase">
          Full year
        </h2>

        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => onYearChange(year - 1)}
            aria-label="Previous year"
            className="rounded px-2 py-1 text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Prev
          </button>
          <span className="font-serif text-xl text-text tabular-nums">
            {year}
          </span>
          <button
            type="button"
            onClick={() => onYearChange(year + 1)}
            disabled={year >= currentYear}
            aria-label="Next year"
            className="rounded px-2 py-1 text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-35"
          >
            Next
          </button>
        </div>
      </div>

      <p className="sr-only">
        {title} heatmap for {year}: {totalSessionsInYear} sessions logged.
      </p>

      <div ref={scrollContainerRef} className="mt-5 overflow-x-auto pb-2">
        <div className="inline-flex items-start gap-3">
          <div
            className="flex flex-col gap-[4px] pr-1 text-[10px] leading-[12px] text-subtle select-none"
            aria-hidden="true"
          >
            {WEEKDAY_LABELS.map((label, i) => (
              <span key={i} className="h-[12px] w-3 text-center">
                {label}
              </span>
            ))}
          </div>

          {months.map((month) => (
            <div
              key={month.month}
              ref={
                year === currentYear && month.month === currentMonth
                  ? currentMonthRef
                  : undefined
              }
              className="flex flex-col items-center gap-2"
            >
              <div className="flex gap-[4px]">
                {month.weeks.map((week, wIdx) => (
                  <div key={wIdx} className="flex flex-col gap-[4px]">
                    {week.map((dateStr, rIdx) => {
                      if (!dateStr) {
                        return (
                          <span
                            key={rIdx}
                            className="h-[12px] w-[12px]"
                            aria-hidden="true"
                          />
                        );
                      }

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
                              : `${count} ${count === 1 ? "session" : "sessions"}`
                          }`}
                          onMouseEnter={() => setActiveDate(dateStr)}
                          onMouseLeave={() => setActiveDate(null)}
                          onFocus={() => setActiveDate(dateStr)}
                          onClick={() => onSelectDate(dateStr)}
                          onKeyDown={(e) => handleCellKeyDown(e, dateStr)}
                          className={`h-[12px] w-[12px] rounded-[3px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${colorClass} ${outlineClass}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              <span className="text-[11px] text-muted">{month.label}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-3 min-h-[18px] text-xs text-muted" aria-live="polite">
        {activeDescription ?? "Select any day up to today to log a session."}
      </p>
    </section>
  );
}
