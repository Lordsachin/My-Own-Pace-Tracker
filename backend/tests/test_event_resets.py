from datetime import datetime, timezone

from flask import Flask
from flask.testing import FlaskClient
from sqlalchemy import select

from app import create_app
from app.core.config import Settings
from app.events.service import get_latest_reset_date_for_event, reset_event_today
from app.models.event_reset import EventReset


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


def test_remind_after_days_validation() -> None:
    client = make_app().test_client()
    register(client, "val@example.com")

    for bad in [0, -5, 1.5, "10", True]:
        res = client.post(
            "/api/events",
            json={
                "title": "Water plants",
                "date": "2026-01-01",
                "time_zone": "UTC",
                "remind_after_days": bad,
            },
        )
        assert res.status_code == 400

    res = client.post(
        "/api/events",
        json={
            "title": "Water plants",
            "date": "2026-01-01",
            "time_zone": "UTC",
            "remind_after_days": 7,
        },
    )
    assert res.status_code == 201
    assert res.get_json()["event"]["remind_after_days"] == 7


def test_reset_duplicate_undo_and_access_control() -> None:
    app = make_app()
    alice = app.test_client()
    bob = app.test_client()

    register(alice, "alice@example.com")
    register(bob, "bob@example.com")

    res = alice.post(
        "/api/events",
        json={
            "title": "Call mom",
            "date": "2026-01-01",
            "time_zone": "UTC",
            "remind_after_days": 7,
        },
    )
    assert res.status_code == 201
    event_id = res.get_json()["event"]["id"]

    # Bob cannot reset or undo Alice's event
    assert bob.post(f"/api/events/{event_id}/reset").status_code == 404
    assert bob.delete(f"/api/events/{event_id}/reset/latest").status_code == 404

    # First tap creates a reset
    first = alice.post(f"/api/events/{event_id}/reset")
    assert first.status_code == 200
    assert first.get_json()["duplicate"] is False
    reset_date = first.get_json()["event"]["latest_reset_date"]
    assert reset_date is not None

    # Second tap on the same day is ignored
    second = alice.post(f"/api/events/{event_id}/reset")
    assert second.status_code == 200
    assert second.get_json()["duplicate"] is True
    assert second.get_json()["event"]["latest_reset_date"] == reset_date

    # Confirm only 1 row exists in event_resets
    with app.app_context():
        session_factory = app.extensions["db_session_factory"]
        with session_factory() as db:
            rows = list(
                db.scalars(
                    select(EventReset).where(EventReset.event_id == event_id)
                ).all()
            )
            assert len(rows) == 1

    # Undo removes the reset
    undone = alice.delete(f"/api/events/{event_id}/reset/latest")
    assert undone.status_code == 200
    assert undone.get_json()["undone"] is True
    assert undone.get_json()["event"]["latest_reset_date"] is None


def test_reset_uses_event_time_zone_for_today() -> None:
    app = make_app()
    client = app.test_client()
    user_id = register(client, "tz@example.com")

    ny_id = client.post(
        "/api/events",
        json={
            "title": "NY habit",
            "date": "2026-01-01",
            "time_zone": "America/New_York",
        },
    ).get_json()["event"]["id"]
    ist_id = client.post(
        "/api/events",
        json={
            "title": "IST habit",
            "date": "2026-01-01",
            "time_zone": "Asia/Kolkata",
        },
    ).get_json()["event"]["id"]

    # 2026-06-01 02:00 UTC is 2026-05-31 in New York, 2026-06-01 in Kolkata
    instant = datetime(2026, 6, 1, 2, 0, tzinfo=timezone.utc)
    with app.app_context():
        session_factory = app.extensions["db_session_factory"]
        with session_factory() as db:
            reset_event_today(db, user_id, ny_id, now_utc=instant)
            reset_event_today(db, user_id, ist_id, now_utc=instant)

            assert get_latest_reset_date_for_event(db, user_id, ny_id) == "2026-05-31"
            assert get_latest_reset_date_for_event(db, user_id, ist_id) == "2026-06-01"
