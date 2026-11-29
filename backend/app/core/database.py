from collections.abc import Generator
from typing import Annotated

from fastapi import Depends
from sqlmodel import Session, SQLModel, create_engine

from app.core.config import settings

# SQLite (solo desarrollo) necesita check_same_thread=False porque FastAPI
# atiende las peticiones en varios hilos.
_connect_args = (
    {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}
)

engine = create_engine(settings.DATABASE_URL, echo=False, connect_args=_connect_args)


def create_all_tables() -> None:
    """Crea las tablas de todos los modelos (table=True) que todavía no existan."""
    # Se importan los modelos para que queden registrados en SQLModel.metadata
    import app.modules.categorias.models  # noqa: F401
    import app.modules.pedidos.models  # noqa: F401
    import app.modules.productos.models  # noqa: F401
    import app.modules.usuarios.models  # noqa: F401

    SQLModel.metadata.create_all(engine)


def session_factory() -> Session:
    """Sesión nueva para el Unit of Work: la transacción la controla el UoW."""
    return Session(engine)


def get_session() -> Generator[Session, None, None]:
    """Sesión por petición, usada por las dependencias de autenticación."""
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
