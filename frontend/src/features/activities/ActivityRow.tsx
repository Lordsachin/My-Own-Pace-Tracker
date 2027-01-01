import { useEffect, useMemo, useRef, useState } from "react";
import { formatDisplayDate } from "../../lib/time/elapsed";
import { buildRollingWeeks, getTodayInTimeZone } from "../../lib/time/heatmap";
import { getActiveWeekKeys } from "../../lib/time/growthRings";
import { formatScheduleLabel } from "./ActivityDetailView";
import { RollingActivityHeatmap } from "./RollingActivityHeatmap";
import {
  createActivityLog,
  deleteActivityLog,
  fetchActivityLogs,
} from "./api";
import type { Activity } from "./types";

interface ActivityRowProps {
  activity: Activity;
  onOpenDetail: (activityId: number) => void;
  onEdit: (activity: Activity) => void;
  onDelete: (activityId: number) => void;
  onActivityUpdated: (updated: Activity) => void;
  onSelectDate: (activity: Activity, dateStr: string) => void;
  onWeekCountReport: (activityId: number, count: number) => void;
  onActiveWeeksReport: (activityId: number, weekKeys: string[]) => void;
  reloadSignal: number;
  /** Non-null only on the one-time initial dashboard opening stagger. */
  enterDelayMs?: number | null;
}

export function ActivityRow({
  activity,
  onOpenDetail,
  onEdit,
  onDelete,
  onActivityUpdated,
  onSelectDate,
  onWeekCountReport,
  onActiveWeeksReport,
  reloadSignal,
  enterDelayMs = null,
}: ActivityRowProps) {
  const today = useMemo(
    () => getTodayInTimeZone(activity.time_zone),
    [activity.time_zone],
  );
  const rollingYears = useMemo(
    () => buildRollingWeeks(today, 26).years,
    [today],
  );
  const currentMonthPrefix = today.slice(0, 7);

  const [dailyCounts, setDailyCounts] = useState<Record<string, number>>({});
  const [lastLoggedId, setLastLoggedId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [localReload, setLocalReload] = useState(0);
  const [monthBumpKey, setMonthBumpKey] = useState(0);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all(
      rollingYears.map((yr) => fetchActivityLogs(activity.id, yr).catch(() => null)),
    ).then((results) => {
      if (!active) return;
      const merged: Record<string, number> = {};
      for (const res of results) {
        if (!res) continue;
        for (const [dateStr, count] of Object.entries(res.daily_counts)) {
          merged[dateStr] = (merged[dateStr] ?? 0) + count;
        }
      }
      setDailyCounts(merged);

      // Compute sessions logged in the last 7 days (rolling week ending today).
      const weekDates = buildRollingWeeks(today, 1).weeks[0]?.days ?? [];
      let weekSum = 0;
      for (const d of weekDates) {
        weekSum += merged[d] ?? 0;
      }
      onWeekCountReport(activity.id, weekSum);
      onActiveWeeksReport(activity.id, getActiveWeekKeys(merged));
    });

    return () => {
      active = false;
    };
  }, [
    activity.id,
    rollingYears,
    today,
    reloadSignal,
    localReload,
    onWeekCountReport,
    onActiveWeeksReport,
  ]);

  useEffect(() => {
    if (!menuOpen) return;
    function onDocClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setConfirmDelete(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setConfirmDelete(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const monthSessions = useMemo(() => {
    let sum = 0;
    for (const [dateStr, count] of Object.entries(dailyCounts)) {
      if (dateStr.startsWith(currentMonthPrefix)) {
        sum += count;
      }
    }
    return sum;
  }, [dailyCounts, currentMonthPrefix]);

  async function handleLogToday() {
    setBusy(true);
    try {
      const res = await createActivityLog(activity.id, { date: today });
      setLastLoggedId(res.log.id);
      setMonthBumpKey((k) => k + 1);
      onActivityUpdated(res.activity);
      setLocalReload((k) => k + 1);
    } finally {
      setBusy(false);
    }
  }

  async function handleUndo() {
    if (lastLoggedId === null) return;
    setBusy(true);
    try {
      const res = await deleteActivityLog(activity.id, lastLoggedId);
      setLastLoggedId(null);
      setMonthBumpKey((k) => k + 1);
      onActivityUpdated(res.activity);
      setLocalReload((k) => k + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article
      className={`py-8 ${enterDelayMs !== null ? "animate-dash-enter" : ""}`}
      style={
        enterDelayMs !== null
          ? { animationDelay: `${enterDelayMs}ms` }
          : undefined
      }
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-3xl font-normal tracking-tight text-text sm:text-4xl">
            <button
              type="button"
              onClick={() => onOpenDetail(activity.id)}
              className="text-left transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              {activity.title}
            </button>
          </h2>

          <p className="mt-1 text-xs text-muted">
            {formatScheduleLabel(activity)}
            {activity.latest_log_date
              ? ` · Last logged ${formatDisplayDate(activity.latest_log_date)}`
              : " · No sessions yet"}
          </p>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-6 sm:justify-end">
          <div className="flex items-baseline gap-2">
            <span
              key={monthBumpKey > 0 ? `bump-${monthBumpKey}` : "initial"}
              className={`font-serif text-5xl leading-none font-normal text-accent tabular-nums sm:text-6xl ${
                monthBumpKey > 0 ? "animate-number-blur-in" : ""
              }`}
            >
              {monthSessions}
            </span>
            <span className="text-xs text-muted">this month</span>
          </div>

          <div className="flex items-center gap-3 pb-1 text-xs">
            <button
              type="button"
              aria-expanded={showHeatmap}
              onClick={() => setShowHeatmap((prev) => !prev)}
              className="rounded-md border border-border px-3 py-1.5 text-muted transition-colors hover:border-accent hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {showHeatmap ? "Hide heatmap" : "Show heatmap"}
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleLogToday()}
              className="rounded-md bg-accent px-3 py-1.5 font-medium text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
            >
              Log today
            </button>

            {lastLoggedId !== null && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleUndo()}
                className="text-muted transition-colors hover:text-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50"
              >
                Undo
              </button>
            )}

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label={`More actions for ${activity.title}`}
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setConfirmDelete(false);
                }}
                className="rounded px-2 py-1 text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              >
                More
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-20 mt-2 w-40 border border-border bg-surface p-1.5"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(activity);
                    }}
                    className="block w-full px-3 py-2 text-left text-xs text-text transition-colors hover:text-accent"
                  >
                    Edit
                  </button>

                  {confirmDelete ? (
                    <div className="border-t border-border px-3 py-2">
                      <p className="text-[11px] text-muted">Delete activity?</p>
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            setConfirmDelete(false);
                            onDelete(activity.id);
                          }}
                          className="text-xs font-medium text-accent hover:text-accent-hover"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="text-xs text-muted hover:text-text"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => setConfirmDelete(true)}
                      className="block w-full px-3 py-2 text-left text-xs text-muted transition-colors hover:text-accent"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showHeatmap && (
        <div className="animate-heatmap-unfold">
          <RollingActivityHeatmap
            activityTitle={activity.title}
            today={today}
            dailyCounts={dailyCounts}
            onSelectDate={(dateStr) => onSelectDate(activity, dateStr)}
          />
        </div>
      )}
    </article>
  );
}
