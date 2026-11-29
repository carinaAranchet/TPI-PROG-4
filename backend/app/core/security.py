from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

# bcrypt genera una sal aleatoria y la guarda dentro del hash.
# passlib 1.7.4 requiere bcrypt 4.0.1 (falla con bcrypt 5).
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    return pwd_context.verify(password, hashed_password)


def create_access_token(subject: str, expires_minutes: int | None = None) -> str:
    """JWT firmado con el username en "sub" y vencimiento en "exp"."""
    minutos = expires_minutes or settings.ACCESS_TOKEN_EXPIRE_MINUTES
    ahora = datetime.now(timezone.utc)
    payload = {"sub": subject, "iat": ahora, "exp": ahora + timedelta(minutes=minutos)}
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_access_token(token: str) -> str | None:
    """Valida firma y vencimiento. Devuelve el username o None si el token no sirve."""
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        return None
    sub = payload.get("sub")
    return sub if isinstance(sub, str) else None
