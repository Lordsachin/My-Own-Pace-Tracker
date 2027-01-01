-- Migration 002: Create activities and activity_logs tables for the
-- Personal Consistency Journal refactor (replacing events / event_resets).
-- Existing users and sessions tables are left untouched.
-- Works on PostgreSQL (Neon) and SQLite 3.35+.

CREATE TABLE IF NOT EXISTS activities (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(120) NOT NULL,
  category VARCHAR(60) NULL,
  description VARCHAR(500) NULL,
  unit VARCHAR(40) NULL,
  start_date VARCHAR(10) NOT NULL,
  time_zone VARCHAR(64) NOT NULL,
  schedule_type VARCHAR(20) NOT NULL DEFAULT 'flexible',
  schedule_days VARCHAR(32) NULL,
  weekly_target INTEGER NULL,
  remind_after_days INTEGER NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS ix_activities_user_id ON activities (user_id);

-- No unique constraint on (activity_id, log_date) so multiple logs per day are allowed.
CREATE TABLE IF NOT EXISTS activity_logs (
  id INTEGER PRIMARY KEY,
  activity_id INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date VARCHAR(10) NOT NULL,
  log_time VARCHAR(8) NULL,
  note VARCHAR(500) NULL,
  quantity DOUBLE PRECISION NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS ix_activity_logs_activity_id ON activity_logs (activity_id);
CREATE INDEX IF NOT EXISTS ix_activity_logs_user_id ON activity_logs (user_id);
CREATE INDEX IF NOT EXISTS ix_activity_logs_log_date ON activity_logs (log_date);
