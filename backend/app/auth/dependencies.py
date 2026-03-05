import os

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.auth.security import decode_token, get_password_hash
from app.database import get_db
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login", auto_error=False)

DEMO_EMAIL = os.getenv("DEMO_EMAIL", "demo@tastetribe.local")
DEMO_USERNAME = os.getenv("DEMO_USERNAME", "tastetribe_demo")
DEMO_PASSWORD = os.getenv("DEMO_PASSWORD", "demo-password")


def _get_or_create_demo_user(db: Session) -> User:
    user = db.query(User).filter(User.email == DEMO_EMAIL).first()
    if user:
        return user

    username = DEMO_USERNAME
    suffix = 1
    while db.query(User).filter(User.username == username).first():
        username = f"{DEMO_USERNAME}{suffix}"
        suffix += 1

    demo_user = User(
        username=username,
        email=DEMO_EMAIL,
        password_hash=get_password_hash(DEMO_PASSWORD),
        bio="Demo user (auth disabled)",
    )
    db.add(demo_user)
    db.commit()
    db.refresh(demo_user)
    return demo_user


def get_optional_current_user(
    token: str | None = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User | None:
    """Returns the authenticated user or None (no fallback to demo user)."""
    if token:
        try:
            payload = decode_token(token)
            user_id = int(payload.get("sub", "0"))
            user = db.query(User).filter(User.id == user_id).first()
            if user:
                return user
        except (ValueError, TypeError):
            pass
    return None


def get_current_user(
    token: str | None = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    if token:
        try:
            payload = decode_token(token)
            user_id = int(payload.get("sub", "0"))
            user = db.query(User).filter(User.id == user_id).first()
            if user:
                return user
        except (ValueError, TypeError):
            pass

    # No token or invalid token: use a stable demo user for simple local development.
    return _get_or_create_demo_user(db)
