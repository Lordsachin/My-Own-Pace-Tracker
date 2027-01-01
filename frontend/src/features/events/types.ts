export interface TrackedEvent {
  id: number;
  title: string;
  date: string;
  time: string | null;
  time_zone: string;
  remind_after_days: number | null;
  latest_reset_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventInput {
  title: string;
  date: string;
  time?: string;
  time_zone: string;
  remind_after_days?: number | null;
}

export interface EventHistoryResponse {
  year: number;
  today: string;
  original_date: string;
  time_zone: string;
  reset_dates: string[];
}
