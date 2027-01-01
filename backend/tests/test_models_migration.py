from sqlalchemy import select

from app import create_app
from app.core.config import Settings
from app.models import Activity, ActivityLog, User, UserSession


def test_activities_allow_multiple_logs_per_day_and_keep_auth_tables() -> None:
    app = create_app(
        Settings(
            database_url="sqlite:///:memory:",
            secret_key="test-secret-key",
            cookie_secure=False,
        )
    )

    with app.app_context():
        session_factory = app.extensions["db_session_factory"]
        with session_factory() as db:
            user = User(email="journal@example.com", password_hash="hashed")
            db.add(user)
            db.commit()
            db.refresh(user)

            activity = Activity(
                user_id=user.id,
                title="Reading",
                category="Learning",
                description="Evening fiction or non-fiction",
                unit="pages",
                start_date="2027-01-01",
                time_zone="Asia/Kolkata",
                schedule_type="weekdays",
                schedule_days="1,3,5",
                remind_after_days=None,
            )
            db.add(activity)
            db.commit()
            db.refresh(activity)

            # Two logs on the exact same date must both succeed.
            log1 = ActivityLog(
                activity_id=activity.id,
                user_id=user.id,
                log_date="2027-01-01",
                log_time="08:00",
                note="Morning chapter",
                quantity=20.0,
            )
            log2 = ActivityLog(
                activity_id=activity.id,
                user_id=user.id,
                log_date="2027-01-01",
                log_time="21:30",
                note="Before sleep",
                quantity=15.0,
            )
            db.add_all([log1, log2])
            db.commit()

            logs = list(
                db.scalars(
                    select(ActivityLog).where(
                        ActivityLog.activity_id == activity.id
                    )
                ).all()
            )
            assert len(logs) == 2
            assert sum(l.quantity or 0 for l in logs) == 35.0
            assert db.scalars(select(UserSession)).all() == []
