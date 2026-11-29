from sqlmodel import col, func, select

from app.core.base_repository import BaseRepository

from .models import Usuario


class UsuarioRepository(BaseRepository[Usuario]):
    model = Usuario

    def get_by_username(self, username: str) -> Usuario | None:
        return self.session.exec(select(Usuario).where(Usuario.username == username)).first()

    def get_by_email(self, email: str) -> Usuario | None:
        consulta = select(Usuario).where(func.lower(Usuario.email) == email.lower())
        return self.session.exec(consulta).first()

    def list_ordenados(self) -> list[Usuario]:
        # Incluye a los desactivados: el panel de admin muestra su estado
        return list(self.session.exec(select(Usuario).order_by(col(Usuario.id))).all())
