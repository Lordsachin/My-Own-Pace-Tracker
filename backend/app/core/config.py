import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class Settings:
    database_url: str
    secret_key: str
    cookie_secure: bool
    session_cookie_name: str = "ts_session"
    session_max_age_days: int = 30


def load_settings() -> Settings:
    database_url = os.getenv("DATABASE_URL", "sqlite:///time_since_dev.db")
    secret_key = os.getenv("SECRET_KEY", "dev-only-change-me")
    cookie_secure_raw = os.getenv("COOKIE_SECURE", "").strip().lower()

    if cookie_secure_raw in {"true", "1", "yes"}:
        cookie_secure = True
    elif cookie_secure_raw in {"false", "0", "no"}:
        cookie_secure = False
    else:
        cookie_secure = os.getenv("FLASK_ENV") == "production"

    return Settings(
        database_url=database_url,
        secret_key=secret_key,
        cookie_secure=cookie_secure,
    )
