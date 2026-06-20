from datetime import datetime, timedelta, timezone

import bcrypt
from jose import JWTError, jwt

from app.config import settings

# We use the `bcrypt` package directly (the backend passlib[bcrypt] pulls in).
# passlib 1.7.4's backend-detection breaks against bcrypt >= 5, so calling
# bcrypt directly keeps password hashing working and version-robust. bcrypt has
# a hard 72-byte input limit, so passwords are truncated to 72 bytes first.
def _to_bytes(password: str) -> bytes:
    return password.encode("utf-8")[:72]


def hash_password(password: str) -> str:
    return bcrypt.hashpw(_to_bytes(password), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(_to_bytes(password), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(profile_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.JWT_EXPIRE_MINUTES)
    payload = {"sub": str(profile_id), "exp": expire}
    return jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> int:
    """Verify signature + expiry and return the profile id. Raises on any failure."""
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
        )
    except JWTError as exc:
        raise ValueError("invalid or expired token") from exc

    sub = payload.get("sub")
    if sub is None:
        raise ValueError("token missing subject")
    try:
        return int(sub)
    except (TypeError, ValueError) as exc:
        raise ValueError("token subject is not a valid profile id") from exc
