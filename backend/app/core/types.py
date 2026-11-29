from datetime import datetime, timezone
from typing import Annotated

from pydantic import AfterValidator


def ahora_utc() -> datetime:
    """Fecha y hora actual en UTC, con zona horaria."""
    return datetime.now(timezone.utc)


def _como_utc(valor: datetime) -> datetime:
    # Si la base devuelve una fecha sin zona (por ejemplo SQLite), se marca como
    # UTC: así el frontend la convierte bien a la hora local.
    return valor.replace(tzinfo=timezone.utc) if valor.tzinfo is None else valor


# Tipo para los schemas de lectura: siempre serializa la fecha con su zona
UTCDateTime = Annotated[datetime, AfterValidator(_como_utc)]
