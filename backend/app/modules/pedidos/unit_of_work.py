from app.core.unit_of_work import UnitOfWork
from app.modules.productos.repository import ProductoRepository

from .repository import DetallePedidoRepository, PedidoRepository


class PedidoUnitOfWork(UnitOfWork):
    """Repositorios de pedidos, detalles y productos sobre la MISMA sesión:
    el pedido, sus líneas y el descuento o la restitución de stock se
    confirman o se revierten juntos."""

    pedidos: PedidoRepository
    detalles: DetallePedidoRepository
    productos: ProductoRepository

    def _crear_repositorios(self) -> None:
        self.pedidos = PedidoRepository(self.session)
        self.detalles = DetallePedidoRepository(self.session)
        self.productos = ProductoRepository(self.session)
