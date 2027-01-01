"""Idempotent migration helper for existing local SQLite or PostgreSQL databases."""

from sqlalchemy import inspect, text

from app.core.config import load_settings
from app.core.db import Base, init_engine
from app import models  # noqa: F401


def run_migration() -> None:
    settings = load_settings()
    engine = init_engine(settings.database_url)

    # Ensure all tables (including event_resets) exist.
    Base.metadata.create_all(bind=engine)

    inspector = inspect(engine)
    if "events" in inspector.get_table_names():
        columns = {col["name"] for col in inspector.get_columns("events")}
        if "remind_after_days" not in columns:
            with engine.begin() as conn:
                conn.execute(
                    text("ALTER TABLE events ADD COLUMN remind_after_days INTEGER NULL")
                )
            print("Added events.remind_after_days column.")
        else:
            print("events.remind_after_days already exists.")

    print("Migration complete.")


if __name__ == "__main__":
    run_migration()
