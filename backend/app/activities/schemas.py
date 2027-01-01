from dataclasses import dataclass
from datetime import date, time
from zoneinfo import available_timezones

_VALID_TIME_ZONES = available_timezones()
VALID_SCHEDULE_TYPES = {"daily", "weekly", "weekdays", "flexible"}


@dataclass(frozen=True)
class ActivityPayload:
    title: str
    category: str | None
    description: str | None
    unit: str | None
    start_date: str
    time_zone: str
    schedule_type: str
    schedule_days: str | None
    weekly_target: int | None
    remind_after_days: int | None


@dataclass(frozen=True)
class ActivityLogPayload:
    log_date: str
    log_time: str | None
    note: str | None
    quantity: float | None


def _optional_str(value: object, max_len: int, field_name: str) -> tuple[str | None, str | None]:
    if value is None or value == "":
        return None, None
    if not isinstance(value, str):
        return None, f"{field_name} must be a string."
    cleaned = value.strip()
    if not cleaned:
        return None, None
    if len(cleaned) > max_len:
        return None, f"{field_name} must be {max_len} characters or fewer."
    return cleaned, None


def parse_activity_payload(
    payload: object,
) -> tuple[ActivityPayload | None, str | None]:
    if not isinstance(payload, dict):
        return None, "Request body must be a JSON object."

    raw_title = payload.get("title")
    if not isinstance(raw_title, str) or not raw_title.strip():
        return None, "Title is required."
    title = raw_title.strip()
    if len(title) > 120:
        return None, "Title must be 120 characters or fewer."

    category, err = _optional_str(payload.get("category"), 60, "Category")
    if err:
        return None, err

    description, err = _optional_str(payload.get("description"), 500, "Description")
    if err:
        return None, err

    unit, err = _optional_str(payload.get("unit"), 40, "Unit")
    if err:
        return None, err

    raw_start_date = payload.get("start_date")
    if not isinstance(raw_start_date, str):
        return None, "Start date is required in YYYY-MM-DD format."
    start_date_str = raw_start_date.strip()
    try:
        date.fromisoformat(start_date_str)
    except ValueError:
        return None, "Start date must be a valid YYYY-MM-DD date."

    raw_tz = payload.get("time_zone")
    if not isinstance(raw_tz, str) or raw_tz.strip() not in _VALID_TIME_ZONES:
        return None, "Time zone must be a valid IANA time zone identifier."
    time_zone = raw_tz.strip()

    raw_schedule_type = payload.get("schedule_type", "flexible")
    if not isinstance(raw_schedule_type, str) or raw_schedule_type not in VALID_SCHEDULE_TYPES:
        return None, "Schedule type must be daily, weekly, weekdays, or flexible."
    schedule_type = raw_schedule_type

    schedule_days: str | None = None
    if schedule_type == "weekdays":
        raw_days = payload.get("schedule_days")
        if isinstance(raw_days, list):
            parsed: list[int] = []
            for d in raw_days:
                if isinstance(d, bool) or not isinstance(d, int) or d < 1 or d > 7:
                    return None, "Schedule days must be integers from 1 (Mon) to 7 (Sun)."
                if d not in parsed:
                    parsed.append(d)
            if not parsed:
                return None, "Choose at least one weekday for a weekdays schedule."
            schedule_days = ",".join(str(d) for d in sorted(parsed))
        elif isinstance(raw_days, str) and raw_days.strip():
            parts = [p.strip() for p in raw_days.split(",") if p.strip()]
            parsed = []
            for p in parts:
                try:
                    num = int(p)
                except ValueError:
                    return None, "Schedule days must be integers from 1 (Mon) to 7 (Sun)."
                if num < 1 or num > 7:
                    return None, "Schedule days must be integers from 1 (Mon) to 7 (Sun)."
                if num not in parsed:
                    parsed.append(num)
            if not parsed:
                return None, "Choose at least one weekday for a weekdays schedule."
            schedule_days = ",".join(str(d) for d in sorted(parsed))
        else:
            return None, "Choose at least one weekday for a weekdays schedule."

    weekly_target: int | None = None
    raw_target = payload.get("weekly_target")
    if schedule_type == "weekly" and raw_target is not None and raw_target != "":
        if isinstance(raw_target, bool) or not isinstance(raw_target, int):
            return None, "Weekly target must be a whole number from 1 to 7."
        if raw_target < 1 or raw_target > 7:
            return None, "Weekly target must be between 1 and 7."
        weekly_target = raw_target

    remind_after_days: int | None = None
    raw_remind = payload.get("remind_after_days")
    if raw_remind is not None and raw_remind != "":
        if isinstance(raw_remind, bool) or not isinstance(raw_remind, int):
            return None, "Reminder interval must be a positive whole number of days."
        if raw_remind < 1:
            return None, "Reminder interval must be at least 1 day."
        remind_after_days = raw_remind

    return (
        ActivityPayload(
            title=title,
            category=category,
            description=description,
            unit=unit,
            start_date=start_date_str,
            time_zone=time_zone,
            schedule_type=schedule_type,
            schedule_days=schedule_days,
            weekly_target=weekly_target,
            remind_after_days=remind_after_days,
        ),
        None,
    )


def parse_activity_log_payload(
    payload: object,
) -> tuple[ActivityLogPayload | None, str | None]:
    if not isinstance(payload, dict):
        return None, "Request body must be a JSON object."

    raw_date = payload.get("date")
    if not isinstance(raw_date, str):
        return None, "Date is required in YYYY-MM-DD format."
    log_date_str = raw_date.strip()
    try:
        date.fromisoformat(log_date_str)
    except ValueError:
        return None, "Date must be a valid YYYY-MM-DD date."

    log_time_str: str | None = None
    raw_time = payload.get("time")
    if raw_time is not None and raw_time != "":
        if not isinstance(raw_time, str):
            return None, "Time must be a string in HH:mm format."
        candidate = raw_time.strip()
        if candidate:
            try:
                parsed_time = time.fromisoformat(candidate)
            except ValueError:
                return None, "Time must be a valid HH:mm time."
            log_time_str = parsed_time.strftime("%H:%M")

    note, err = _optional_str(payload.get("note"), 500, "Note")
    if err:
        return None, err

    quantity: float | None = None
    raw_qty = payload.get("quantity")
    if raw_qty is not None and raw_qty != "":
        if isinstance(raw_qty, bool) or not isinstance(raw_qty, (int, float)):
            return None, "Quantity or duration must be a number."
        if raw_qty < 0:
            return None, "Quantity or duration cannot be negative."
        quantity = float(raw_qty)

    return (
        ActivityLogPayload(
            log_date=log_date_str,
            log_time=log_time_str,
            note=note,
            quantity=quantity,
        ),
        None,
    )
