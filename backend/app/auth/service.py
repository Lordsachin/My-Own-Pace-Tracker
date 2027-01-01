import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session
from werkzeug.security import check_password_hash, generate_password_hash

from app.models.session import UserSession
from app.models.user import User


def hash_session_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def register_user(db: Session, email: str, password: str) -> tuple[User | None, str | None]:
    existing = db.scalar(select(User).where(User.email == email))
    if existing is not None:
        return None, "An account with this email already exists."

    user = User(
        email=email,
        password_hash=generate_password_hash(password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user, None


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    user = db.scalar(select(User).where(User.email == email))
    if user is None:
        return None

    if not check_password_hash(user.password_hash, password):
        return None

    return user


def create_session(db: Session, user_id: int, max_age_days: int) -> str:
    raw_token = secrets.token_urlsafe(32)
    token_hash = hash_session_token(raw_token)
    expires_at = datetime.now(timezone.utc) + timedelta(days=max_age_days)

    db_session = UserSession(
        id=token_hash,
        user_id=user_id,
        expires_at=expires_at,
    )
    db.add(db_session)
    db.commit()
    return raw_token


def get_user_by_token(db: Session, raw_token: str) -> User | None:
    token_hash = hash_session_token(raw_token)
    db_session = db.get(UserSession, token_hash)
    if db_session is None:
        return None

    expires_at = db_session.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= datetime.now(timezone.utc):
        db.delete(db_session)
        db.commit()
        return None

    return db.get(User, db_session.user_id)


def delete_session(db: Session, raw_token: str) -> None:
    token_hash = hash_session_token(raw_token)
    db_session = db.get(UserSession, token_hash)
    if db_session is not None:
        db.delete(db_session)
        db.commit()
