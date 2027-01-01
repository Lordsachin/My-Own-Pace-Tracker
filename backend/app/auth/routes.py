from flask import Blueprint, Response, current_app, jsonify, request

from app.auth.schemas import parse_credentials
from app.auth.service import (
    authenticate_user,
    create_session,
    delete_session,
    get_user_by_token,
    register_user,
)
from app.core.config import Settings
from app.core.db import get_db
from app.models.user import User

auth_bp = Blueprint("auth", __name__)


def _serialize_user(user: User) -> dict[str, object]:
    return {
        "id": user.id,
        "email": user.email,
        "created_at": user.created_at.isoformat(),
    }


def _set_session_cookie(response: Response, raw_token: str, settings: Settings) -> None:
    response.set_cookie(
        key=settings.session_cookie_name,
        value=raw_token,
        max_age=settings.session_max_age_days * 24 * 60 * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="Lax",
        path="/",
    )


def _clear_session_cookie(response: Response, settings: Settings) -> None:
    response.delete_cookie(
        key=settings.session_cookie_name,
        path="/",
        httponly=True,
        secure=settings.cookie_secure,
        samesite="Lax",
    )


@auth_bp.post("/register")
def register() -> tuple[Response, int]:
    credentials, error = parse_credentials(
        request.get_json(silent=True),
        require_min_password=True,
    )
    if error is not None or credentials is None:
        return jsonify({"error": error}), 400

    db = get_db()
    user, reg_error = register_user(db, credentials.email, credentials.password)
    if reg_error is not None or user is None:
        return jsonify({"error": reg_error}), 409

    settings: Settings = current_app.extensions["settings"]
    raw_token = create_session(db, user.id, settings.session_max_age_days)

    response = jsonify({"user": _serialize_user(user)})
    _set_session_cookie(response, raw_token, settings)
    return response, 201


@auth_bp.post("/login")
def login() -> tuple[Response, int]:
    credentials, error = parse_credentials(
        request.get_json(silent=True),
        require_min_password=False,
    )
    if error is not None or credentials is None:
        return jsonify({"error": error}), 400

    db = get_db()
    user = authenticate_user(db, credentials.email, credentials.password)
    if user is None:
        return jsonify({"error": "Invalid email or password."}), 401

    settings: Settings = current_app.extensions["settings"]
    raw_token = create_session(db, user.id, settings.session_max_age_days)

    response = jsonify({"user": _serialize_user(user)})
    _set_session_cookie(response, raw_token, settings)
    return response, 200


@auth_bp.post("/logout")
def logout() -> tuple[Response, int]:
    settings: Settings = current_app.extensions["settings"]
    raw_token = request.cookies.get(settings.session_cookie_name)

    if raw_token:
        db = get_db()
        delete_session(db, raw_token)

    response = jsonify({"status": "ok"})
    _clear_session_cookie(response, settings)
    return response, 200


@auth_bp.get("/me")
def me() -> tuple[Response, int]:
    settings: Settings = current_app.extensions["settings"]
    raw_token = request.cookies.get(settings.session_cookie_name)
    if not raw_token:
        return jsonify({"error": "Not authenticated."}), 401

    db = get_db()
    user = get_user_by_token(db, raw_token)
    if user is None:
        return jsonify({"error": "Not authenticated."}), 401

    return jsonify({"user": _serialize_user(user)}), 200
