from flask import Flask

from app.activities.routes import activities_bp
from app.auth.routes import auth_bp
from app.core.config import Settings, load_settings
from app.core.db import init_db
from app.events.routes import events_bp
from app.health.routes import health_bp


def create_app(test_settings: Settings | None = None) -> Flask:
    """Create and configure the Flask application instance."""
    settings = test_settings or load_settings()

    app = Flask(__name__)
    app.config["SECRET_KEY"] = settings.secret_key
    app.extensions["settings"] = settings

    init_db(app, settings.database_url)

    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(activities_bp, url_prefix="/api/activities")
    app.register_blueprint(events_bp, url_prefix="/api/events")

    return app
