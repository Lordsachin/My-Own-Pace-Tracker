import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { EventInput, TrackedEvent } from "./types";

interface EventFormProps {
  editingEvent: TrackedEvent | null;
  onSave: (input: EventInput, editingId: number | null) => Promise<void>;
  onCancelEdit: () => void;
}

function getDefaultTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function EventForm({
  editingEvent,
  onSave,
  onCancelEdit,
}: EventFormProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [timeZone, setTimeZone] = useState(getDefaultTimeZone);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingEvent) {
      setTitle(editingEvent.title);
      setDate(editingEvent.date);
      setTime(editingEvent.time ?? "");
      setTimeZone(editingEvent.time_zone);
    } else {
      setTitle("");
      setDate("");
      setTime("");
      setTimeZone(getDefaultTimeZone());
    }
    setError(null);
  }, [editingEvent]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await onSave(
        {
          title: title.trim(),
          date,
          time: time.trim() ? time.trim() : undefined,
          time_zone: timeZone.trim(),
        },
        editingEvent ? editingEvent.id : null,
      );

      if (!editingEvent) {
        setTitle("");
        setDate("");
        setTime("");
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Unable to save event.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-serif text-3xl font-normal text-text">
          {editingEvent ? "Edit event" : "Add an event"}
        </h2>
        {editingEvent && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs text-muted transition-colors hover:text-text"
          >
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="event-title"
            className="block text-xs font-medium text-muted"
          >
            Title
          </label>
          <input
            id="event-title"
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Started university, moved cities…"
            className="mt-1.5 w-full rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="event-date"
              className="block text-xs font-medium text-muted"
            >
              Date
            </label>
            <input
              id="event-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm text-text focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="event-time"
              className="block text-xs font-medium text-muted"
            >
              Time <span className="text-subtle">(optional)</span>
            </label>
            <input
              id="event-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm text-text focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="event-tz"
              className="block text-xs font-medium text-muted"
            >
              Time zone
            </label>
            <input
              id="event-tz"
              type="text"
              required
              value={timeZone}
              onChange={(e) => setTimeZone(e.target.value)}
              placeholder="Asia/Kolkata"
              className="mt-1.5 w-full rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <p className="text-xs text-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting
            ? "Saving…"
            : editingEvent
              ? "Save changes"
              : "Track event"}
        </button>
      </form>
    </section>
  );
}
