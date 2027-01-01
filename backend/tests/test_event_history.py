from datetime import datetime, timezone

from flask import Flask
from flask.testing import FlaskClient

from app import create_app
from app.core.config import Settings
from app.events.service import add_reset_on_date, get_event_history_for_year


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


def test_history_add_remove_and_user_isolation() -> None:
    app = make_app()
    alice = app.test_client()
    bob = app.test_client()

    register(alice, "alice@example.com")
    register(bob, "bob@example.com")

    event_id = alice.post(
        "/api/events",
        json={
            "title": "Run",
            "date": "2024-02-01",
            "time_zone": "UTC",
            "remind_after_days": 3,
        },
    ).get_json()["event"]["id"]

    # Bob cannot read, add, or delete Alice's history
    assert bob.get(f"/api/events/{event_id}/history?year=2024").status_code == 404
    assert (
        bob.post(
            f"/api/events/{event_id}/resets",
            json={"date": "2024-02-10"},
        ).status_code
        == 404
    )
    assert bob.delete(f"/api/events/{event_id}/resets/2024-02-10").status_code == 404

    # Alice adds a leap-day log and a second log
    assert (
        alice.post(
            f"/api/events/{event_id}/resets",
            json={"date": "2024-02-29"},
        ).status_code
        == 200
    )
    dup = alice.post(
        f"/api/events/{event_id}/resets",
        json={"date": "2024-02-29"},
    )
    assert dup.status_code == 200
    assert dup.get_json()["duplicate"] is True

    add2 = alice.post(
        f"/api/events/{event_id}/resets",
        json={"date": "2024-03-05"},
    )
    assert add2.status_code == 200
    assert add2.get_json()["event"]["latest_reset_date"] == "2024-03-05"

    # Fetch history for 2024
    history = alice.get(f"/api/events/{event_id}/history?year=2024")
    assert history.status_code == 200
    data = history.get_json()
    assert data["original_date"] == "2024-02-01"
    assert data["reset_dates"] == ["2024-02-29", "2024-03-05"]

    # Remove the March 5 log -> latest_reset_date rolls back to 2024-02-29
    removed = alice.delete(f"/api/events/{event_id}/resets/2024-03-05")
    assert removed.status_code == 200
    assert removed.get_json()["removed"] is True
    assert removed.get_json()["event"]["latest_reset_date"] == "2024-02-29"

    # Deleting the original date has no reset row to remove and keeps original_date intact
    rm_orig = alice.delete(f"/api/events/{event_id}/resets/2024-02-01")
    assert rm_orig.status_code == 200
    assert rm_orig.get_json()["removed"] is False
    assert rm_orig.get_json()["event"]["date"] == "2024-02-01"


def test_history_rejects_future_dates_in_event_time_zone() -> None:
    app = make_app()
    client = app.test_client()
    user_id = register(client, "tz@example.com")

    ny_id = client.post(
        "/api/events",
        json={"title": "NY", "date": "2026-01-01", "time_zone": "America/New_York"},
    ).get_json()["event"]["id"]
    ist_id = client.post(
        "/api/events",
        json={"title": "IST", "date": "2026-01-01", "time_zone": "Asia/Kolkata"},
    ).get_json()["event"]["id"]

    # 2026-06-01 02:00 UTC is 2026-05-31 in New York, 2026-06-01 in Kolkata
    instant = datetime(2026, 6, 1, 2, 0, tzinfo=timezone.utc)
    with app.app_context():
        session_factory = app.extensions["db_session_factory"]
        with session_factory() as db:
            _, ny_err, _ = add_reset_on_date(db, user_id, ny_id, "2026-06-01", now_utc=instant)
            assert ny_err == "Cannot log a future date."

            _, ist_err, _ = add_reset_on_date(db, user_id, ist_id, "2026-06-01", now_utc=instant)
            assert ist_err is None

            ny_hist = get_event_history_for_year(db, user_id, ny_id, 2026, now_utc=instant)
            ist_hist = get_event_history_for_year(db, user_id, ist_id, 2026, now_utc=instant)
            assert ny_hist is not None and ny_hist["today"] == "2026-05-31"
            assert ist_hist is not None and ist_hist["today"] == "2026-06-01"
