from dataclasses import dataclass


@dataclass(frozen=True)
class Credentials:
    email: str
    password: str


def parse_credentials(
    payload: object, *, require_min_password: bool
) -> tuple[Credentials | None, str | None]:
    """Validate and normalize register/login JSON payloads."""
    if not isinstance(payload, dict):
        return None, "Request body must be a JSON object."

    raw_email = payload.get("email")
    raw_password = payload.get("password")

    if not isinstance(raw_email, str) or not isinstance(raw_password, str):
        return None, "Email and password are required."

    email = raw_email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        return None, "Please enter a valid email address."

    if len(raw_password) == 0:
        return None, "Password is required."

    if require_min_password and len(raw_password) < 8:
        return None, "Password must be at least 8 characters long."

    return Credentials(email=email, password=raw_password), None
