from collections.abc import Callable
from types import TracebackType
from typing import Self

from sqlmodel import Session

from app.core.database import session_factory as default_session_factory


class UnitOfWork:
    """Unit of Work base: controla la transacción de un caso de uso.

    __enter__ abre la sesión y crea los repositorios del módulo (que comparten
    esa sesión). __exit__ hace commit si no hubo excepción o rollback si la
    hubo, y siempre cierra la sesión. Es el ÚNICO lugar donde se llama a commit().
    """

    session: Session

    def __init__(self, session_factory: Callable[[], Session] = default_session_factory) -> None:
        self.session_factory = session_factory

    def _crear_repositorios(self) -> None:
        """Cada Unit of Work de módulo crea acá los repositorios que expone."""

    def __enter__(self) -> Self:
        self.session = self.session_factory()
        self._crear_repositorios()
        return self

    def __exit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        try:
            if exc_type is None:
                self.session.commit()
            else:
                self.session.rollback()
        finally:
            # La sesión se cierra aunque el commit falle. No se devuelve True:
            # la excepción original sigue hasta el Router, que la traduce a HTTP.
            self.session.close()
