import {
  calculateElapsedTime,
  formatElapsedCompact,
} from "../../lib/time/elapsed";
import type { TrackedEvent } from "./types";

interface EventsListProps {
  events: TrackedEvent[];
  loading: boolean;
  onEdit: (event: TrackedEvent) => void;
  onDelete: (eventId: number) => void;
}

export function EventsList({
  events,
  loading,
  onEdit,
  onDelete,
}: EventsListProps) {
  if (loading) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-8">
        <p className="text-sm text-muted">Loading your events…</p>
      </section>
    );
  }

  if (events.length === 0) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-8 text-center">
        <p className="font-serif text-2xl text-text">No events yet</p>
        <p className="mt-1 text-sm text-muted">
          Add your first life event above to start tracking time.
        </p>
      </section>
    );
  }

  return (
    <section className="grid grid-cols-1 gap-4">
      {events.map((event) => {
        const elapsed = calculateElapsedTime({
          date: event.date,
          time: event.time ?? undefined,
          timeZone: event.time_zone,
        });

        return (
          <article
            key={event.id}
            className="rounded-2xl border border-border bg-surface p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-medium text-text">
                  {event.title}
                </h3>
                <p className="mt-1 text-xs text-muted">
                  {event.date}
                  {event.time ? ` · ${event.time}` : ""} · {event.time_zone}
                  {elapsed.isFuture ? " · Upcoming" : ""}
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => onEdit(event)}
                  className="text-muted transition-colors hover:text-accent"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(event.id)}
                  className="text-muted transition-colors hover:text-error"
                >
                  Delete
                </button>
              </div>
            </div>

            <p className="mt-4 font-serif text-5xl font-normal tracking-tight text-accent tabular-nums">
              {formatElapsedCompact(elapsed)}
            </p>
          </article>
        );
      })}
    </section>
  );
}
