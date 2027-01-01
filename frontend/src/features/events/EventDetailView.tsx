import {
  calculateElapsedTime,
  formatDisplayDate,
  getYearRingProgress,
} from "../../lib/time/elapsed";
import { getReminderStatus } from "../../lib/time/reminder";
import type { ReminderStatus } from "../../lib/time/reminder";
import { HistoryHeatmap } from "./HistoryHeatmap";
import { TimeRings } from "./TimeRings";
import type { TrackedEvent } from "./types";

interface EventDetailViewProps {
  event: TrackedEvent;
  onBack: () => void;
  onEdit: (event: TrackedEvent) => void;
  onDelete: (eventId: number) => void;
  onResetToday: (eventId: number) => void;
  onUndoReset: (eventId: number) => void;
  onEventUpdated: (updated: TrackedEvent) => void;
}

function statusTextClass(status: ReminderStatus): string {
  switch (status) {
    case "overdue":
      return "text-error";
    case "due_soon":
      return "text-accent";
    case "on_track":
      return "text-ok";
  }
}

export function EventDetailView({
  event,
  onBack,
  onEdit,
  onDelete,
  onResetToday,
  onUndoReset,
  onEventUpdated,
}: EventDetailViewProps) {
  const effectiveDate = event.latest_reset_date ?? event.date;
  const effectiveTime = event.latest_reset_date
    ? undefined
    : (event.time ?? undefined);
  const input = {
    date: effectiveDate,
    time: effectiveTime,
    timeZone: event.time_zone,
  };
  const elapsed = calculateElapsedTime(input);
  const rings = getYearRingProgress(input);
  const reminder = elapsed.isFuture
    ? null
    : getReminderStatus(elapsed.totalDays, event.remind_after_days);

  return (
    <main className="flex flex-col gap-12 pt-8 sm:pt-12">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Back to almanac
        </button>
      </div>

      <section className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          {reminder && (
            <p
              className={`text-[11px] font-medium tracking-[0.18em] uppercase ${statusTextClass(reminder.status)}`}
            >
              {reminder.label}
            </p>
          )}

          <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight text-text sm:text-5xl">
            {event.title}
          </h1>

          <p className="mt-2 text-sm text-muted">
            {formatDisplayDate(effectiveDate)}
            {effectiveTime ? ` · ${effectiveTime}` : ""} · {event.time_zone}
            {event.latest_reset_date ? " · Reset" : ""}
          </p>

          <div className="mt-7 flex items-baseline gap-3">
            <span className="font-serif text-7xl leading-none font-normal tracking-tight text-accent tabular-nums">
              {elapsed.totalDays.toLocaleString()}
            </span>
            <span className="text-sm text-muted">
              {elapsed.totalDays === 1 ? "day" : "days"}
            </span>
          </div>

          <p className="mt-3 text-sm text-text/90">
            {elapsed.years} {elapsed.years === 1 ? "year" : "years"} ·{" "}
            {elapsed.months} {elapsed.months === 1 ? "month" : "months"} ·{" "}
            {elapsed.days} {elapsed.days === 1 ? "day" : "days"}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => onResetToday(event.id)}
              className="rounded-md border border-border-strong px-3 py-1.5 text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Did it today
            </button>

            {event.latest_reset_date && (
              <button
                type="button"
                onClick={() => onUndoReset(event.id)}
                className="text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Undo
              </button>
            )}

            <button
              type="button"
              onClick={() => onEdit(event)}
              className="text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => onDelete(event.id)}
              className="text-muted transition-colors hover:text-error focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Delete
            </button>
          </div>
        </div>

        <div className="w-full shrink-0 md:w-auto">
          <TimeRings
            completedYears={rings.completedYears}
            currentYearProgress={rings.currentYearProgress}
            isFuture={rings.isFuture}
          />
        </div>
      </section>

      <HistoryHeatmap event={event} onEventUpdated={onEventUpdated} />
    </main>
  );
}
