import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { getTodayInTimeZone } from "../../lib/time/heatmap";
import type { Activity, ActivityInput, ScheduleType } from "./types";

interface ActivityDrawerProps {
  open: boolean;
  editingActivity: Activity | null;
  onClose: () => void;
  onSave: (input: ActivityInput, editingId: number | null) => Promise<void>;
}

const WEEKDAYS = [
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" },
  { id: 7, label: "Sun" },
] as const;

function getDefaultTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function ActivityDrawer({
  open,
  editingActivity,
  onClose,
  onSave,
}: ActivityDrawerProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [unit, setUnit] = useState("");
  const [startDate, setStartDate] = useState("");
  const [timeZone, setTimeZone] = useState(getDefaultTimeZone);
  const [scheduleType, setScheduleType] = useState<ScheduleType>("flexible");
  const [scheduleDays, setScheduleDays] = useState<number[]>([1, 3, 5]);
  const [weeklyTarget, setWeeklyTarget] = useState("3");
  const [remindAfterDays, setRemindAfterDays] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingActivity) {
      setTitle(editingActivity.title);
      setCategory(editingActivity.category ?? "");
      setDescription(editingActivity.description ?? "");
      setUnit(editingActivity.unit ?? "");
      setStartDate(editingActivity.start_date);
      setTimeZone(editingActivity.time_zone);
      setScheduleType(editingActivity.schedule_type);
      setScheduleDays(
        editingActivity.schedule_days.length > 0
          ? editingActivity.schedule_days
          : [1, 3, 5],
      );
      setWeeklyTarget(
        editingActivity.weekly_target != null
          ? String(editingActivity.weekly_target)
          : "3",
      );
      setRemindAfterDays(
        editingActivity.remind_after_days != null
          ? String(editingActivity.remind_after_days)
          : "",
      );
    } else {
      const tz = getDefaultTimeZone();
      setTitle("");
      setCategory("");
      setDescription("");
      setUnit("");
      setStartDate(getTodayInTimeZone(tz));
      setTimeZone(tz);
      setScheduleType("flexible");
      setScheduleDays([1, 3, 5]);
      setWeeklyTarget("3");
      setRemindAfterDays("");
    }
    setError(null);
  }, [open, editingActivity]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function toggleWeekday(dayId: number) {
    setScheduleDays((prev) =>
      prev.includes(dayId)
        ? prev.filter((d) => d !== dayId)
        : [...prev, dayId].sort((a, b) => a - b),
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await onSave(
        {
          title: title.trim(),
          category: category.trim() || null,
          description: description.trim() || null,
          unit: unit.trim() || null,
          start_date: startDate,
          time_zone: timeZone.trim(),
          schedule_type: scheduleType,
          schedule_days: scheduleType === "weekdays" ? scheduleDays : [],
          weekly_target:
            scheduleType === "weekly" && weeklyTarget.trim()
              ? Number(weeklyTarget.trim())
              : null,
          remind_after_days: remindAfterDays.trim()
            ? Number(remindAfterDays.trim())
            : null,
        },
        editingActivity ? editingActivity.id : null,
      );
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to save activity.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-bg/80 sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-drawer-panel max-h-[92vh] w-full overflow-y-auto border-t border-border bg-surface p-6 sm:h-full sm:max-h-none sm:max-w-md sm:border-t-0 sm:border-l sm:p-8">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2
            id="activity-drawer-title"
            className="font-serif text-3xl font-normal text-text"
          >
            {editingActivity ? "Edit activity" : "New activity"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded px-2 py-1 text-sm text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          >
            Close
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="act-title"
              className="block text-[11px] font-medium tracking-wide text-muted uppercase"
            >
              Title
            </label>
            <input
              id="act-title"
              type="text"
              required
              autoFocus
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Reading, Gym, DSA Practice"
              className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-base text-text placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="act-category"
                className="block text-[11px] font-medium tracking-wide text-muted uppercase"
              >
                Category <span className="text-subtle lowercase">(optional)</span>
              </label>
              <input
                id="act-category"
                type="text"
                maxLength={60}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Study, Health"
                className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="act-unit"
                className="block text-[11px] font-medium tracking-wide text-muted uppercase"
              >
                Unit <span className="text-subtle lowercase">(optional)</span>
              </label>
              <input
                id="act-unit"
                type="text"
                maxLength={40}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="minutes, pages"
                className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="act-desc"
              className="block text-[11px] font-medium tracking-wide text-muted uppercase"
            >
              Description <span className="text-subtle lowercase">(optional)</span>
            </label>
            <textarea
              id="act-desc"
              rows={2}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief note on what this practice means to you"
              className="mt-1.5 w-full resize-none border-b border-border-strong bg-transparent py-2 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="act-start"
                className="block text-[11px] font-medium tracking-wide text-muted uppercase"
              >
                Start date
              </label>
              <input
                id="act-start"
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-sm text-text focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="act-tz"
                className="block text-[11px] font-medium tracking-wide text-muted uppercase"
              >
                Time zone
              </label>
              <input
                id="act-tz"
                type="text"
                required
                value={timeZone}
                onChange={(e) => setTimeZone(e.target.value)}
                className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-sm text-text focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="act-schedule"
              className="block text-[11px] font-medium tracking-wide text-muted uppercase"
            >
              Schedule
            </label>
            <select
              id="act-schedule"
              value={scheduleType}
              onChange={(e) => setScheduleType(e.target.value as ScheduleType)}
              className="mt-1.5 w-full border-b border-border bg-surface py-2 text-sm text-text focus:border-accent focus:outline-none"
            >
              <option value="flexible">Flexible (no fixed schedule)</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly (times per week)</option>
              <option value="weekdays">Chosen weekdays</option>
            </select>
          </div>

          {scheduleType === "weekdays" && (
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => {
                const active = scheduleDays.includes(day.id);
                return (
                  <button
                    key={day.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleWeekday(day.id)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                      active
                        ? "border-accent bg-accent text-bg"
                        : "border-border text-muted hover:text-text"
                    }`}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          )}

          {scheduleType === "weekly" && (
            <div>
              <label
                htmlFor="act-weekly"
                className="block text-[11px] font-medium tracking-wide text-muted uppercase"
              >
                Preferred days per week
              </label>
              <input
                id="act-weekly"
                type="number"
                min={1}
                max={7}
                step={1}
                value={weeklyTarget}
                onChange={(e) => setWeeklyTarget(e.target.value)}
                className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-sm text-text focus:border-accent focus:outline-none"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="act-remind"
              className="block text-[11px] font-medium tracking-wide text-muted uppercase"
            >
              Gentle reminder{" "}
              <span className="text-subtle lowercase">
                (days, optional, off by default)
              </span>
            </label>
            <input
              id="act-remind"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={remindAfterDays}
              onChange={(e) => setRemindAfterDays(e.target.value)}
              placeholder="Leave blank to keep reminders off"
              className="mt-1.5 w-full border-b border-border-strong bg-transparent py-2 text-sm text-text placeholder:text-subtle focus:border-accent focus:outline-none"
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
                : editingActivity
                  ? "Save changes"
                  : "Create activity"}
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
