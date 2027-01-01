import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AuthPanel } from "../features/auth/AuthPanel";
import { SignInIntro } from "../features/auth/intro/SignInIntro";
import { fetchCurrentUser, logoutAccount } from "../features/auth/api";
import type { AuthUser } from "../features/auth/types";
import { ActivityDetailView } from "../features/activities/ActivityDetailView";
import { ActivityDrawer } from "../features/activities/ActivityDrawer";
import { ActivityRow } from "../features/activities/ActivityRow";
import { LogDrawer } from "../features/activities/LogDrawer";
import {
  createActivity,
  createActivityLog,
  deleteActivity,
  fetchActivities,
  updateActivity,
} from "../features/activities/api";
import type {
  Activity,
  ActivityInput,
  ActivityLogInput,
} from "../features/activities/types";
import { DashboardHeader } from "./DashboardHeader";
import { CursorAura } from "../components/ui/CursorAura";
import { GrowthRingsBackground } from "../components/ui/GrowthRingsBackground";
import { PlantDoodle } from "../components/ui/PlantDoodle";
import { PlanetDoodles } from "../components/ui/PlanetDoodles";
import { ConsistencyDoodles } from "../components/ui/ConsistencyDoodles";
import { HabitDoodles } from "../components/ui/HabitDoodles";
import { BottleWaveDoodle } from "../components/ui/BottleWaveDoodle";
import { fetchRandomQuote, type Quote } from "../lib/quotes";
import {
  BACK_EXIT_MS,
  DASHBOARD_MAX_DELAY_MS,
  DASHBOARD_STAGGER_MS,
  DETAIL_EXIT_MS,
} from "../lib/motion";
import { countDistinctActiveWeeks } from "../lib/time/plant";
import { getTodayInTimeZone } from "../lib/time/heatmap";
import { fetchActivityLogs } from "../features/activities/api";

function getDisplayName(email: string): string {
  const local = email.split("@")[0]?.trim() ?? "";
  if (!local) return "there";
  const firstWord = local.replace(/[._-]+/g, " ").trim().split(/\s+/)[0] ?? "";
  if (!firstWord) return "there";
  return firstWord.charAt(0).toUpperCase() + firstWord.slice(1);
}

