import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { getTodayInTimeZone } from "../../lib/time/heatmap";
import type { Activity, ActivityLog, ActivityLogInput } from "./types";

interface LogDrawerProps {
  open: boolean;
  activity: Activity;
  editingLog: ActivityLog | null;
  initialDate?: string | null;
  onClose: () => void;
  onSave: (input: ActivityLogInput, logId: number | null) => Promise<void>;
}

export function LogDrawer({
  open,
  activity,
  editingLog,
  initialDate,
  onClose,
  onSave,
}: LogDrawerProps) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = getTodayInTimeZone(activity.time_zone);

  useEffect(() => {
    if (!open) return;
    if (editingLog) {
      setDate(editingLog.date);
      setTime(editingLog.time ?? "");
      setQuantity(
        editingLog.quantity != null ? String(editingLog.quantity) : "",
      );
      setNote(editingLog.note ?? "");
    } else {
      setDate(initialDate ?? today);
      setTime("");
      setQuantity("");
      setNote("");
    }
    setError(null);
  }, [open, editingLog, initialDate, today]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await onSave(
        {
          date,
          time: time.trim() || null,
          quantity: quantity.trim() ? Number(quantity.trim()) : null,
          note: note.trim() || null,
        },
        editingLog ? editingLog.id : null,
      );
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to save session.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-bg/80 sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-drawer-panel max-h-[90vh] w-full overflow-y-auto border-t border-border bg-surface p-6 sm:h-full sm:max-h-none sm:max-w-md sm:border-t-0 sm:border-l sm:p-8">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <p className="text-[11px] font-medium tracking-wide text-muted uppercase">
              {activity.title}
            </p>
            <h2
              id="log-drawer-title"
              className="mt-1 font-serif text-3xl font-normal text-text"
            >
              {editingLog ? "Edit session" : "Log session"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded px-2 py-1 text-sm text-muted transition-colors hover:text-text"
          >
            Close
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="log-date"
                className="block text-[11px] font-medium tracking-wide text-muted uppercase"
              >
                Date
              </label>
              <input
                id="log-date"
                type="date"
                required
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-sm text-text focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="log-time"
                className="block text-[11px] font-medium tracking-wide text-muted uppercase"
              >
                Time <span className="text-subtle lowercase">(optional)</span>
              </label>
              <input
                id="log-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-sm text-text focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="log-qty"
              className="block text-[11px] font-medium tracking-wide text-muted uppercase"
            >
              {activity.unit ? `Amount (${activity.unit})` : "Duration / quantity"}{" "}
              <span className="text-subtle lowercase">(optional)</span>
            </label>
            <input
              id="log-qty"
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="e.g. 30"
              className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="log-note"
              className="block text-[11px] font-medium tracking-wide text-muted uppercase"
            >
              Note <span className="text-subtle lowercase">(optional)</span>
            </label>
            <textarea
              id="log-note"
              rows={3}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="How did this session go?"
              className="mt-1.5 w-full resize-none border-b border-border-strong bg-transparent py-2 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>

          {error && (
            <p className="text-xs text-accent" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
            >
              {submitting
                ? "Saving…"
                : editingLog
                  ? "Save changes"
                  : "Save session"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2.5 text-sm text-muted transition-colors hover:text-text"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
