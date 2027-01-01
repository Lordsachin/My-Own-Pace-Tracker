import { useEffect, useState } from "react";
import {
  calculateElapsedTime,
  formatDisplayDate,
  getYearRingProgress,
} from "../../lib/time/elapsed";
import { getTodayInTimeZone } from "../../lib/time/heatmap";
import { TimeRings } from "../events/TimeRings";
import { ActivityHeatmap } from "./ActivityHeatmap";
import { LogDrawer } from "./LogDrawer";
import {
  createActivityLog,
  deleteActivityLog,
  fetchActivityAnalytics,
  fetchActivityLogs,
  updateActivityLog,
} from "./api";
import type {
  Activity,
  ActivityAnalytics,
  ActivityLog,
  ActivityLogInput,
  AnalyticsRange,
} from "./types";

interface ActivityDetailViewProps {
  activity: Activity;
  onBack: () => void;
  onEditActivity: (activity: Activity) => void;
  onDeleteActivity: (activityId: number) => void;
  onActivityUpdated: (updated: Activity) => void;
}

const WEEKDAY_SHORT = ["", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function formatScheduleLabel(activity: Activity): string {
  switch (activity.schedule_type) {
    case "daily":
      return "Daily";
    case "weekly":
      return activity.weekly_target
        ? `${activity.weekly_target} days / week`
        : "Weekly";
    case "weekdays":
      return activity.schedule_days
        .map((d) => WEEKDAY_SHORT[d] ?? "")
        .filter(Boolean)
        .join(", ");
    case "flexible":
      return "Flexible";
  }
}

export function ActivityDetailView({
  activity,
  onBack,
  onEditActivity,
  onDeleteActivity,
  onActivityUpdated,
}: ActivityDetailViewProps) {
  const defaultToday = getTodayInTimeZone(activity.time_zone);
  const [year, setYear] = useState(Number(defaultToday.slice(0, 4)));
  const [today, setToday] = useState(defaultToday);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [dailyCounts, setDailyCounts] = useState<Record<string, number>>({});
  const [dailyQuantities, setDailyQuantities] = useState<Record<string, number>>({});
  const [range, setRange] = useState<AnalyticsRange>("month");
  const [analytics, setAnalytics] = useState<ActivityAnalytics | null>(null);

  const [logDrawerOpen, setLogDrawerOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<ActivityLog | null>(null);
  const [initialLogDate, setInitialLogDate] = useState<string | null>(null);
  const [confirmDeleteLogId, setConfirmDeleteLogId] = useState<number | null>(null);
  const [confirmDeleteActivity, setConfirmDeleteActivity] = useState(false);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetchActivityLogs(activity.id, year)
      .then((res) => {
        if (!active) return;
        setLogs(res.logs);
        setDailyCounts(res.daily_counts);
        setDailyQuantities(res.daily_quantities);
        setToday(res.today);
      })
      .catch(() => {
        if (!active) return;
      });
    return () => {
      active = false;
    };
  }, [activity.id, year, reloadKey]);

  useEffect(() => {
    let active = true;
    fetchActivityAnalytics(activity.id, range)
      .then((res) => {
        if (active) setAnalytics(res);
      })
      .catch(() => {
        if (active) setAnalytics(null);
      });
    return () => {
      active = false;
    };
  }, [activity.id, range, reloadKey]);

  const rings = getYearRingProgress({
    date: activity.start_date,
    timeZone: activity.time_zone,
  });

  const daysSinceLatest = activity.latest_log_date
    ? calculateElapsedTime({
        date: activity.latest_log_date,
        timeZone: activity.time_zone,
      }).totalDays
    : null;

  const gentleReminderNote =
    activity.remind_after_days != null &&
    daysSinceLatest != null &&
    daysSinceLatest >= activity.remind_after_days
      ? `Last logged ${daysSinceLatest} ${daysSinceLatest === 1 ? "day" : "days"} ago`
      : null;

  async function handleSaveLog(input: ActivityLogInput, logId: number | null) {
    if (logId !== null) {
      const res = await updateActivityLog(activity.id, logId, input);
      onActivityUpdated(res.activity);
    } else {
      const res = await createActivityLog(activity.id, input);
      onActivityUpdated(res.activity);
    }
    setEditingLog(null);
    setInitialLogDate(null);
    setReloadKey((k) => k + 1);
  }

  async function handleDeleteLog(logId: number) {
    const res = await deleteActivityLog(activity.id, logId);
    onActivityUpdated(res.activity);
    setConfirmDeleteLogId(null);
    setReloadKey((k) => k + 1);
  }

  function openNewLog(dateStr?: string) {
    setEditingLog(null);
    setInitialLogDate(dateStr ?? today);
    setLogDrawerOpen(true);
  }

  function openEditLog(log: ActivityLog) {
    setEditingLog(log);
    setInitialLogDate(null);
    setLogDrawerOpen(true);
  }

  return (
    <main className="flex flex-col gap-12 pt-8 sm:pt-12">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="text-xs text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Back to journal
        </button>
      </div>

      <section className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium tracking-[0.2em] text-muted uppercase">
            <span>{activity.category ?? "Activity"}</span>
            <span>·</span>
            <span>{formatScheduleLabel(activity)}</span>
          </div>

          <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight text-text sm:text-5xl">
            {activity.title}
          </h1>

          {activity.description && (
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              {activity.description}
            </p>
          )}

          <p className="mt-2 text-xs text-subtle">
            Started {formatDisplayDate(activity.start_date)} · {activity.time_zone}
          </p>

          {gentleReminderNote && (
            <p className="mt-3 text-xs text-accent">{gentleReminderNote}</p>
          )}

          <div className="mt-7 flex items-baseline gap-3">
            <span className="font-serif text-7xl leading-none font-normal tracking-tight text-accent tabular-nums">
              {activity.total_logs}
            </span>
            <span className="text-sm text-muted">
              {activity.total_logs === 1 ? "session logged" : "sessions logged"}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => openNewLog()}
              className="rounded-md bg-accent px-4 py-2 font-medium text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Log session
            </button>

            <button
              type="button"
              onClick={() => onEditActivity(activity)}
              className="text-muted transition-colors hover:text-accent"
            >
              Edit activity
            </button>

            {confirmDeleteActivity ? (
              <span className="flex items-center gap-2">
                <span className="text-muted">Delete activity?</span>
                <button
                  type="button"
                  onClick={() => onDeleteActivity(activity.id)}
                  className="font-medium text-accent hover:underline"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteActivity(false)}
                  className="text-muted hover:text-text"
                >
                  Cancel
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDeleteActivity(true)}
                className="text-muted transition-colors hover:text-accent"
              >
                Delete
              </button>
            )}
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

      <section aria-label="Consistency patterns" className="border-t border-border pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[11px] font-medium tracking-[0.22em] text-muted uppercase">
            Patterns
          </h2>

          <div className="flex border border-border p-1 text-xs">
            {(["week", "month", "year"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setRange(opt)}
                className={`px-3 py-1 capitalize transition-colors ${
                  range === opt
                    ? "bg-accent text-bg"
                    : "text-muted hover:text-text"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {analytics && (
          <dl className="mt-6 flex flex-wrap gap-10">
            <div>
              <dt className="text-[11px] tracking-wide text-muted uppercase">
                Sessions
              </dt>
              <dd className="mt-1 font-serif text-4xl text-text tabular-nums">
                {analytics.total_sessions}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] tracking-wide text-muted uppercase">
                Active days
              </dt>
              <dd className="mt-1 font-serif text-4xl text-text tabular-nums">
                {analytics.active_days}
              </dd>
            </div>

            {analytics.consistency_ratio != null && (
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">
                  Schedule consistency
                </dt>
                <dd className="mt-1 font-serif text-4xl text-accent tabular-nums">
                  {Math.round(analytics.consistency_ratio * 100)}%
                </dd>
              </div>
            )}

            {analytics.total_quantity > 0 && (
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">
                  Total {activity.unit ?? "amount"}
                </dt>
                <dd className="mt-1 font-serif text-4xl text-text tabular-nums">
                  {analytics.total_quantity}
                </dd>
              </div>
            )}

            {analytics.average_gap_days != null && (
              <div>
                <dt className="text-[11px] tracking-wide text-muted uppercase">
                  Typical gap
                </dt>
                <dd className="mt-1 font-serif text-4xl text-text tabular-nums">
                  {analytics.average_gap_days}{" "}
                  <span className="font-sans text-xs text-muted">days</span>
                </dd>
              </div>
            )}
          </dl>
        )}
      </section>

      <ActivityHeatmap
        title={activity.title}
        timeZone={activity.time_zone}
        year={year}
        today={today}
        dailyCounts={dailyCounts}
        dailyQuantities={dailyQuantities}
        unit={activity.unit}
        onYearChange={setYear}
        onSelectDate={(dateStr) => openNewLog(dateStr)}
      />

      <section aria-label="Journal timeline" className="border-t border-border pt-8">
        <h2 className="text-[11px] font-medium tracking-[0.22em] text-muted uppercase">
          Journal timeline ({year})
        </h2>

        {logs.length === 0 ? (
          <p className="mt-6 text-sm text-muted">
            No sessions recorded in {year} yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {logs.map((log) => (
              <li
                key={log.id}
                className="flex flex-col gap-2 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2.5 text-sm">
                    <span className="font-medium text-text">
                      {formatDisplayDate(log.date)}
                    </span>
                    {log.time && (
                      <span className="text-xs text-muted tabular-nums">
                        {log.time}
                      </span>
                    )}
                    {log.quantity != null && (
                      <span className="text-xs text-accent tabular-nums">
                        {log.quantity}
                        {activity.unit ? ` ${activity.unit}` : ""}
                      </span>
                    )}
                  </div>
                  {log.note && (
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {log.note}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => openEditLog(log)}
                    className="text-muted transition-colors hover:text-accent"
                  >
                    Edit
                  </button>
                  {confirmDeleteLogId === log.id ? (
                    <span className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleDeleteLog(log.id)}
                        className="font-medium text-accent hover:underline"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteLogId(null)}
                        className="text-muted hover:text-text"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteLogId(log.id)}
                      className="text-muted transition-colors hover:text-accent"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <LogDrawer
        open={logDrawerOpen}
        activity={activity}
        editingLog={editingLog}
        initialDate={initialLogDate}
        onClose={() => setLogDrawerOpen(false)}
        onSave={handleSaveLog}
      />
    </main>
  );
}