export function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [introSkipped, setIntroSkipped] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);

  const [selectedActivityId, setSelectedActivityId] = useState<number | null>(
    null,
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);

  const [logTarget, setLogTarget] = useState<{
    activity: Activity;
    date: string;
  } | null>(null);
  const [reloadSignal, setReloadSignal] = useState(0);
  const [weekCountsByActivity, setWeekCountsByActivity] = useState<
    Record<number, number>
  >({});
  const [activeWeeksByActivity, setActiveWeeksByActivity] = useState<
    Record<number, string[]>
  >({});
  const [totalActiveWeeks, setTotalActiveWeeks] = useState(0);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [viewPhase, setViewPhase] = useState<
    "idle" | "exiting-to-detail" | "entering-detail" | "exiting-back" | "entering-back"
  >("idle");
  const hasPlayedDashboardIntroRef = useRef(false);
  const [playIntroOnce, setPlayIntroOnce] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setActivities([]);
      setSelectedActivityId(null);
      setDrawerOpen(false);
      setEditingActivity(null);
      setLogTarget(null);
      setWeekCountsByActivity({});
      setActiveWeeksByActivity({});
      setTotalActiveWeeks(0);
      setViewPhase("idle");
      hasPlayedDashboardIntroRef.current = false;
      setPlayIntroOnce(false);
      return;
    }

    let active = true;
    const controller = new AbortController();
    fetchRandomQuote(controller.signal)
      .then((nextQuote) => {
        if (active) setQuote(nextQuote);
      })
      .catch(() => {
        if (active) setQuote(null);
      });
    setLoading(true);
    fetchActivities()
      .then((items) => {
        if (active) setActivities(items);
      })
      .catch(() => {
        if (active) setActivities([]);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          if (!hasPlayedDashboardIntroRef.current) {
            hasPlayedDashboardIntroRef.current = true;
            setPlayIntroOnce(true);
            window.setTimeout(() => {
              setPlayIntroOnce(false);
            }, 1250);
          }
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [user]);

  useEffect(() => {
    if (!user || activities.length === 0) {
      setTotalActiveWeeks(0);
      return;
    }

    let active = true;
    const requests: Promise<{ daily_counts: Record<string, number> } | null>[] = [];

    for (const activity of activities) {
      const todayStr = getTodayInTimeZone(activity.time_zone);
      const endYear = Number(todayStr.slice(0, 4));
      const startYear = Math.min(
        endYear,
        Number(activity.start_date.slice(0, 4)) || endYear,
      );
      for (let yr = startYear; yr <= endYear; yr += 1) {
        requests.push(fetchActivityLogs(activity.id, yr).catch(() => null));
      }
    }

    Promise.all(requests).then((results) => {
      if (!active) return;
      const countsList = results
        .filter((r): r is { daily_counts: Record<string, number> } => r !== null)
        .map((r) => r.daily_counts);
      setTotalActiveWeeks(countDistinctActiveWeeks(countsList));
    });

    return () => {
      active = false;
    };
  }, [user, activities, reloadSignal]);

  const handleWeekCountReport = useCallback(
    (activityId: number, count: number) => {
      setWeekCountsByActivity((prev) =>
        prev[activityId] === count ? prev : { ...prev, [activityId]: count },
      );
    },
    [],
  );

  const handleActiveWeeksReport = useCallback(
    (activityId: number, weekKeys: string[]) => {
      setActiveWeeksByActivity((prev) => {
        const existing = prev[activityId];
        if (
          existing &&
          existing.length === weekKeys.length &&
          existing.every((k, i) => k === weekKeys[i])
        ) {
          return prev;
        }
        return { ...prev, [activityId]: weekKeys };
      });
    },
    [],
  );

  const allActiveWeekKeys = useMemo(() => {
    const set = new Set<string>();
    for (const activity of activities) {
      for (const wk of activeWeeksByActivity[activity.id] ?? []) {
        set.add(wk);
      }
    }
    return Array.from(set).sort();
  }, [activities, activeWeeksByActivity]);

  const totalSessionsThisWeek = useMemo(() => {
    let sum = 0;
    for (const activity of activities) {
      sum += weekCountsByActivity[activity.id] ?? 0;
    }
    return sum;
  }, [activities, weekCountsByActivity]);

  const selectedActivity = useMemo(
    () => activities.find((a) => a.id === selectedActivityId) ?? null,
    [activities, selectedActivityId],
  );

  function replaceActivity(updated: Activity) {
    setActivities((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }

  async function handleSaveActivity(
    input: ActivityInput,
    editingId: number | null,
  ): Promise<void> {
    if (editingId !== null) {
      const updated = await updateActivity(editingId, input);
      replaceActivity(updated);
      setEditingActivity(null);
    } else {
      const created = await createActivity(input);
      setActivities((prev) => [created, ...prev]);
    }
  }

  async function handleDeleteActivity(activityId: number): Promise<void> {
    await deleteActivity(activityId);
    setActivities((prev) => prev.filter((item) => item.id !== activityId));
    setWeekCountsByActivity((prev) => {
      const next = { ...prev };
      delete next[activityId];
      return next;
    });
    setActiveWeeksByActivity((prev) => {
      const next = { ...prev };
      delete next[activityId];
      return next;
    });
    if (selectedActivityId === activityId) {
      setSelectedActivityId(null);
    }
    if (editingActivity?.id === activityId) {
      setEditingActivity(null);
      setDrawerOpen(false);
    }
  }

  async function handleSaveDateLog(input: ActivityLogInput) {
    if (!logTarget) return;
    const res = await createActivityLog(logTarget.activity.id, input);
    replaceActivity(res.activity);
    setReloadSignal((k) => k + 1);
    setLogTarget(null);
  }

  async function handleSignOut(): Promise<void> {
    await logoutAccount();
    setUser(null);
  }

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  function openActivityDetail(activityId: number) {
    if (viewPhase === "exiting-to-detail") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setSelectedActivityId(activityId);
      setViewPhase("idle");
      return;
    }

    setPlayIntroOnce(false);
    setViewPhase("exiting-to-detail");
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      setSelectedActivityId(activityId);
      setViewPhase("entering-detail");
      transitionTimerRef.current = window.setTimeout(() => {
        setViewPhase("idle");
      }, 520);
    }, DETAIL_EXIT_MS);
  }

  function closeActivityDetail() {
    if (selectedActivityId === null || viewPhase === "exiting-back") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setSelectedActivityId(null);
      setViewPhase("idle");
      return;
    }

    setViewPhase("exiting-back");
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    transitionTimerRef.current = window.setTimeout(() => {
      setSelectedActivityId(null);
      setViewPhase("entering-back");
      transitionTimerRef.current = window.setTimeout(() => {
        setViewPhase("idle");
      }, 360);
    }, BACK_EXIT_MS);
  }

  function openNewDrawer() {
    setEditingActivity(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(activity: Activity) {
    setEditingActivity(activity);
    setDrawerOpen(true);
  }

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-bg px-6 text-text">
        <p className="text-sm text-muted">Loading…</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen overflow-x-hidden bg-bg px-6 py-12 text-text sm:py-16">
        <div className="mx-auto flex w-full max-w-md flex-col gap-6">
          <SignInIntro
            skipped={introSkipped}
            onSkip={() => setIntroSkipped(true)}
          />

          <AuthPanel
            user={null}
            loading={false}
            onAuthChange={setUser}
            onStartTyping={() => setIntroSkipped(true)}
          />
        </div>
      </main>
    );
  }

  const displayName = getDisplayName(user.email);

  return (
    <div className="relative min-h-screen bg-bg text-text">
      <CursorAura />
      <GrowthRingsBackground weekKeys={allActiveWeekKeys} />
      <PlanetDoodles />
      <ConsistencyDoodles />
      <HabitDoodles />
      <PlantDoodle activeWeeks={totalActiveWeeks} />
      <BottleWaveDoodle />
      <div className="relative z-10 mx-auto w-full max-w-[1040px] px-5 pb-20 sm:px-8">
        <DashboardHeader
          user={user}
          onAddActivity={openNewDrawer}
          onSignOut={() => void handleSignOut()}
          onHome={closeActivityDetail}
        />

        {loading ? (
          <main className="py-24 text-center">
            <p className="text-sm text-muted">Loading…</p>
          </main>
        ) : selectedActivity ? (
          <div
            className={
              viewPhase === "entering-detail"
                ? "animate-view-enter-detail"
                : viewPhase === "exiting-back"
                  ? "animate-view-exit-back"
                  : ""
            }
          >
            <ActivityDetailView
              activity={selectedActivity}
              onBack={closeActivityDetail}
              onEditActivity={openEditDrawer}
              onDeleteActivity={(id) => void handleDeleteActivity(id)}
              onActivityUpdated={(updated) => {
                replaceActivity(updated);
                setReloadSignal((k) => k + 1);
              }}
            />
          </div>
        ) : (
          <main
            className={`pt-12 sm:pt-16 ${
              viewPhase === "exiting-to-detail"
                ? "animate-view-exit-to-detail"
                : viewPhase === "entering-back"
                  ? "animate-view-enter-back"
                  : ""
            }`}
          >
            <section className="flex flex-col gap-5 pb-10 sm:flex-row sm:items-end sm:gap-10">
              <div
                className={`shrink-0 ${playIntroOnce ? "animate-dash-enter" : ""}`}
                style={playIntroOnce ? { animationDelay: "0ms" } : undefined}
              >
                <h1 className="font-serif text-5xl font-normal tracking-tight text-text sm:text-6xl">
                  Hello, {displayName}
                </h1>
                <p className="mt-2 text-sm text-muted tabular-nums">
                  {activities.length === 0
                    ? "No activities yet."
                    : `${totalSessionsThisWeek} ${totalSessionsThisWeek === 1 ? "session" : "sessions"} this week`}
                </p>
              </div>

              {quote && (
                <blockquote
                  className={`max-w-lg border-l border-accent pl-5 pb-0.5 ${
                    playIntroOnce ? "animate-dash-enter" : ""
                  }`}
                  style={
                    playIntroOnce
                      ? { animationDelay: `${DASHBOARD_STAGGER_MS}ms` }
                      : undefined
                  }
                >
                  <p className="font-serif text-2xl leading-snug text-text italic sm:text-3xl">
                    “{quote.text}”
                  </p>
                </blockquote>
              )}
            </section>

            {activities.length === 0 ? (
              <div
                className={`border-t border-border py-12 ${
                  playIntroOnce ? "animate-dash-enter" : ""
                }`}
                style={
                  playIntroOnce
                    ? { animationDelay: `${DASHBOARD_STAGGER_MS * 2}ms` }
                    : undefined
                }
              >
                <p className="text-sm text-muted">
                  Start by adding an activity you want to return to.
                </p>
                <button
                  type="button"
                  onClick={openNewDrawer}
                  className="mt-5 rounded-md bg-accent px-4 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Add activity
                </button>
              </div>
            ) : (
              <section
                aria-label="Activities"
                className="divide-y divide-border border-t border-border"
              >
                {activities.map((activity, index) => (
                  <ActivityRow
                    key={activity.id}
                    activity={activity}
                    onOpenDetail={openActivityDetail}
                    onEdit={openEditDrawer}
                    onDelete={(id) => void handleDeleteActivity(id)}
                    onActivityUpdated={replaceActivity}
                    onSelectDate={(act, dateStr) =>
                      setLogTarget({ activity: act, date: dateStr })
                    }
                    onWeekCountReport={handleWeekCountReport}
                    onActiveWeeksReport={handleActiveWeeksReport}
                    reloadSignal={reloadSignal}
                    enterDelayMs={
                      playIntroOnce
                        ? Math.min(
                            DASHBOARD_MAX_DELAY_MS,
                            (2 + index) * DASHBOARD_STAGGER_MS,
                          )
                        : null
                    }
                  />
                ))}
              </section>
            )}
          </main>
        )}
      </div>

      <ActivityDrawer
        open={drawerOpen}
        editingActivity={editingActivity}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSaveActivity}
      />

      {logTarget && (
        <LogDrawer
          open={true}
          activity={logTarget.activity}
          editingLog={null}
          initialDate={logTarget.date}
          onClose={() => setLogTarget(null)}
          onSave={handleSaveDateLog}
        />
      )}
    </div>
  );
}
