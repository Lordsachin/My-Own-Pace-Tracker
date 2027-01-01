from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.activities.schemas import ActivityLogPayload, ActivityPayload
from app.models.activity import Activity
from app.models.activity_log import ActivityLog


def get_today_for_activity(
    activity: Activity, now_utc: datetime | None = None
) -> date:
    ref = now_utc or datetime.now(timezone.utc)
    if ref.tzinfo is None:
        ref = ref.replace(tzinfo=timezone.utc)
    return ref.astimezone(ZoneInfo(activity.time_zone)).date()


def list_activities_for_user(db: Session, user_id: int) -> list[Activity]:
    stmt = (
        select(Activity)
        .where(Activity.user_id == user_id)
        .order_by(Activity.created_at.desc(), Activity.id.desc())
    )
    return list(db.scalars(stmt).all())


def get_activity_for_user(
    db: Session, user_id: int, activity_id: int
) -> Activity | None:
    stmt = select(Activity).where(
        Activity.id == activity_id, Activity.user_id == user_id
    )
    return db.scalar(stmt)


def get_activity_summaries(
    db: Session, user_id: int, activity_ids: list[int]
) -> dict[int, dict[str, object]]:
    if not activity_ids:
        return {}
    stmt = (
        select(ActivityLog.activity_id, ActivityLog.log_date, ActivityLog.quantity)
        .where(
            ActivityLog.user_id == user_id,
            ActivityLog.activity_id.in_(activity_ids),
        )
        .order_by(ActivityLog.log_date.desc(), ActivityLog.id.desc())
    )
    summaries: dict[int, dict[str, object]] = {
        aid: {
            "latest_log_date": None,
            "total_logs": 0,
            "total_quantity": 0.0,
        }
        for aid in activity_ids
    }
    for aid, log_date, qty in db.execute(stmt).all():
        info = summaries[aid]
        if info["latest_log_date"] is None:
            info["latest_log_date"] = log_date
        info["total_logs"] = int(info["total_logs"]) + 1  # type: ignore[arg-type]
        if qty is not None:
            info["total_quantity"] = float(info["total_quantity"]) + float(qty)  # type: ignore[arg-type]
    return summaries


def create_activity_for_user(
    db: Session, user_id: int, data: ActivityPayload
) -> Activity:
    activity = Activity(
        user_id=user_id,
        title=data.title,
        category=data.category,
        description=data.description,
        unit=data.unit,
        start_date=data.start_date,
        time_zone=data.time_zone,
        schedule_type=data.schedule_type,
        schedule_days=data.schedule_days,
        weekly_target=data.weekly_target,
        remind_after_days=data.remind_after_days,
    )
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return activity


def update_activity_for_user(
    db: Session, user_id: int, activity_id: int, data: ActivityPayload
) -> Activity | None:
    activity = get_activity_for_user(db, user_id, activity_id)
    if activity is None:
        return None

    activity.title = data.title
    activity.category = data.category
    activity.description = data.description
    activity.unit = data.unit
    activity.start_date = data.start_date
    activity.time_zone = data.time_zone
    activity.schedule_type = data.schedule_type
    activity.schedule_days = data.schedule_days
    activity.weekly_target = data.weekly_target
    activity.remind_after_days = data.remind_after_days
    db.commit()
    db.refresh(activity)
    return activity


def delete_activity_for_user(db: Session, user_id: int, activity_id: int) -> bool:
    activity = get_activity_for_user(db, user_id, activity_id)
    if activity is None:
        return False

    db.delete(activity)
    db.commit()
    return True


