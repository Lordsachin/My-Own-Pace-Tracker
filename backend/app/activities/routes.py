from flask import Blueprint, Response, current_app, jsonify, request

from app.activities.schemas import parse_activity_log_payload, parse_activity_payload
from app.activities.service import (
    add_log_for_activity,
    compute_activity_analytics,
    create_activity_for_user,
    delete_activity_for_user,
    delete_log_for_activity,
    get_activity_summaries,
    list_activities_for_user,
    list_logs_for_year,
    serialize_activity,
    serialize_log,
    update_activity_for_user,
    update_log_for_activity,
)
from app.auth.service import get_user_by_token
from app.core.config import Settings
from app.core.db import get_db
from app.models.user import User

activities_bp = Blueprint("activities", __name__)


def _require_user() -> User | None:
    settings: Settings = current_app.extensions["settings"]
    raw_token = request.cookies.get(settings.session_cookie_name)
    if not raw_token:
        return None
    return get_user_by_token(get_db(), raw_token)


@activities_bp.get("")
def list_activities() -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    db = get_db()
    activities = list_activities_for_user(db, user.id)
    summaries = get_activity_summaries(db, user.id, [a.id for a in activities])
    return (
        jsonify(
            {
                "activities": [
                    serialize_activity(a, summaries.get(a.id)) for a in activities
                ]
            }
        ),
        200,
    )


@activities_bp.post("")
def create_activity() -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    data, error = parse_activity_payload(request.get_json(silent=True))
    if error is not None or data is None:
        return jsonify({"error": error}), 400

    activity = create_activity_for_user(get_db(), user.id, data)
    return jsonify({"activity": serialize_activity(activity)}), 201


@activities_bp.put("/<int:activity_id>")
def update_activity(activity_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    data, error = parse_activity_payload(request.get_json(silent=True))
    if error is not None or data is None:
        return jsonify({"error": error}), 400

    db = get_db()
    activity = update_activity_for_user(db, user.id, activity_id, data)
    if activity is None:
        return jsonify({"error": "Activity not found."}), 404

    summary = get_activity_summaries(db, user.id, [activity.id]).get(activity.id)
    return jsonify({"activity": serialize_activity(activity, summary)}), 200


@activities_bp.delete("/<int:activity_id>")
def delete_activity(activity_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    deleted = delete_activity_for_user(get_db(), user.id, activity_id)
    if not deleted:
        return jsonify({"error": "Activity not found."}), 404

    return jsonify({"status": "deleted"}), 200


@activities_bp.get("/<int:activity_id>/logs")
def get_activity_logs(activity_id: int) -> tuple[Response, int]:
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

    result = list_logs_for_year(get_db(), user.id, activity_id, year)
    if result is None:
        return jsonify({"error": "Activity not found."}), 404

    return jsonify(result), 200


@activities_bp.post("/<int:activity_id>/logs")
def create_activity_log(activity_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    data, error = parse_activity_log_payload(request.get_json(silent=True))
    if error is not None or data is None:
        return jsonify({"error": error}), 400

    db = get_db()
    activity, log, biz_error = add_log_for_activity(db, user.id, activity_id, data)
    if activity is None:
        return jsonify({"error": "Activity not found."}), 404
    if biz_error is not None or log is None:
        return jsonify({"error": biz_error}), 400

    summary = get_activity_summaries(db, user.id, [activity.id]).get(activity.id)
    return (
        jsonify(
            {
                "log": serialize_log(log),
                "activity": serialize_activity(activity, summary),
            }
        ),
        201,
    )


@activities_bp.put("/<int:activity_id>/logs/<int:log_id>")
def edit_activity_log(activity_id: int, log_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    data, error = parse_activity_log_payload(request.get_json(silent=True))
    if error is not None or data is None:
        return jsonify({"error": error}), 400

    db = get_db()
    activity, log, biz_error = update_log_for_activity(
        db, user.id, activity_id, log_id, data
    )
    if activity is None:
        return jsonify({"error": "Activity not found."}), 404
    if biz_error is not None:
        return jsonify({"error": biz_error}), 400
    if log is None:
        return jsonify({"error": "Log not found."}), 404

    summary = get_activity_summaries(db, user.id, [activity.id]).get(activity.id)
    return (
        jsonify(
            {
                "log": serialize_log(log),
                "activity": serialize_activity(activity, summary),
            }
        ),
        200,
    )


@activities_bp.delete("/<int:activity_id>/logs/<int:log_id>")
def remove_activity_log(activity_id: int, log_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    db = get_db()
    activity, deleted = delete_log_for_activity(db, user.id, activity_id, log_id)
    if activity is None:
        return jsonify({"error": "Activity not found."}), 404
    if not deleted:
        return jsonify({"error": "Log not found."}), 404

    summary = get_activity_summaries(db, user.id, [activity.id]).get(activity.id)
    return (
        jsonify(
            {
                "status": "deleted",
                "activity": serialize_activity(activity, summary),
            }
        ),
        200,
    )


@activities_bp.get("/<int:activity_id>/analytics")
def get_activity_analytics(activity_id: int) -> tuple[Response, int]:
    user = _require_user()
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    range_name = request.args.get("range", "month")
    if range_name not in {"week", "month", "year"}:
        return jsonify({"error": "Range must be week, month, or year."}), 400

    analytics = compute_activity_analytics(get_db(), user.id, activity_id, range_name)
    if analytics is None:
        return jsonify({"error": "Activity not found."}), 404

    return jsonify(analytics), 200
