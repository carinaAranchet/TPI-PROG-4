from sqlmodel import col, func, select

from app.core.base_repository import BaseRepository

from .models import Categoria


class CategoriaRepository(BaseRepository[Categoria]):
    model = Categoria

    def get_by_nombre(self, nombre: str) -> Categoria | None:
        # Incluye las dadas de baja: la baja lógica no libera el nombre único
        consulta = select(Categoria).where(func.lower(Categoria.nombre) == nombre.strip().lower())
        return self.session.exec(consulta).first()

    def list_activas(self) -> list[Categoria]:
        consulta = (
            select(Categoria).where(col(Categoria.activo).is_(True)).order_by(col(Categoria.nombre))
        )
        return list(self.session.exec(consulta).all())
