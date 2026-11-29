from sqlmodel import Field, SQLModel

from app.core.types import UTCDateTime

from .models import EstadoPedido, FormaPago


class ItemPedidoCreate(SQLModel):
    producto_id: int = Field(gt=0, schema_extra={"examples": [1]})
    cantidad: int = Field(ge=1, schema_extra={"examples": [2]})


class PedidoCreate(SQLModel):
    """RN-06: forma_pago EFECTIVO o TRANSFERENCIA; dirección de 5 a 200 caracteres."""

    items: list[ItemPedidoCreate] = Field(min_length=1)
    forma_pago: FormaPago
    direccion_entrega: str = Field(
        min_length=5, max_length=200, schema_extra={"examples": ["Av. San Martín 1234, Mendoza"]}
    )
    notas: str | None = Field(default=None, max_length=500)


class DetallePedidoRead(SQLModel):
    producto_id: int
    nombre_producto: str
    precio_unitario: float
    cantidad: int
    subtotal: float


class PedidoRead(SQLModel):
    id: int
    usuario_id: int
    estado: EstadoPedido
    forma_pago: FormaPago
    direccion_entrega: str
    notas: str | None
    total: float
    created_at: UTCDateTime
    updated_at: UTCDateTime
    items: list[DetallePedidoRead]


class PedidosPaginados(SQLModel):
    total: int
    items: list[PedidoRead]


class CambioEstado(SQLModel):
    estado: EstadoPedido


class ResumenPedidos(SQLModel):
    pendientes: int
    en_preparacion: int
    entregados: int
    cancelados: int
    pedidos_hoy: int
    ingresos_entregados: float
