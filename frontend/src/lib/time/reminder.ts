export type ReminderStatus = "overdue" | "due_soon" | "on_track";

export interface ReminderInfo {
  status: ReminderStatus;
  label: string;
}

/**
 * Returns the reminder status based on whole elapsed days and optional limit:
 * - No limit -> null
 * - >= 100% of limit -> "It's been a while"
 * - >= 80% of limit -> "Due soon"
 * - otherwise -> "On track"
 */
export function getReminderStatus(
  totalDays: number,
  remindAfterDays: number | null | undefined,
): ReminderInfo | null {
  if (remindAfterDays == null || remindAfterDays < 1) {
    return null;
  }

  if (totalDays >= remindAfterDays) {
    return { status: "overdue", label: "It's been a while" };
  }

  if (totalDays >= remindAfterDays * 0.8) {
    return { status: "due_soon", label: "Due soon" };
  }

  return { status: "on_track", label: "On track" };
}
