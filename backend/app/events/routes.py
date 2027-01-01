from datetime import date

from flask import Blueprint, Response, current_app, jsonify, request

from app.auth.service import get_user_by_token
from app.core.config import Settings
from app.core.db import get_db
from app.events.schemas import parse_event_payload
from app.events.service import (
    add_reset_on_date,
    create_event_for_user,
    delete_event_for_user,
    get_event_history_for_year,
    get_latest_reset_date_for_event,
    get_latest_reset_dates,
    list_events_for_user,
    remove_reset_on_date,
    reset_event_today,
    undo_latest_reset,
    update_event_for_user,
)
from app.models.event import Event
from app.models.user import User

events_bp = Blueprint("events", __name__)


def _serialize_event(
    event: Event, latest_reset_date: str | None = None
) -> dict[str, object]:
    return {
        "id": event.id,
        "title": event.title,
        "date": event.event_date,
        "time": event.event_time,
        "time_zone": event.time_zone,
        "remind_after_days": event.remind_after_days,
        "latest_reset_date": latest_reset_date,
        "created_at": event.created_at.isoformat(),
        "updated_at": event.updated_at.isoformat(),
    }


def _require_user() -> User | None:
    settings: Settings = current_app.extensions["settings"]
    raw_token = request.cookies.get(settings.session_cookie_name)
    if not raw_token:
        return None
    return get_user_by_token(get_db(), raw_token)


@events_bp.get("")
def list_events() -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    db = get_db()
    events = list_events_for_user(db, user.id)
    latest_map = get_latest_reset_dates(db, user.id, [e.id for e in events])
    return (
        jsonify(
            {"events": [_serialize_event(e, latest_map.get(e.id)) for e in events]}
        ),
        200,
    )


@events_bp.post("")
def create_event() -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    data, error = parse_event_payload(request.get_json(silent=True))
    if error is not None or data is None:
        return jsonify({"error": error}), 400

    event = create_event_for_user(get_db(), user.id, data)
    return jsonify({"event": _serialize_event(event, None)}), 201


@events_bp.put("/<int:event_id>")
def update_event(event_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    data, error = parse_event_payload(request.get_json(silent=True))
    if error is not None or data is None:
        return jsonify({"error": error}), 400

    db = get_db()
    event = update_event_for_user(db, user.id, event_id, data)
    if event is None:
        return jsonify({"error": "Event not found."}), 404

    latest = get_latest_reset_date_for_event(db, user.id, event.id)
    return jsonify({"event": _serialize_event(event, latest)}), 200


@events_bp.delete("/<int:event_id>")
def delete_event(event_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    deleted = delete_event_for_user(get_db(), user.id, event_id)
    if not deleted:
        return jsonify({"error": "Event not found."}), 404

    return jsonify({"status": "deleted"}), 200


@events_bp.post("/<int:event_id>/reset")
def reset_event(event_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    db = get_db()
    event, duplicate = reset_event_today(db, user.id, event_id)
    if event is None:
        return jsonify({"error": "Event not found."}), 404

    latest = get_latest_reset_date_for_event(db, user.id, event.id)
    return (
        jsonify(
            {
                "event": _serialize_event(event, latest),
                "duplicate": duplicate,
            }
        ),
        200,
    )


@events_bp.delete("/<int:event_id>/reset/latest")
def undo_reset(event_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    db = get_db()
    event, undone = undo_latest_reset(db, user.id, event_id)
    if event is None:
        return jsonify({"error": "Event not found."}), 404

    latest = get_latest_reset_date_for_event(db, user.id, event.id)
    return (
        jsonify(
            {
                "event": _serialize_event(event, latest),
                "undone": undone,
            }
        ),
        200,
    )


@events_bp.get("/<int:event_id>/history")
def get_event_history(event_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    raw_year = request.args.get("year")
    if raw_year is None:
        return jsonify({"error": "Query parameter 'year' is required."}), 400
    try:
        year = int(raw_year)
    except ValueError:
        return jsonify({"error": "Year must be a valid integer."}), 400
    if year < 1900 or year > 2100:
        return jsonify({"error": "Year must be between 1900 and 2100."}), 400

    history = get_event_history_for_year(get_db(), user.id, event_id, year)
    if history is None:
        return jsonify({"error": "Event not found."}), 404

    return jsonify(history), 200


@events_bp.post("/<int:event_id>/resets")
def add_event_reset(event_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not isinstance(payload.get("date"), str):
        return jsonify({"error": "A valid YYYY-MM-DD 'date' is required."}), 400

    date_str = payload["date"].strip()
    try:
        date.fromisoformat(date_str)
    except ValueError:
        return jsonify({"error": "Date must be in YYYY-MM-DD format."}), 400

    db = get_db()
    event, error, duplicate = add_reset_on_date(db, user.id, event_id, date_str)
    if event is None:
        return jsonify({"error": "Event not found."}), 404
    if error is not None:
        return jsonify({"error": error}), 400

    latest = get_latest_reset_date_for_event(db, user.id, event.id)
    return (
        jsonify(
            {
                "event": _serialize_event(event, latest),
                "date": date_str,
                "duplicate": duplicate,
            }
        ),
        200,
    )


@events_bp.delete("/<int:event_id>/resets/<date_str>")
def remove_event_reset(event_id: int, date_str: str) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    try:
        date.fromisoformat(date_str)
    except ValueError:
        return jsonify({"error": "Date must be in YYYY-MM-DD format."}), 400

    db = get_db()
    event, removed = remove_reset_on_date(db, user.id, event_id, date_str)
    if event is None:
        return jsonify({"error": "Event not found."}), 404

    latest = get_latest_reset_date_for_event(db, user.id, event.id)
    return (
        jsonify(
            {
                "event": _serialize_event(event, latest),
                "date": date_str,
                "removed": removed,
            }
        ),
        200,
    )
