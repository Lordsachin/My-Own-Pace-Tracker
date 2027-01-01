import type {
  Activity,
  ActivityAnalytics,
  ActivityInput,
  ActivityLog,
  ActivityLogInput,
  ActivityLogsResponse,
  AnalyticsRange,
} from "./types";

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: unknown };
    if (typeof data.error === "string" && data.error.length > 0) {
      return data.error;
    }
  } catch {
    // Ignore JSON parse errors
  }
  return `Request failed (${response.status}).`;
}

export async function fetchActivities(): Promise<Activity[]> {
  const response = await fetch("/api/activities", {
    credentials: "same-origin",
  });
  if (!response.ok) throw new Error(await parseErrorMessage(response));
  const data = (await response.json()) as { activities: Activity[] };
  return data.activities;
}

export async function createActivity(input: ActivityInput): Promise<Activity> {
  const response = await fetch("/api/activities", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await parseErrorMessage(response));
  const data = (await response.json()) as { activity: Activity };
  return data.activity;
}

export async function updateActivity(
  activityId: number,
  input: ActivityInput,
): Promise<Activity> {
  const response = await fetch(`/api/activities/${activityId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await parseErrorMessage(response));
  const data = (await response.json()) as { activity: Activity };
  return data.activity;
}

export async function deleteActivity(activityId: number): Promise<void> {
  const response = await fetch(`/api/activities/${activityId}`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (!response.ok) throw new Error(await parseErrorMessage(response));
}

export async function fetchActivityLogs(
  activityId: number,
  year: number,
): Promise<ActivityLogsResponse> {
  const response = await fetch(
    `/api/activities/${activityId}/logs?year=${year}`,
    { credentials: "same-origin" },
  );
  if (!response.ok) throw new Error(await parseErrorMessage(response));
  return (await response.json()) as ActivityLogsResponse;
}

export async function createActivityLog(
  activityId: number,
  input: ActivityLogInput,
): Promise<{ log: ActivityLog; activity: Activity }> {
  const response = await fetch(`/api/activities/${activityId}/logs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await parseErrorMessage(response));
  return (await response.json()) as { log: ActivityLog; activity: Activity };
}

export async function updateActivityLog(
  activityId: number,
  logId: number,
  input: ActivityLogInput,
): Promise<{ log: ActivityLog; activity: Activity }> {
  const response = await fetch(`/api/activities/${activityId}/logs/${logId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error(await parseErrorMessage(response));
  return (await response.json()) as { log: ActivityLog; activity: Activity };
}

export async function deleteActivityLog(
  activityId: number,
  logId: number,
): Promise<{ activity: Activity }> {
  const response = await fetch(`/api/activities/${activityId}/logs/${logId}`, {
    method: "DELETE",
    credentials: "same-origin",
  });
  if (!response.ok) throw new Error(await parseErrorMessage(response));
  return (await response.json()) as { activity: Activity };
}

export async function fetchActivityAnalytics(
  activityId: number,
  range: AnalyticsRange,
): Promise<ActivityAnalytics> {
  const response = await fetch(
    `/api/activities/${activityId}/analytics?range=${range}`,
    { credentials: "same-origin" },
  );
  if (!response.ok) throw new Error(await parseErrorMessage(response));
  return (await response.json()) as ActivityAnalytics;
}
