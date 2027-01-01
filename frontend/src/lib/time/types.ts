export interface EventTimeInput {
  /** Local calendar date in ISO format: YYYY-MM-DD */
  date: string;
  /** Optional local time in 24-hour format: HH:mm or HH:mm:ss */
  time?: string;
  /** IANA time zone identifier, e.g. "Asia/Kolkata" or "America/New_York" */
  timeZone: string;
}

export interface ElapsedTime {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** True when the event timestamp is in the future relative to `now` */
  isFuture: boolean;
  /** Whole days between the two instants (always non-negative) */
  totalDays: number;
}

export interface YearRingProgress {
  /** Number of full completed years since the event */
  completedYears: number;
  /** Fraction (0 to 1) of the current year elapsed since the last anniversary */
  currentYearProgress: number;
  /** True when the event is in the future */
  isFuture: boolean;
}
