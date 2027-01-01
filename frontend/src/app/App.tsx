import { useEffect, useMemo, useState } from "react";
import { AuthPanel } from "../features/auth/AuthPanel";
import { fetchCurrentUser, logoutAccount } from "../features/auth/api";
import type { AuthUser } from "../features/auth/types";
import { EventDetailView } from "../features/events/EventDetailView";
import { EventDrawer } from "../features/events/EventDrawer";
import { TimeRings } from "../features/events/TimeRings";
import {
  createEvent,
  deleteEvent,
  fetchEvents,
  resetEventToday,
  undoEventReset,
  updateEvent,
} from "../features/events/api";
import type { EventInput, TrackedEvent } from "../features/events/types";
import {
  calculateElapsedTime,
  formatDisplayDate,
  formatElapsedCompact,
  getYearRingProgress,
} from "../lib/time/elapsed";
import { getReminderStatus } from "../lib/time/reminder";
import type { ReminderStatus } from "../lib/time/reminder";
import { DashboardHeader } from "./DashboardHeader";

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

export function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [events, setEvents] = useState<TrackedEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TrackedEvent | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [tick, setTick] = useState(0);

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
      setEvents([]);
      setSelectedEventId(null);
      setDrawerOpen(false);
      setEditingEvent(null);
      setConfirmDeleteId(null);
      return;
    }

    let active = true;
    setEventsLoading(true);
    fetchEvents()
      .then((items) => {
        if (active) setEvents(items);
      })
      .catch(() => {
        if (active) setEvents([]);
      })
      .finally(() => {
        if (active) setEventsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (events.length === 0) return;
    const intervalId = window.setInterval(() => {
      setTick((value) => value + 1);
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, [events.length]);

  const sortedEntries = useMemo(() => {
    void tick;
    return events
      .map((event) => {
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
        return { event, effectiveDate, effectiveTime, elapsed, rings, reminder };
      })
      .sort((a, b) => {
        const aOverdue = a.reminder?.status === "overdue";
        const bOverdue = b.reminder?.status === "overdue";
        if (aOverdue !== bOverdue) {
          return aOverdue ? -1 : 1;
        }
        if (a.elapsed.isFuture !== b.elapsed.isFuture) {
          return a.elapsed.isFuture ? 1 : -1;
        }
        return b.elapsed.totalDays - a.elapsed.totalDays;
      });
  }, [events, tick]);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) ?? null,
    [events, selectedEventId],
  );

  const heroEntry = sortedEntries[0] ?? null;
  const ledgerEntries = sortedEntries.slice(1);

  function replaceEvent(updated: TrackedEvent) {
    setEvents((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  }

  async function handleSaveEvent(
    input: EventInput,
    editingId: number | null,
  ): Promise<void> {
    if (editingId !== null) {
      const updated = await updateEvent(editingId, input);
      replaceEvent(updated);
      setEditingEvent(null);
    } else {
      const created = await createEvent(input);
      setEvents((prev) => [created, ...prev]);
    }
  }

  async function handleDeleteEvent(eventId: number): Promise<void> {
    await deleteEvent(eventId);
    setEvents((prev) => prev.filter((item) => item.id !== eventId));
    setConfirmDeleteId(null);
    if (selectedEventId === eventId) {
      setSelectedEventId(null);
    }
    if (editingEvent?.id === eventId) {
      setEditingEvent(null);
      setDrawerOpen(false);
    }
  }

  async function handleResetToday(eventId: number): Promise<void> {
    const updated = await resetEventToday(eventId);
    replaceEvent(updated);
  }

  async function handleUndoReset(eventId: number): Promise<void> {
    const updated = await undoEventReset(eventId);
    replaceEvent(updated);
  }

  async function handleSignOut(): Promise<void> {
    await logoutAccount();
    setUser(null);
  }

  function openNewDrawer() {
    setEditingEvent(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(event: TrackedEvent) {
    setEditingEvent(event);
    setConfirmDeleteId(null);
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
      <main className="min-h-screen bg-bg px-6 py-16 text-text">
        <div className="mx-auto flex w-full max-w-md flex-col gap-10">
          <header className="text-center">
            <h1 className="font-serif text-5xl font-normal tracking-tight text-text">
              Time Since
            </h1>
            <p className="mt-2 text-sm text-muted">
              A quiet almanac for the moments that mark your life.
            </p>
          </header>

          <AuthPanel user={null} loading={false} onAuthChange={setUser} />
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text">
      <div className="mx-auto flex w-full max-w-4xl flex-col px-5 pb-20 sm:px-8">
        <DashboardHeader
          user={user}
          onNewEvent={openNewDrawer}
          onSignOut={() => void handleSignOut()}
        />

        {eventsLoading ? (
          <main className="py-24 text-center">
            <p className="text-sm text-muted">Loading your almanac…</p>
          </main>
        ) : selectedEvent ? (
          <EventDetailView
            event={selectedEvent}
            onBack={() => setSelectedEventId(null)}
            onEdit={openEditDrawer}
            onDelete={(id) => void handleDeleteEvent(id)}
            onResetToday={(id) => void handleResetToday(id)}
            onUndoReset={(id) => void handleUndoReset(id)}
            onEventUpdated={replaceEvent}
          />
        ) : !heroEntry ? (
          <main className="flex flex-col items-center py-24 text-center">
            <svg
              width="120"
              height="120"
              viewBox="0 0 120 120"
              className="mb-8"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="48"
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="1"
              />
              <circle
                cx="60"
                cy="60"
                r="34"
                fill="none"
                stroke="var(--color-border-strong)"
                strokeWidth="1"
              />
              <circle cx="60" cy="60" r="2.5" fill="var(--color-accent)" />
            </svg>

            <h1 className="font-serif text-4xl font-normal tracking-tight text-text sm:text-5xl">
              Your almanac is empty
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
              Record a date that matters to you. Time Since keeps quiet count of
              every day, month, and year since.
            </p>
            <button
              type="button"
              onClick={openNewDrawer}
              className="mt-8 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-bg transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Add your first event
            </button>
          </main>
        ) : (
          <main className="flex flex-col gap-16 pt-12 sm:pt-16">
            <section
              aria-label="Featured event"
              className="flex flex-col items-start justify-between gap-12 md:flex-row md:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-[11px] font-medium tracking-[0.22em] text-muted uppercase">
                    {heroEntry.reminder?.status === "overdue"
                      ? "Needs attention"
                      : heroEntry.elapsed.isFuture
                        ? "Upcoming"
                        : "Longest running"}
                  </p>
                  {heroEntry.reminder && (
                    <span
                      className={`text-[11px] font-medium tracking-wide ${statusTextClass(heroEntry.reminder.status)}`}
                    >
                      · {heroEntry.reminder.label}
                    </span>
                  )}
                </div>

                <h1 className="mt-3 font-serif text-3xl font-normal tracking-tight text-text sm:text-4xl">
                  <button
                    type="button"
                    onClick={() => setSelectedEventId(heroEntry.event.id)}
                    className="text-left transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  >
                    {heroEntry.event.title}
                  </button>
                </h1>

                <p className="mt-1.5 text-sm text-muted">
                  {formatDisplayDate(heroEntry.effectiveDate)}
                  {heroEntry.effectiveTime
                    ? ` · ${heroEntry.effectiveTime}`
                    : ""}
                  {" · "}
                  {heroEntry.event.time_zone}
                  {heroEntry.event.latest_reset_date ? " · Reset" : ""}
                </p>

                <div className="mt-8 flex items-baseline gap-3">
                  <span className="font-serif text-7xl leading-none font-normal tracking-tight text-accent tabular-nums sm:text-8xl">
                    {heroEntry.elapsed.totalDays.toLocaleString()}
                  </span>
                  <span className="text-sm text-muted">
                    {heroEntry.elapsed.totalDays === 1 ? "day" : "days"}
                  </span>
                </div>

                <p className="mt-4 text-sm text-text/90">
                  {heroEntry.elapsed.years}{" "}
                  {heroEntry.elapsed.years === 1 ? "year" : "years"}
                  {" · "}
                  {heroEntry.elapsed.months}{" "}
                  {heroEntry.elapsed.months === 1 ? "month" : "months"}
                  {" · "}
                  {heroEntry.elapsed.days}{" "}
                  {heroEntry.elapsed.days === 1 ? "day" : "days"}
                </p>

                {heroEntry.effectiveTime && (
                  <p className="mt-1.5 text-xs tracking-wide text-muted tabular-nums">
                    {String(heroEntry.elapsed.hours).padStart(2, "0")}h{" "}
                    {String(heroEntry.elapsed.minutes).padStart(2, "0")}m
                  </p>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-5 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedEventId(heroEntry.event.id)}
                    className="text-text transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    History
                  </button>

                  {heroEntry.event.remind_after_days != null && (
                    <button
                      type="button"
                      onClick={() => void handleResetToday(heroEntry.event.id)}
                      className="rounded-md border border-border-strong px-3 py-1.5 text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Did it today
                    </button>
                  )}

                  {heroEntry.event.latest_reset_date && (
                    <button
                      type="button"
                      onClick={() => void handleUndoReset(heroEntry.event.id)}
                      className="text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Undo
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openEditDrawer(heroEntry.event)}
                    className="text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    Edit
                  </button>

                  {confirmDeleteId === heroEntry.event.id ? (
                    <span className="flex items-center gap-3">
                      <span className="text-muted">Delete this event?</span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteEvent(heroEntry.event.id)}
                        className="font-medium text-error hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-muted hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(heroEntry.event.id)}
                      className="text-muted transition-colors hover:text-error focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              <div className="w-full shrink-0 md:w-auto">
                <TimeRings
                  completedYears={heroEntry.rings.completedYears}
                  currentYearProgress={heroEntry.rings.currentYearProgress}
                  isFuture={heroEntry.rings.isFuture}
                />
              </div>
            </section>

            {ledgerEntries.length > 0 && (
              <section aria-label="All events" className="pt-4">
                <h2 className="border-b border-border pb-3 text-[11px] font-medium tracking-[0.22em] text-muted uppercase">
                  All events
                </h2>

                <ul className="divide-y divide-border">
                  {ledgerEntries.map(
                    ({ event, effectiveDate, elapsed, reminder }, index) => (
                      <li
                        key={event.id}
                        className="animate-ledger-in flex flex-col gap-3 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                        style={{ animationDelay: `${index * 55}ms` }}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-2.5">
                            <button
                              type="button"
                              onClick={() => setSelectedEventId(event.id)}
                              className="truncate text-left text-base font-medium text-text transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                              {event.title}
                            </button>
                            {reminder && (
                              <span
                                className={`text-[11px] font-medium ${statusTextClass(reminder.status)}`}
                              >
                                {reminder.label}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted">
                            {formatDisplayDate(effectiveDate)}
                            {event.latest_reset_date ? " · Reset" : ""}
                            {elapsed.isFuture ? " · Upcoming" : ""}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-baseline justify-between gap-4 sm:justify-end sm:gap-5">
                          <span className="font-serif text-2xl text-accent tabular-nums sm:text-3xl">
                            {formatElapsedCompact(elapsed)}
                          </span>

                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <button
                              type="button"
                              onClick={() => setSelectedEventId(event.id)}
                              className="text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                              History
                            </button>

                            {event.remind_after_days != null && (
                              <button
                                type="button"
                                onClick={() => void handleResetToday(event.id)}
                                className="text-text transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                              >
                                Did it today
                              </button>
                            )}

                            {event.latest_reset_date && (
                              <button
                                type="button"
                                onClick={() => void handleUndoReset(event.id)}
                                className="text-muted transition-colors hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                              >
                                Undo
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => openEditDrawer(event)}
                              className="text-muted transition-colors hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                              Edit
                            </button>

                            {confirmDeleteId === event.id ? (
                              <span className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleDeleteEvent(event.id)
                                  }
                                  className="font-medium text-error hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-muted hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(event.id)}
                                className="text-muted transition-colors hover:text-error focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    ),
                  )}
                </ul>
              </section>
            )}
          </main>
        )}
      </div>

      <EventDrawer
        open={drawerOpen}
        editingEvent={editingEvent}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSaveEvent}
      />
    </div>
  );
}
