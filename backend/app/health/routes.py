from flask import Blueprint, Response, jsonify

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health_check() -> tuple[Response, int]:
    """Return a simple status payload confirming the API is reachable."""
    return jsonify({"status": "ok"}), 200
