export type ScheduleType = "daily" | "weekly" | "weekdays" | "flexible";
export type AnalyticsRange = "week" | "month" | "year";

export interface Activity {
  id: number;
  title: string;
  category: string | null;
  description: string | null;
  unit: string | null;
  start_date: string;
  time_zone: string;
  schedule_type: ScheduleType;
  schedule_days: number[];
  weekly_target: number | null;
  remind_after_days: number | null;
  latest_log_date: string | null;
  total_logs: number;
  total_quantity: number;
  created_at: string;
  updated_at: string;
}

export interface ActivityInput {
  title: string;
  category?: string | null;
  description?: string | null;
  unit?: string | null;
  start_date: string;
  time_zone: string;
  schedule_type: ScheduleType;
  schedule_days?: number[];
  weekly_target?: number | null;
  remind_after_days?: number | null;
}

export interface ActivityLog {
  id: number;
  activity_id: number;
  date: string;
  time: string | null;
  note: string | null;
  quantity: number | null;
  created_at: string;
}

export interface ActivityLogInput {
  date: string;
  time?: string | null;
  note?: string | null;
  quantity?: number | null;
}

export interface ActivityLogsResponse {
  year: number;
  today: string;
  start_date: string;
  time_zone: string;
  logs: ActivityLog[];
  daily_counts: Record<string, number>;
  daily_quantities: Record<string, number>;
}

export interface ActivityAnalytics {
  range: AnalyticsRange;
  start_date: string;
  end_date: string;
  total_sessions: number;
  active_days: number;
  total_quantity: number;
  schedule_type: ScheduleType;
  expected_days: number | null;
  matched_days: number | null;
  consistency_ratio: number | null;
  average_gap_days: number | null;
}
