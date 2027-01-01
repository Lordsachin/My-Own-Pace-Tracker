from flask.testing import FlaskClient

from app import create_app
from app.core.config import Settings


def make_test_client() -> FlaskClient:
    app = create_app(
        Settings(
            database_url="sqlite:///:memory:",
            secret_key="test-secret-key",
            cookie_secure=False,
        )
    )
    app.config.update({"TESTING": True})
    return app.test_client()


def test_register_me_logout_login_flow() -> None:
    client = make_test_client()

    # Initially unauthenticated
    res = client.get("/api/auth/me")
    assert res.status_code == 401

    # Register
    res = client.post(
        "/api/auth/register",
        json={"email": "student@example.com", "password": "password123"},
    )
    assert res.status_code == 201
    assert res.get_json()["user"]["email"] == "student@example.com"

    # Session cookie works for /api/auth/me
    res = client.get("/api/auth/me")
    assert res.status_code == 200
    assert res.get_json()["user"]["email"] == "student@example.com"

    # Logout clears session
    res = client.post("/api/auth/logout")
    assert res.status_code == 200

    res = client.get("/api/auth/me")
    assert res.status_code == 401

    # Wrong password rejected
    res = client.post(
        "/api/auth/login",
        json={"email": "student@example.com", "password": "wrongpassword"},
    )
    assert res.status_code == 401

    # Correct login succeeds
    res = client.post(
        "/api/auth/login",
        json={"email": "student@example.com", "password": "password123"},
    )
    assert res.status_code == 200
    assert res.get_json()["user"]["email"] == "student@example.com"


def test_duplicate_email_rejected() -> None:
    client = make_test_client()

    payload = {"email": "dup@example.com", "password": "password123"}
    assert client.post("/api/auth/register", json=payload).status_code == 201
    assert client.post("/api/auth/register", json=payload).status_code == 409
