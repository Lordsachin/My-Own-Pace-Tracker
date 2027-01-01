from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.events.schemas import EventPayload
from app.models.event import Event
from app.models.event_reset import EventReset


def list_events_for_user(db: Session, user_id: int) -> list[Event]:
    stmt = (
        select(Event)
        .where(Event.user_id == user_id)
        .order_by(Event.event_date.desc(), Event.id.desc())
    )
    return list(db.scalars(stmt).all())


def get_latest_reset_dates(
    db: Session, user_id: int, event_ids: list[int]
) -> dict[int, str]:
    if not event_ids:
        return {}
    stmt = (
        select(EventReset.event_id, EventReset.reset_date)
        .where(EventReset.user_id == user_id, EventReset.event_id.in_(event_ids))
        .order_by(EventReset.reset_date.desc(), EventReset.id.desc())
    )
    latest: dict[int, str] = {}
    for event_id, reset_date in db.execute(stmt).all():
        if event_id not in latest:
            latest[event_id] = reset_date
    return latest


def get_latest_reset_date_for_event(
    db: Session, user_id: int, event_id: int
) -> str | None:
    return get_latest_reset_dates(db, user_id, [event_id]).get(event_id)


def get_event_for_user(db: Session, user_id: int, event_id: int) -> Event | None:
    stmt = select(Event).where(Event.id == event_id, Event.user_id == user_id)
    return db.scalar(stmt)


def create_event_for_user(
    db: Session, user_id: int, data: EventPayload
) -> Event:
    event = Event(
        user_id=user_id,
        title=data.title,
        event_date=data.event_date,
        event_time=data.event_time,
        time_zone=data.time_zone,
        remind_after_days=data.remind_after_days,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def update_event_for_user(
    db: Session, user_id: int, event_id: int, data: EventPayload
) -> Event | None:
    event = get_event_for_user(db, user_id, event_id)
    if event is None:
        return None

    event.title = data.title
    event.event_date = data.event_date
    event.event_time = data.event_time
    event.time_zone = data.time_zone
    event.remind_after_days = data.remind_after_days
    db.commit()
    db.refresh(event)
    return event


def delete_event_for_user(db: Session, user_id: int, event_id: int) -> bool:
    event = get_event_for_user(db, user_id, event_id)
    if event is None:
        return False

    db.delete(event)
    db.commit()
    return True


def reset_event_today(
    db: Session,
    user_id: int,
    event_id: int,
    now_utc: datetime | None = None,
) -> tuple[Event | None, bool]:
    """Record a reset using today's date in the event's IANA time zone.

    Returns (event, duplicate). If the event does not exist or does not belong
    to user_id, returns (None, False).
    """
    event = get_event_for_user(db, user_id, event_id)
    if event is None:
        return None, False

    reference = now_utc or datetime.now(timezone.utc)
    if reference.tzinfo is None:
        reference = reference.replace(tzinfo=timezone.utc)

    today_str = reference.astimezone(ZoneInfo(event.time_zone)).date().isoformat()

    existing = db.scalar(
        select(EventReset).where(
            EventReset.event_id == event.id,
            EventReset.reset_date == today_str,
        )
    )
    if existing is not None:
        return event, True

    reset = EventReset(
        event_id=event.id,
        user_id=user_id,
        reset_date=today_str,
    )
    db.add(reset)
    db.commit()
    return event, False


def undo_latest_reset(
    db: Session, user_id: int, event_id: int
) -> tuple[Event | None, bool]:
    """Delete the most recent reset for an event owned by user_id.

    Returns (event, undone).
    """
    event = get_event_for_user(db, user_id, event_id)
    if event is None:
        return None, False

    latest = db.scalar(
        select(EventReset)
        .where(EventReset.event_id == event.id, EventReset.user_id == user_id)
        .order_by(EventReset.reset_date.desc(), EventReset.id.desc())
    )
    if latest is None:
        return event, False

    db.delete(latest)
    db.commit()
    return event, True


def get_event_history_for_year(
    db: Session,
    user_id: int,
    event_id: int,
    year: int,
    now_utc: datetime | None = None,
) -> dict[str, object] | None:
    """Return reset dates for a single calendar year for an event owned by user_id."""
    event = get_event_for_user(db, user_id, event_id)
    if event is None:
        return None

    reference = now_utc or datetime.now(timezone.utc)
    if reference.tzinfo is None:
        reference = reference.replace(tzinfo=timezone.utc)
    today_str = reference.astimezone(ZoneInfo(event.time_zone)).date().isoformat()

    year_start = f"{year:04d}-01-01"
    year_end = f"{year:04d}-12-31"
    reset_dates = list(
        db.scalars(
            select(EventReset.reset_date)
            .where(
                EventReset.event_id == event.id,
                EventReset.user_id == user_id,
                EventReset.reset_date >= year_start,
                EventReset.reset_date <= year_end,
            )
            .order_by(EventReset.reset_date.asc())
        ).all()
    )

    return {
        "year": year,
        "today": today_str,
        "original_date": event.event_date,
        "time_zone": event.time_zone,
        "reset_dates": reset_dates,
    }


def add_reset_on_date(
    db: Session,
    user_id: int,
    event_id: int,
    date_str: str,
    now_utc: datetime | None = None,
) -> tuple[Event | None, str | None, bool]:
    """Add a reset record for a specific past/today YYYY-MM-DD date.

    Returns (event, error_message, duplicate).
    """
    event = get_event_for_user(db, user_id, event_id)
    if event is None:
        return None, None, False

    reference = now_utc or datetime.now(timezone.utc)
    if reference.tzinfo is None:
        reference = reference.replace(tzinfo=timezone.utc)
    today_str = reference.astimezone(ZoneInfo(event.time_zone)).date().isoformat()

    if date_str > today_str:
        return event, "Cannot log a future date.", False

    existing = db.scalar(
        select(EventReset).where(
            EventReset.event_id == event.id,
            EventReset.reset_date == date_str,
        )
    )
    if existing is not None:
        return event, None, True

    reset = EventReset(
        event_id=event.id,
        user_id=user_id,
        reset_date=date_str,
    )
    db.add(reset)
    db.commit()
    return event, None, False


def remove_reset_on_date(
    db: Session,
    user_id: int,
    event_id: int,
    date_str: str,
) -> tuple[Event | None, bool]:
    """Remove a reset record for a specific YYYY-MM-DD date.

    Returns (event, removed). Never removes the event's original date row.
    """
    event = get_event_for_user(db, user_id, event_id)
    if event is None:
        return None, False

    reset = db.scalar(
        select(EventReset).where(
            EventReset.event_id == event.id,
            EventReset.user_id == user_id,
            EventReset.reset_date == date_str,
        )
    )
    if reset is None:
        return event, False

    db.delete(reset)
    db.commit()
    return event, True
