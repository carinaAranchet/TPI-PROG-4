from pydantic import EmailStr
from sqlmodel import Field, SQLModel

from app.core.types import UTCDateTime

# Schemas: SQLModel SIN table=True (validan datos, no crean tablas)


class UserCreate(SQLModel):
    """Cuerpo de POST /auth/register. El rol no se recibe: siempre es "user"."""

    username: str = Field(min_length=3, max_length=50, schema_extra={"examples": ["ana"]})
    full_name: str = Field(min_length=1, max_length=120, schema_extra={"examples": ["Ana Pérez"]})
    email: EmailStr = Field(schema_extra={"examples": ["ana@ejemplo.com"]})
    # bcrypt usa como máximo 72 bytes
    password: str = Field(min_length=8, max_length=72, schema_extra={"examples": ["Secreta123"]})


class UserPublic(SQLModel):
    """Datos públicos del usuario: nunca incluye hashed_password."""

    id: int
    username: str
    full_name: str
    email: str
    role: str
    disabled: bool
    created_at: UTCDateTime
