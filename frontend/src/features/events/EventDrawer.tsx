import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { EventInput, TrackedEvent } from "./types";

interface EventDrawerProps {
  open: boolean;
  editingEvent: TrackedEvent | null;
  onClose: () => void;
  onSave: (input: EventInput, editingId: number | null) => Promise<void>;
}

function getDefaultTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function EventDrawer({
  open,
  editingEvent,
  onClose,
  onSave,
}: EventDrawerProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [timeZone, setTimeZone] = useState(getDefaultTimeZone);
  const [remindAfterDays, setRemindAfterDays] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingEvent) {
      setTitle(editingEvent.title);
      setDate(editingEvent.date);
      setTime(editingEvent.time ?? "");
      setTimeZone(editingEvent.time_zone);
      setRemindAfterDays(
        editingEvent.remind_after_days != null
          ? String(editingEvent.remind_after_days)
          : "",
      );
    } else {
      setTitle("");
      setDate("");
      setTime("");
      setTimeZone(getDefaultTimeZone());
      setRemindAfterDays("");
    }
    setError(null);
  }, [open, editingEvent]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const parsedRemind = remindAfterDays.trim()
        ? Number(remindAfterDays.trim())
        : null;

      await onSave(
        {
          title: title.trim(),
          date,
          time: time.trim() ? time.trim() : undefined,
          time_zone: timeZone.trim(),
          remind_after_days: parsedRemind,
        },
        editingEvent ? editingEvent.id : null,
      );
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to save event.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-black/65 sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-drawer-panel w-full max-h-[90vh] overflow-y-auto border-t border-border bg-surface p-6 sm:h-full sm:max-h-none sm:max-w-md sm:border-t-0 sm:border-l sm:p-8">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2
            id="event-drawer-title"
            className="font-serif text-3xl font-normal text-text"
          >
            {editingEvent ? "Edit event" : "New event"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-md px-2 py-1 text-sm text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Close
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="drawer-title"
              className="block text-xs font-medium tracking-wide text-muted uppercase"
            >
              Title
            </label>
            <input
              id="drawer-title"
              type="text"
              required
              autoFocus
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Started university"
              className="mt-2 w-full border-b border-border-strong bg-transparent py-2.5 text-base text-text placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="drawer-date"
                className="block text-xs font-medium tracking-wide text-muted uppercase"
              >
                Date
              </label>
              <input
                id="drawer-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-2 w-full border-b border-border-strong bg-transparent py-2.5 text-sm text-text focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="drawer-time"
                className="block text-xs font-medium tracking-wide text-muted uppercase"
              >
                Time <span className="text-subtle lowercase">(optional)</span>
              </label>
              <input
                id="drawer-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-2 w-full border-b border-border-strong bg-transparent py-2.5 text-sm text-text focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="drawer-tz"
              className="block text-xs font-medium tracking-wide text-muted uppercase"
            >
              Time zone
            </label>
            <input
              id="drawer-tz"
              type="text"
              required
              value={timeZone}
              onChange={(e) => setTimeZone(e.target.value)}
              placeholder="Asia/Kolkata"
              className="mt-2 w-full border-b border-border-strong bg-transparent py-2.5 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="drawer-remind"
              className="block text-xs font-medium tracking-wide text-muted uppercase"
            >
              Remind after <span className="text-subtle lowercase">(days, optional)</span>
            </label>
            <input
              id="drawer-remind"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={remindAfterDays}
              onChange={(e) => setRemindAfterDays(e.target.value)}
              placeholder="e.g. 14"
              className="mt-2 w-full border-b border-border-strong bg-transparent py-2.5 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-error" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
            >
              {submitting
                ? "Saving…"
                : editingEvent
                  ? "Save changes"
                  : "Save event"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2.5 text-sm text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
