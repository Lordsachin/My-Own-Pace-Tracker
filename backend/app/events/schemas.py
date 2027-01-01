from dataclasses import dataclass
from datetime import date, time
from zoneinfo import available_timezones

_VALID_TIME_ZONES = available_timezones()


@dataclass(frozen=True)
class EventPayload:
    title: str
    event_date: str
    event_time: str | None
    time_zone: str
    remind_after_days: int | None


def parse_event_payload(
    payload: object,
) -> tuple[EventPayload | None, str | None]:
    if not isinstance(payload, dict):
        return None, "Request body must be a JSON object."

    raw_title = payload.get("title")
    raw_date = payload.get("date")
    raw_time = payload.get("time")
    raw_tz = payload.get("time_zone")
    raw_remind = payload.get("remind_after_days")

    if not isinstance(raw_title, str) or len(raw_title.strip()) == 0:
        return None, "Title is required."
    title = raw_title.strip()
    if len(title) > 120:
        return None, "Title must be 120 characters or fewer."

    if not isinstance(raw_date, str):
        return None, "Date is required in YYYY-MM-DD format."
    event_date_str = raw_date.strip()
    try:
        date.fromisoformat(event_date_str)
    except ValueError:
        return None, "Date must be a valid YYYY-MM-DD date."

    event_time_str: str | None = None
    if raw_time is not None and raw_time != "":
        if not isinstance(raw_time, str):
            return None, "Time must be a string in HH:mm format."
        candidate = raw_time.strip()
        if candidate:
            try:
                parsed_time = time.fromisoformat(candidate)
            except ValueError:
                return None, "Time must be a valid HH:mm time."
            event_time_str = parsed_time.strftime("%H:%M")

    if not isinstance(raw_tz, str) or raw_tz.strip() not in _VALID_TIME_ZONES:
        return None, "Time zone must be a valid IANA time zone identifier."
    time_zone = raw_tz.strip()

    remind_after_days: int | None = None
    if raw_remind is not None and raw_remind != "":
        if isinstance(raw_remind, bool) or not isinstance(raw_remind, int):
            return None, "Reminder interval must be a positive whole number of days."
        if raw_remind < 1:
            return None, "Reminder interval must be at least 1 day."
        remind_after_days = raw_remind

    return (
        EventPayload(
            title=title,
            event_date=event_date_str,
            event_time=event_time_str,
            time_zone=time_zone,
            remind_after_days=remind_after_days,
        ),
        None,
    )
