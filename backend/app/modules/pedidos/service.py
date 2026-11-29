from datetime import datetime, timezone

from app.core.types import ahora_utc
from app.modules.productos.service import ProductoNoEncontrado  # 404, se reutiliza
from app.modules.usuarios.models import ROL_ADMIN, Usuario

from .models import DetallePedido, EstadoPedido, Pedido
from .schemas import CambioEstado, PedidoCreate, PedidoRead, PedidosPaginados, ResumenPedidos
from .unit_of_work import PedidoUnitOfWork

# ---------- Excepciones de dominio (el Router las traduce a HTTP) ----------


class PedidoNoEncontrado(Exception):  # 404
    def __init__(self, pedido_id: int) -> None:
        super().__init__(f"No existe el pedido con id {pedido_id}")


class PedidoAjeno(Exception):  # 403
    def __init__(self) -> None:
        super().__init__("El pedido pertenece a otro usuario")


class ReglaDeNegocio(Exception):  # 400
    """Base de las reglas de negocio que responden 400."""


class ProductoRepetido(ReglaDeNegocio):
    def __init__(self, producto_id: int) -> None:
        super().__init__(f"El producto {producto_id} está repetido en el pedido")


class ProductoNoDisponible(ReglaDeNegocio):
    def __init__(self, nombre: str) -> None:
        super().__init__(f"El producto '{nombre}' no está disponible")


class StockInsuficiente(ReglaDeNegocio):
    def __init__(self, nombre: str, stock: int, pedido: int) -> None:
        super().__init__(
            f"Stock insuficiente para '{nombre}': hay {stock} y se pidieron {pedido}"
        )


class TransicionInvalida(ReglaDeNegocio):
    def __init__(self, actual: str, nuevo: str) -> None:
        super().__init__(f"No se puede pasar un pedido de {actual} a {nuevo}")


class PedidoNoCancelable(ReglaDeNegocio):
    def __init__(self, estado: str) -> None:
        super().__init__(f"Solo se puede cancelar un pedido PENDIENTE (estado actual: {estado})")


# ---------- RN-02: máquina de estados ----------

TRANSICIONES: dict[EstadoPedido, set[EstadoPedido]] = {
    EstadoPedido.PENDIENTE: {EstadoPedido.EN_PREPARACION, EstadoPedido.CANCELADO},
    EstadoPedido.EN_PREPARACION: {EstadoPedido.ENTREGADO, EstadoPedido.CANCELADO},
    EstadoPedido.ENTREGADO: set(),  # terminal
    EstadoPedido.CANCELADO: set(),  # terminal
}


