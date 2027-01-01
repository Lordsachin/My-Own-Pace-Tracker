from flask import Flask, current_app, g
from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""


def init_engine(database_url: str) -> Engine:
    connect_args: dict[str, object] = {}
    if database_url.startswith("sqlite"):
        connect_args["check_same_thread"] = False

    return create_engine(
        database_url,
        future=True,
        pool_pre_ping=True,
        connect_args=connect_args,
    )


def init_db(app: Flask, database_url: str) -> None:
    engine = init_engine(database_url)
    session_factory = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False,
        expire_on_commit=False,
    )

    app.extensions["db_engine"] = engine
    app.extensions["db_session_factory"] = session_factory

    # Import models so SQLAlchemy registers all tables on Base.metadata
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)

    @app.teardown_appcontext
    def close_db_session(_exception: BaseException | None) -> None:
        db_session: Session | None = g.pop("db_session", None)
        if db_session is not None:
            db_session.close()


def get_db() -> Session:
    """Return the per-request SQLAlchemy Session, creating it if needed."""
    if "db_session" not in g:
        session_factory: sessionmaker[Session] = current_app.extensions[
            "db_session_factory"
        ]
        g.db_session = session_factory()
    return g.db_session
