import { Temporal } from "@js-temporal/polyfill";
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { formatDisplayDate } from "../../lib/time/elapsed";
import {
  buildYearMonths,
  computeHistoryStats,
  getTodayInTimeZone,
} from "../../lib/time/heatmap";
import {
  addEventResetOnDate,
  fetchEventHistory,
  removeEventResetOnDate,
} from "./api";
import type { TrackedEvent } from "./types";

interface HistoryHeatmapProps {
  event: TrackedEvent;
  onEventUpdated: (updated: TrackedEvent) => void;
}

const WEEKDAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"] as const;

interface LastAction {
  date: string;
  action: "added" | "removed";
}

export function HistoryHeatmap({ event, onEventUpdated }: HistoryHeatmapProps) {
  const defaultToday = useMemo(
    () => getTodayInTimeZone(event.time_zone),
    [event.time_zone],
  );
  const currentYear = Number(defaultToday.slice(0, 4));
  const currentMonth = Number(defaultToday.slice(5, 7));

  const [year, setYear] = useState(currentYear);
  const [today, setToday] = useState(defaultToday);
  const [resetDates, setResetDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<LastAction | null>(null);
  const [busyDate, setBusyDate] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const currentMonthRef = useRef<HTMLDivElement | null>(null);
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const months = useMemo(() => buildYearMonths(year), [year]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setMessage(null);

    fetchEventHistory(event.id, year)
      .then((data) => {
        if (!active) return;
        setResetDates(data.reset_dates);
        setToday(data.today);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setMessage(
          err instanceof Error ? err.message : "Unable to load history.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [event.id, event.latest_reset_date, year]);

  // On phones / narrow viewports, scroll horizontally to the current month.
  useEffect(() => {
    if (loading || year !== currentYear) return;
    const container = scrollContainerRef.current;
    const target = currentMonthRef.current;
    if (!container || !target) return;
    if (container.scrollWidth > container.clientWidth) {
      container.scrollLeft = Math.max(0, target.offsetLeft - 16);
    }
  }, [loading, year, currentYear]);

  const loggedSet = useMemo(() => {
    const set = new Set<string>(resetDates);
    if (event.date.startsWith(`${String(year).padStart(4, "0")}-`)) {
      set.add(event.date);
    }
    return set;
  }, [resetDates, event.date, year]);

  const stats = useMemo(
    () => computeHistoryStats(loggedSet, year),
    [loggedSet, year],
  );

  async function toggleDate(dateStr: string) {
    if (dateStr > today) return;
    if (dateStr === event.date) {
      setMessage("Original event date can only be changed by editing the event.");
      setLastAction(null);
      return;
    }

    setBusyDate(dateStr);
    setMessage(null);
    const isResetLogged = resetDates.includes(dateStr);

    try {
      if (isResetLogged) {
        const updated = await removeEventResetOnDate(event.id, dateStr);
        setResetDates((prev) => prev.filter((d) => d !== dateStr));
        setLastAction({ date: dateStr, action: "removed" });
        setMessage(`Removed log for ${formatDisplayDate(dateStr)}.`);
        onEventUpdated(updated);
      } else {
        const updated = await addEventResetOnDate(event.id, dateStr);
        setResetDates((prev) => [...prev, dateStr].sort());
        setLastAction({ date: dateStr, action: "added" });
        setMessage(`Logged ${formatDisplayDate(dateStr)}.`);
        onEventUpdated(updated);
      }
    } catch (err: unknown) {
      setMessage(
        err instanceof Error ? err.message : "Unable to update history.",
      );
      setLastAction(null);
    } finally {
      setBusyDate(null);
    }
  }

  async function handleUndo() {
    if (!lastAction) return;
    const { date, action } = lastAction;
    setBusyDate(date);
    setLastAction(null);

    try {
      if (action === "added") {
        const updated = await removeEventResetOnDate(event.id, date);
        setResetDates((prev) => prev.filter((d) => d !== date));
        setMessage(`Undid log for ${formatDisplayDate(date)}.`);
        onEventUpdated(updated);
      } else {
        const updated = await addEventResetOnDate(event.id, date);
        setResetDates((prev) => [...prev, date].sort());
        setMessage(`Restored log for ${formatDisplayDate(date)}.`);
        onEventUpdated(updated);
      }
    } catch (err: unknown) {
      setMessage(err instanceof Error ? err.message : "Unable to undo.");
    } finally {
      setBusyDate(null);
    }
  }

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

  const activeDescription = useMemo(() => {
    if (!activeDate) return null;
    const formatted = formatDisplayDate(activeDate);
    if (activeDate === event.date) return `${formatted} · Original event date`;
    if (activeDate > today) return `${formatted} · Future`;
    if (resetDates.includes(activeDate)) return `${formatted} · Logged`;
    return `${formatted} · Not logged`;
  }, [activeDate, event.date, today, resetDates]);

  const srSummary = `${event.title} history for ${year}: ${stats.totalLogs} ${
    stats.totalLogs === 1 ? "log" : "logs"
  }${
    stats.averageGapDays != null
      ? `, average gap ${stats.averageGapDays.toFixed(1)} days`
      : ""
  }${
    stats.longestGapDays != null
      ? `, longest gap ${stats.longestGapDays} days`
      : ""
  }.`;

  return (
    <section aria-label="History dots" className="border-t border-border pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[11px] font-medium tracking-[0.22em] text-muted uppercase">
          History dots
        </h2>

        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setYear((y) => y - 1)}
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
            onClick={() => setYear((y) => y + 1)}
            disabled={year >= currentYear}
            aria-label="Next year"
            className="rounded px-2 py-1 text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-35"
          >
            Next
          </button>
        </div>
      </div>

      <p className="sr-only">{srSummary}</p>

      <div
        ref={scrollContainerRef}
        className="mt-6 overflow-x-auto pb-2"
        tabIndex={-1}
      >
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
                      const isLogged = loggedSet.has(dateStr);
                      const isOriginal = dateStr === event.date;
                      const isBusy = busyDate === dateStr;

                      const colorClass = isFuture
                        ? "bg-surface opacity-30 cursor-not-allowed"
                        : isLogged
                          ? "bg-accent hover:opacity-85"
                          : "bg-surface-raised hover:bg-border-strong";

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
                          disabled={isFuture || isBusy}
                          aria-label={`${formatDisplayDate(dateStr)}${
                            isOriginal
                              ? ", original event date"
                              : isFuture
                                ? ", future date"
                                : isLogged
                                  ? ", logged"
                                  : ", not logged"
                          }`}
                          aria-pressed={isFuture ? undefined : isLogged}
                          onMouseEnter={() => setActiveDate(dateStr)}
                          onMouseLeave={() => setActiveDate(null)}
                          onFocus={() => setActiveDate(dateStr)}
                          onClick={() => {
                            setActiveDate(dateStr);
                            void toggleDate(dateStr);
                          }}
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

      <div className="mt-3 flex min-h-[20px] flex-wrap items-center justify-between gap-3 text-xs">
        <p className="text-muted" aria-live="polite">
          {loading
            ? "Loading history…"
            : activeDescription ?? message ?? "Select any past day or today to log."}
        </p>

        {lastAction && (
          <button
            type="button"
            onClick={() => void handleUndo()}
            className="text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Undo
          </button>
        )}
      </div>

      <dl className="mt-6 flex flex-wrap gap-8 border-t border-border pt-5 text-sm">
        <div>
          <dt className="text-[11px] tracking-wide text-muted uppercase">
            Logs in {year}
          </dt>
          <dd className="mt-1 font-serif text-3xl text-text tabular-nums">
            {stats.totalLogs}
          </dd>
        </div>

        {stats.averageGapDays != null && (
          <div>
            <dt className="text-[11px] tracking-wide text-muted uppercase">
              Average gap
            </dt>
            <dd className="mt-1 font-serif text-3xl text-text tabular-nums">
              {stats.averageGapDays.toFixed(1)}{" "}
              <span className="font-sans text-xs text-muted">days</span>
            </dd>
          </div>
        )}

        {stats.longestGapDays != null && (
          <div>
            <dt className="text-[11px] tracking-wide text-muted uppercase">
              Longest gap
            </dt>
            <dd className="mt-1 font-serif text-3xl text-text tabular-nums">
              {stats.longestGapDays}{" "}
              <span className="font-sans text-xs text-muted">
                {stats.longestGapDays === 1 ? "day" : "days"}
              </span>
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
