-- Migration 001: Add optional remind_after_days to events and create event_resets table.
-- Works on PostgreSQL (Neon) and SQLite 3.35+.

ALTER TABLE events
  ADD COLUMN remind_after_days INTEGER NULL;

CREATE TABLE IF NOT EXISTS event_resets (
  id INTEGER PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reset_date VARCHAR(10) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_event_resets_event_date UNIQUE (event_id, reset_date)
);

CREATE INDEX IF NOT EXISTS ix_event_resets_event_id ON event_resets (event_id);
CREATE INDEX IF NOT EXISTS ix_event_resets_user_id ON event_resets (user_id);