def list_logs_for_year(
    db: Session,
    user_id: int,
    activity_id: int,
    year: int,
    now_utc: datetime | None = None,
) -> dict[str, object] | None:
    activity = get_activity_for_user(db, user_id, activity_id)
    if activity is None:
        return None

    today_str = get_today_for_activity(activity, now_utc).isoformat()
    year_start = f"{year:04d}-01-01"
    year_end = f"{year:04d}-12-31"

    logs = list(
        db.scalars(
            select(ActivityLog)
            .where(
                ActivityLog.activity_id == activity.id,
                ActivityLog.user_id == user_id,
                ActivityLog.log_date >= year_start,
                ActivityLog.log_date <= year_end,
            )
            .order_by(
                ActivityLog.log_date.desc(),
                ActivityLog.log_time.desc(),
                ActivityLog.id.desc(),
            )
        ).all()
    )

    daily_counts: dict[str, int] = {}
    daily_quantities: dict[str, float] = {}
    for log in logs:
        daily_counts[log.log_date] = daily_counts.get(log.log_date, 0) + 1
        if log.quantity is not None:
            daily_quantities[log.log_date] = (
                daily_quantities.get(log.log_date, 0.0) + log.quantity
            )

    return {
        "year": year,
        "today": today_str,
        "start_date": activity.start_date,
        "time_zone": activity.time_zone,
        "logs": [serialize_log(l) for l in logs],
        "daily_counts": daily_counts,
        "daily_quantities": daily_quantities,
    }