class PedidoService:
    def __init__(self, uow: PedidoUnitOfWork) -> None:
        self.uow = uow

    # ---------- RN-01: crear pedido (una sola transacción) ----------

    def crear(self, data: PedidoCreate, usuario: Usuario) -> PedidoRead:
        assert usuario.id is not None
        with self.uow as uow:
            vistos: set[int] = set()
            for item in data.items:
                if item.producto_id in vistos:
                    raise ProductoRepetido(item.producto_id)
                vistos.add(item.producto_id)

            pedido = uow.pedidos.add(
                Pedido(
                    usuario_id=usuario.id,
                    estado=EstadoPedido.PENDIENTE.value,
                    forma_pago=data.forma_pago.value,
                    direccion_entrega=data.direccion_entrega.strip(),
                    notas=(data.notas or "").strip() or None,
                    total=0,
                )
            )
            assert pedido.id is not None

            total = 0.0
            for item in data.items:
                producto = uow.productos.get_by_id(item.producto_id)
                if producto is None or not producto.activo:
                    raise ProductoNoEncontrado(item.producto_id)
                if not producto.disponible:
                    raise ProductoNoDisponible(producto.nombre)
                if producto.stock < item.cantidad:
                    raise StockInsuficiente(producto.nombre, producto.stock, item.cantidad)

                # En la misma iteración: descuento de stock y línea con copia de nombre y precio
                producto.stock -= item.cantidad
                uow.productos.add(producto)
                subtotal = round(producto.precio_base * item.cantidad, 2)
                uow.detalles.add(
                    DetallePedido(
                        pedido_id=pedido.id,
                        producto_id=item.producto_id,
                        cantidad=item.cantidad,
                        nombre_producto=producto.nombre,
                        precio_unitario=producto.precio_base,
                        subtotal=subtotal,
                    )
                )
                total += subtotal

            pedido.total = round(total, 2)
            uow.pedidos.add(pedido)
            # Si algo falló antes, el __exit__ del UoW hace rollback: no queda
            # ni el pedido ni el descuento de stock.
            return PedidoRead.model_validate(pedido)

    # ---------- Consultas (RN-04) ----------

    def listar(
        self, usuario: Usuario, skip: int, limit: int, estado: EstadoPedido | None
    ) -> PedidosPaginados:
        # El user ve solo los suyos; el admin, todos
        usuario_id = None if usuario.role == ROL_ADMIN else usuario.id
        with self.uow as uow:
            total, pedidos = uow.pedidos.list_by_usuario(
                usuario_id, skip, limit, estado.value if estado else None
            )
            return PedidosPaginados(
                total=total, items=[PedidoRead.model_validate(p) for p in pedidos]
            )

    def obtener(self, pedido_id: int, usuario: Usuario) -> PedidoRead:
        with self.uow as uow:
            pedido = self._obtener(uow, pedido_id)
            if usuario.role != ROL_ADMIN and pedido.usuario_id != usuario.id:
                raise PedidoAjeno()
            return PedidoRead.model_validate(pedido)

    # ---------- RN-02 y RN-03: cambio de estado (admin) ----------

    def cambiar_estado(self, pedido_id: int, data: CambioEstado) -> PedidoRead:
        with self.uow as uow:
            pedido = self._obtener(uow, pedido_id)
            self._transicionar(uow, pedido, data.estado)
            return PedidoRead.model_validate(pedido)

    # ---------- RN-03 y RN-04: cancelación por el dueño ----------

    def cancelar(self, pedido_id: int, usuario: Usuario) -> PedidoRead:
        with self.uow as uow:
            pedido = self._obtener(uow, pedido_id)
            if pedido.usuario_id != usuario.id:
                raise PedidoAjeno()
            if pedido.estado != EstadoPedido.PENDIENTE.value:
                raise PedidoNoCancelable(pedido.estado)
            self._transicionar(uow, pedido, EstadoPedido.CANCELADO)
            return PedidoRead.model_validate(pedido)

    # ---------- Resumen del panel ----------

    def resumen(self) -> ResumenPedidos:
        # Inicio del día de hoy en la hora local del servidor, expresado en UTC
        inicio_local = datetime.now().astimezone().replace(hour=0, minute=0, second=0, microsecond=0)
        inicio_hoy_utc = inicio_local.astimezone(timezone.utc)
        with self.uow as uow:
            conteos = uow.pedidos.count_by_estado()
            return ResumenPedidos(
                pendientes=conteos.get(EstadoPedido.PENDIENTE.value, 0),
                en_preparacion=conteos.get(EstadoPedido.EN_PREPARACION.value, 0),
                entregados=conteos.get(EstadoPedido.ENTREGADO.value, 0),
                cancelados=conteos.get(EstadoPedido.CANCELADO.value, 0),
                pedidos_hoy=uow.pedidos.count_desde(inicio_hoy_utc),
                ingresos_entregados=uow.pedidos.sum_total_by_estado(EstadoPedido.ENTREGADO.value),
            )

    # ---------- Auxiliares ----------

    @staticmethod
    def _obtener(uow: PedidoUnitOfWork, pedido_id: int) -> Pedido:
        pedido = uow.pedidos.get_by_id(pedido_id)
        if pedido is None:
            raise PedidoNoEncontrado(pedido_id)
        return pedido

    @staticmethod
    def _transicionar(uow: PedidoUnitOfWork, pedido: Pedido, nuevo: EstadoPedido) -> None:
        """Valida la transición ANTES de modificar el pedido. Al cancelar,
        restituye el stock de cada línea en la misma transacción (RN-03)."""
        actual = EstadoPedido(pedido.estado)
        if nuevo not in TRANSICIONES[actual]:
            raise TransicionInvalida(actual.value, nuevo.value)

        if nuevo == EstadoPedido.CANCELADO:
            for linea in pedido.items:
                producto = uow.productos.get_by_id(linea.producto_id)
                if producto is not None:
                    producto.stock += linea.cantidad
                    uow.productos.add(producto)

        pedido.estado = nuevo.value
        pedido.updated_at = ahora_utc()
        uow.pedidos.add(pedido)
