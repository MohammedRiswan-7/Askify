
import secrets
import uuid

from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.user import User
from app.services.auth_service import hash_password


bearer_scheme = HTTPBearer()
optional_bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired authentication token.",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

        user_id = int(user_id)

    except (JWTError, ValueError, TypeError):
        raise credentials_exception

    user = db.query(User).filter(
        User.id == user_id
    ).first()

    if user is None or not user.is_active:
        raise credentials_exception

    return user


def get_current_user_or_guest(
    credentials: HTTPAuthorizationCredentials | None = Depends(
        optional_bearer_scheme
    ),
    guest_id: str | None = Header(default=None, alias="X-Guest-ID"),
    db: Session = Depends(get_db)
):
    # Existing logged-in user authentication
    if credentials is not None:
        token = credentials.credentials

        try:
            payload = jwt.decode(
                token,
                settings.JWT_SECRET_KEY,
                algorithms=[settings.JWT_ALGORITHM]
            )

            user_id = payload.get("sub")

            if user_id is None:
                raise ValueError("Missing user ID")

            user = db.query(User).filter(
                User.id == int(user_id)
            ).first()

            if user is None or not user.is_active:
                raise ValueError("Inactive or missing user")

            return user

        except (JWTError, ValueError, TypeError):
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired authentication token."
            )

    # Temporary Guest Mode
    if not guest_id:
        raise HTTPException(
            status_code=400,
            detail="Guest ID is required."
        )

    try:
        guest_uuid = uuid.UUID(guest_id)
    except (ValueError, AttributeError, TypeError):
        raise HTTPException(
            status_code=400,
            detail="Invalid Guest ID."
        )

    guest_email = f"guest-{guest_uuid.hex}@guest.askify.local"

    user = db.query(User).filter(
        User.email == guest_email
    ).first()

    if user is None:
        user = User(
            full_name="Guest User",
            email=guest_email,
            hashed_password=hash_password(
                secrets.token_urlsafe(32)
            )
        )

        db.add(user)
        db.commit()
        db.refresh(user)

    return user