def add_log_for_activity(
    db: Session,
    user_id: int,
    activity_id: int,
    data: ActivityLogPayload,
    now_utc: datetime | None = None,
) -> tuple[Activity | None, ActivityLog | None, str | None]:
    activity = get_activity_for_user(db, user_id, activity_id)
    if activity is None:
        return None, None, None

    today_str = get_today_for_activity(activity, now_utc).isoformat()
    if data.log_date > today_str:
        return activity, None, "Cannot log a future date."

    log = ActivityLog(
        activity_id=activity.id,
        user_id=user_id,
        log_date=data.log_date,
        log_time=data.log_time,
        note=data.note,
        quantity=data.quantity,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return activity, log, None


def update_log_for_activity(
    db: Session,
    user_id: int,
    activity_id: int,
    log_id: int,
    data: ActivityLogPayload,
    now_utc: datetime | None = None,
) -> tuple[Activity | None, ActivityLog | None, str | None]:
    activity = get_activity_for_user(db, user_id, activity_id)
    if activity is None:
        return None, None, None

    log = db.scalar(
        select(ActivityLog).where(
            ActivityLog.id == log_id,
            ActivityLog.activity_id == activity.id,
            ActivityLog.user_id == user_id,
        )
    )
    if log is None:
        return activity, None, None

    today_str = get_today_for_activity(activity, now_utc).isoformat()
    if data.log_date > today_str:
        return activity, None, "Cannot log a future date."

    log.log_date = data.log_date
    log.log_time = data.log_time
    log.note = data.note
    log.quantity = data.quantity
    db.commit()
    db.refresh(log)
    return activity, log, None


def delete_log_for_activity(
    db: Session,
    user_id: int,
    activity_id: int,
    log_id: int,
) -> tuple[Activity | None, bool]:
    activity = get_activity_for_user(db, user_id, activity_id)
    if activity is None:
        return None, False

    log = db.scalar(
        select(ActivityLog).where(
            ActivityLog.id == log_id,
            ActivityLog.activity_id == activity.id,
            ActivityLog.user_id == user_id,
        )
    )
    if log is None:
        return activity, False

    db.delete(log)
    db.commit()
    return activity, True


def compute_activity_analytics(
    db: Session,
    user_id: int,
    activity_id: int,
    range_name: str,
    now_utc: datetime | None = None,
) -> dict[str, object] | None:
    """Compute neutral, schedule-aware consistency analytics for a range."""
    activity = get_activity_for_user(db, user_id, activity_id)
    if activity is None:
        return None

    today = get_today_for_activity(activity, now_utc)
    if range_name == "week":
        start = today - timedelta(days=6)
    elif range_name == "month":
        start = today - timedelta(days=29)
    else:
        range_name = "year"
        start = today - timedelta(days=364)

    activity_start = date.fromisoformat(activity.start_date)
    effective_start = max(start, activity_start) if activity_start <= today else start

    logs = list(
        db.scalars(
            select(ActivityLog)
            .where(
                ActivityLog.activity_id == activity.id,
                ActivityLog.user_id == user_id,
                ActivityLog.log_date >= start.isoformat(),
                ActivityLog.log_date <= today.isoformat(),
            )
            .order_by(ActivityLog.log_date.asc())
        ).all()
    )

    logged_days = sorted({l.log_date for l in logs})
    logged_days_set = set(logged_days)
    total_sessions = len(logs)
    total_quantity = sum(l.quantity for l in logs if l.quantity is not None)

    expected_days = 0
    matched_days = 0
    if effective_start <= today:
        cursor = effective_start
        allowed_weekdays = (
            {int(x) for x in activity.schedule_days.split(",") if x.strip()}
            if activity.schedule_type == "weekdays" and activity.schedule_days
            else set()
        )
        while cursor <= today:
            iso = cursor.isoformat()
            if activity.schedule_type == "daily":
                expected_days += 1
                if iso in logged_days_set:
                    matched_days += 1
            elif activity.schedule_type == "weekdays":
                if cursor.isoweekday() in allowed_weekdays:
                    expected_days += 1
                    if iso in logged_days_set:
                        matched_days += 1
            cursor += timedelta(days=1)

        if activity.schedule_type == "weekly":
            target = activity.weekly_target or 1
            span_days = (today - effective_start).days + 1
            weeks = max(1, (span_days + 6) // 7)
            expected_days = weeks * target
            matched_days = min(expected_days, len(logged_days))

    consistency_ratio: float | None = None
    if activity.schedule_type != "flexible" and expected_days > 0:
        consistency_ratio = round(min(1.0, matched_days / expected_days), 4)

    average_gap_days: float | None = None
    if len(logged_days) >= 2:
        total_gap = 0
        for i in range(1, len(logged_days)):
            d1 = date.fromisoformat(logged_days[i - 1])
            d2 = date.fromisoformat(logged_days[i])
            total_gap += (d2 - d1).days
        average_gap_days = round(total_gap / (len(logged_days) - 1), 1)

    return {
        "range": range_name,
        "start_date": start.isoformat(),
        "end_date": today.isoformat(),
        "total_sessions": total_sessions,
        "active_days": len(logged_days),
        "total_quantity": round(total_quantity, 2),
        "schedule_type": activity.schedule_type,
        "expected_days": expected_days if activity.schedule_type != "flexible" else None,
        "matched_days": matched_days if activity.schedule_type != "flexible" else None,
        "consistency_ratio": consistency_ratio,
        "average_gap_days": average_gap_days,
    }


def serialize_log(log: ActivityLog) -> dict[str, object]:
    return {
        "id": log.id,
        "activity_id": log.activity_id,
        "date": log.log_date,
        "time": log.log_time,
        "note": log.note,
        "quantity": log.quantity,
        "created_at": log.created_at.isoformat(),
    }


def serialize_activity(
    activity: Activity, summary: dict[str, object] | None = None
) -> dict[str, object]:
    info = summary or {
        "latest_log_date": None,
        "total_logs": 0,
        "total_quantity": 0.0,
    }
    return {
        "id": activity.id,
        "title": activity.title,
        "category": activity.category,
        "description": activity.description,
        "unit": activity.unit,
        "start_date": activity.start_date,
        "time_zone": activity.time_zone,
        "schedule_type": activity.schedule_type,
        "schedule_days": (
            [int(x) for x in activity.schedule_days.split(",") if x.strip()]
            if activity.schedule_days
            else []
        ),
        "weekly_target": activity.weekly_target,
        "remind_after_days": activity.remind_after_days,
        "latest_log_date": info["latest_log_date"],
        "total_logs": info["total_logs"],
        "total_quantity": round(float(info["total_quantity"]), 2),  # type: ignore[arg-type]
        "created_at": activity.created_at.isoformat(),
        "updated_at": activity.updated_at.isoformat(),
    }
