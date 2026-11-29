from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuración de la aplicación, leída del archivo .env (ver .env.example)."""

    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    # Conexión a la base. PostgreSQL en producción; SQLite se acepta en desarrollo.
    DATABASE_URL: str = "sqlite:///./foodstore.db"

    # JWT: la clave firma los tokens. Mínimo 32 caracteres; nunca se sube al repositorio.
    SECRET_KEY: str = Field(min_length=32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Origen del frontend permitido por CORS (con credenciales no se admite "*")
    FRONTEND_ORIGIN: str = "http://localhost:5173"

    # true solo en producción con HTTPS
    COOKIE_SECURE: bool = False


settings = Settings()  # type: ignore[call-arg]  (SECRET_KEY se lee del .env)

# Nombre de la cookie HttpOnly que transporta el JWT
COOKIE_NAME = "access_token"
