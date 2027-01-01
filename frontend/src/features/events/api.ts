import type { EventHistoryResponse, EventInput, TrackedEvent } from "./types";

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: unknown };
    if (typeof data.error === "string" && data.error.length > 0) {
      return data.error;
    }
  } catch {
    // Ignore JSON parse failures
  }
  return `Request failed (${response.status}).`;
}

export async function fetchEvents(): Promise<TrackedEvent[]> {
  const response = await fetch("/api/events", {
    credentials: "same-origin",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { events: TrackedEvent[] };
  return data.events;
}

export async function createEvent(input: EventInput): Promise<TrackedEvent> {
  const response = await fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { event: TrackedEvent };
  return data.event;
}

export async function updateEvent(
  eventId: number,
  input: EventInput,
): Promise<TrackedEvent> {
  const response = await fetch(`/api/events/${eventId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { event: TrackedEvent };
  return data.event;
}

export async function deleteEvent(eventId: number): Promise<void> {
  const response = await fetch(`/api/events/${eventId}`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
}

export async function resetEventToday(eventId: number): Promise<TrackedEvent> {
  const response = await fetch(`/api/events/${eventId}/reset`, {
    method: "POST",
    credentials: "same-origin",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { event: TrackedEvent };
  return data.event;
}

export async function undoEventReset(eventId: number): Promise<TrackedEvent> {
  const response = await fetch(`/api/events/${eventId}/reset/latest`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { event: TrackedEvent };
  return data.event;
}

export async function fetchEventHistory(
  eventId: number,
  year: number,
): Promise<EventHistoryResponse> {
  const response = await fetch(`/api/events/${eventId}/history?year=${year}`, {
    credentials: "same-origin",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  return (await response.json()) as EventHistoryResponse;
}

export async function addEventResetOnDate(
  eventId: number,
  date: string,
): Promise<TrackedEvent> {
  const response = await fetch(`/api/events/${eventId}/resets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ date }),
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { event: TrackedEvent };
  return data.event;
}

export async function removeEventResetOnDate(
  eventId: number,
  date: string,
): Promise<TrackedEvent> {
  const response = await fetch(`/api/events/${eventId}/resets/${date}`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
  const data = (await response.json()) as { event: TrackedEvent };
  return data.event;
}
