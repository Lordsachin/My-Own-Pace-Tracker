from datetime import datetime, timezone

from flask import Flask
from flask.testing import FlaskClient

from app import create_app
from app.activities.schemas import parse_activity_log_payload
from app.activities.service import add_log_for_activity, compute_activity_analytics
from app.core.config import Settings


def make_app() -> Flask:
    app = create_app(
        Settings(
            database_url="sqlite:///:memory:",
            secret_key="test-secret-key",
            cookie_secure=False,
        )
    )
    app.config.update({"TESTING": True})
    return app


def register(client: FlaskClient, email: str) -> int:
    res = client.post(
        "/api/auth/register",
        json={"email": email, "password": "password123"},
    )
    assert res.status_code == 201
    return int(res.get_json()["user"]["id"])


def test_activities_require_auth() -> None:
    client = make_app().test_client()
    assert client.get("/api/activities").status_code == 401
    assert client.post("/api/activities", json={}).status_code == 401


def test_activity_crud_multi_logs_edit_delete_and_isolation() -> None:
    app = make_app()
    alice = app.test_client()
    bob = app.test_client()

    register(alice, "alice@example.com")
    register(bob, "bob@example.com")

    created = alice.post(
        "/api/activities",
        json={
            "title": "DSA Practice",
            "category": "Study",
            "description": "Trees and graphs",
            "unit": "minutes",
            "start_date": "2026-01-01",
            "time_zone": "Asia/Kolkata",
            "schedule_type": "weekdays",
            "schedule_days": [1, 3, 5],
            "remind_after_days": None,
        },
    )
    assert created.status_code == 201
    activity = created.get_json()["activity"]
    aid = activity["id"]
    assert activity["schedule_days"] == [1, 3, 5]
    assert activity["remind_after_days"] is None

    # Bob cannot read, edit, delete, or log Alice's activity
    assert bob.get("/api/activities").get_json()["activities"] == []
    assert bob.delete(f"/api/activities/{aid}").status_code == 404
    assert bob.get(f"/api/activities/{aid}/logs?year=2026").status_code == 404
    assert (
        bob.post(
            f"/api/activities/{aid}/logs",
            json={"date": "2026-01-05"},
        ).status_code
        == 404
    )

    # Alice logs TWO sessions on the same day
    l1 = alice.post(
        f"/api/activities/{aid}/logs",
        json={"date": "2026-01-05", "time": "08:00", "note": "Morning", "quantity": 30},
    )
    l2 = alice.post(
        f"/api/activities/{aid}/logs",
        json={"date": "2026-01-05", "time": "20:00", "note": "Evening", "quantity": 45},
    )
    assert l1.status_code == 201
    assert l2.status_code == 201
    log1_id = l1.get_json()["log"]["id"]
    assert l2.get_json()["activity"]["total_logs"] == 2
    assert l2.get_json()["activity"]["total_quantity"] == 75.0

    # Edit individual log
    edited = alice.put(
        f"/api/activities/{aid}/logs/{log1_id}",
        json={"date": "2026-01-05", "time": "08:30", "note": "Updated", "quantity": 40},
    )
    assert edited.status_code == 200
    assert edited.get_json()["log"]["note"] == "Updated"
    assert edited.get_json()["activity"]["total_quantity"] == 85.0

    # Check logs & daily totals
    hist = alice.get(f"/api/activities/{aid}/logs?year=2026")
    assert hist.status_code == 200
    hdata = hist.get_json()
    assert hdata["daily_counts"]["2026-01-05"] == 2
    assert hdata["daily_quantities"]["2026-01-05"] == 85.0

    # Delete individual log
    removed = alice.delete(f"/api/activities/{aid}/logs/{log1_id}")
    assert removed.status_code == 200
    assert removed.get_json()["activity"]["total_logs"] == 1
    assert removed.get_json()["activity"]["total_quantity"] == 45.0


def test_schedule_analytics_and_future_date_timezone() -> None:
    app = make_app()
    client = app.test_client()
    user_id = register(client, "stats@example.com")

    aid = client.post(
        "/api/activities",
        json={
            "title": "Gym",
            "start_date": "2026-06-01",
            "time_zone": "America/New_York",
            "schedule_type": "weekdays",
            "schedule_days": [1, 3, 5],
        },
    ).get_json()["activity"]["id"]

    # 2026-06-08 02:00 UTC is Sunday 2026-06-07 in New York.
    now_utc = datetime(2026, 6, 8, 2, 0, tzinfo=timezone.utc)
    with app.app_context():
        session_factory = app.extensions["db_session_factory"]
        with session_factory() as db:
            # Future date rejected
            bad_payload, _ = parse_activity_log_payload({"date": "2026-06-08"})
            assert bad_payload is not None
            _, _, err = add_log_for_activity(db, user_id, aid, bad_payload, now_utc=now_utc)
            assert err == "Cannot log a future date."

            # Log Mon (Jun 1) and Wed (Jun 3); Fri (Jun 5) unlogged -> 2/3 expected weekdays
            for d in ["2026-06-01", "2026-06-03"]:
                p, _ = parse_activity_log_payload({"date": d, "quantity": 60})
                assert p is not None
                add_log_for_activity(db, user_id, aid, p, now_utc=now_utc)

            analytics = compute_activity_analytics(db, user_id, aid, "week", now_utc=now_utc)
            assert analytics is not None
            assert analytics["total_sessions"] == 2
            assert analytics["active_days"] == 2
            assert analytics["expected_days"] == 3
            assert analytics["matched_days"] == 2
            assert analytics["consistency_ratio"] == round(2 / 3, 4)
            assert analytics["average_gap_days"] == 2.0
