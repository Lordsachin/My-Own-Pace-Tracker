from flask import Flask
from flask.testing import FlaskClient

from app import create_app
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


def register(client: FlaskClient, email: str) -> None:
    res = client.post(
        "/api/auth/register",
        json={"email": email, "password": "password123"},
    )
    assert res.status_code == 201


def test_events_require_authentication() -> None:
    client = make_app().test_client()
    assert client.get("/api/events").status_code == 401
    assert client.post("/api/events", json={}).status_code == 401


def test_event_crud_and_user_isolation() -> None:
    app = make_app()
    alice = app.test_client()
    bob = app.test_client()

    register(alice, "alice@example.com")
    register(bob, "bob@example.com")

    # Alice creates an event
    res = alice.post(
        "/api/events",
        json={
            "title": "Started college",
            "date": "2024-08-01",
            "time": "09:00",
            "time_zone": "Asia/Kolkata",
        },
    )
    assert res.status_code == 201
    event_id = res.get_json()["event"]["id"]

    # Alice sees it
    res = alice.get("/api/events")
    assert res.status_code == 200
    assert len(res.get_json()["events"]) == 1

    # Bob cannot see, update, or delete Alice's event
    assert bob.get("/api/events").get_json()["events"] == []
    assert (
        bob.put(
            f"/api/events/{event_id}",
            json={
                "title": "Hijacked",
                "date": "2024-08-01",
                "time_zone": "UTC",
            },
        ).status_code
        == 404
    )
    assert bob.delete(f"/api/events/{event_id}").status_code == 404

    # Alice updates her event
    res = alice.put(
        f"/api/events/{event_id}",
        json={
            "title": "Started B.Tech",
            "date": "2024-08-01",
            "time": "09:30",
            "time_zone": "Asia/Kolkata",
        },
    )
    assert res.status_code == 200
    assert res.get_json()["event"]["title"] == "Started B.Tech"
    assert res.get_json()["event"]["time"] == "09:30"

    # Alice deletes her event
    assert alice.delete(f"/api/events/{event_id}").status_code == 200
    assert alice.get("/api/events").get_json()["events"] == []


def test_event_validation_errors() -> None:
    client = make_app().test_client()
    register(client, "val@example.com")

    res = client.post(
        "/api/events",
        json={"title": "", "date": "2024-08-01", "time_zone": "UTC"},
    )
    assert res.status_code == 400

    res = client.post(
        "/api/events",
        json={"title": "Bad tz", "date": "2024-08-01", "time_zone": "Mars/Base"},
    )
    assert res.status_code == 400
