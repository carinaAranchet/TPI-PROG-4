from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status

from app.core.deps import AdminUser, CurrentUser
from app.modules.productos.service import ProductoNoEncontrado

from .models import EstadoPedido
from .schemas import CambioEstado, PedidoCreate, PedidoRead, PedidosPaginados, ResumenPedidos
from .service import (
    PedidoAjeno,
    PedidoNoEncontrado,
    PedidoService,
    ReglaDeNegocio,
)
from .unit_of_work import PedidoUnitOfWork

router = APIRouter(prefix="/pedidos", tags=["pedidos"])


def get_pedido_service() -> PedidoService:
    return PedidoService(PedidoUnitOfWork())


ServiceDep = Annotated[PedidoService, Depends(get_pedido_service)]
IdPath = Annotated[int, Path(gt=0)]


def _a_http(error: Exception) -> HTTPException:
    """Traduce las excepciones de dominio del Service a códigos HTTP."""
    if isinstance(error, (PedidoNoEncontrado, ProductoNoEncontrado)):
        return HTTPException(status.HTTP_404_NOT_FOUND, detail=str(error))
    if isinstance(error, PedidoAjeno):
        return HTTPException(status.HTTP_403_FORBIDDEN, detail=str(error))
    return HTTPException(status.HTTP_400_BAD_REQUEST, detail=str(error))


ERRORES_DOMINIO = (PedidoNoEncontrado, ProductoNoEncontrado, PedidoAjeno, ReglaDeNegocio)


@router.post("", response_model=PedidoRead, status_code=status.HTTP_201_CREATED)
def crear_pedido(data: PedidoCreate, usuario: CurrentUser, service: ServiceDep) -> PedidoRead:
    """RN-01: crea el pedido desde el carrito y descuenta el stock en una sola transacción."""
    try:
        return service.crear(data, usuario)
    except ERRORES_DOMINIO as e:
        raise _a_http(e)


@router.get("", response_model=PedidosPaginados)
def listar_pedidos(
    usuario: CurrentUser,
    service: ServiceDep,
    skip: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    estado: EstadoPedido | None = None,
) -> PedidosPaginados:
    """Pedidos propios (user) o todos (admin)."""
    return service.listar(usuario, skip, limit, estado)


# Se declara ANTES de /{id} para que "resumen" no se interprete como un id
@router.get("/resumen", response_model=ResumenPedidos)
def resumen_pedidos(_: AdminUser, service: ServiceDep) -> ResumenPedidos:
    return service.resumen()


@router.get("/{id}", response_model=PedidoRead)
def obtener_pedido(id: IdPath, usuario: CurrentUser, service: ServiceDep) -> PedidoRead:
    try:
        return service.obtener(id, usuario)
    except ERRORES_DOMINIO as e:
        raise _a_http(e)


@router.patch("/{id}/estado", response_model=PedidoRead)
def cambiar_estado(
    id: IdPath, data: CambioEstado, _: AdminUser, service: ServiceDep
) -> PedidoRead:
    """RN-02 y RN-03: avanza o cancela según la máquina de estados (admin)."""
    try:
        return service.cambiar_estado(id, data)
    except ERRORES_DOMINIO as e:
        raise _a_http(e)


@router.patch("/{id}/cancelar", response_model=PedidoRead)
def cancelar_pedido(id: IdPath, usuario: CurrentUser, service: ServiceDep) -> PedidoRead:
    """RN-03 y RN-04: el dueño cancela su pedido PENDIENTE; se restituye el stock."""
    try:
        return service.cancelar(id, usuario)
    except ERRORES_DOMINIO as e:
        raise _a_http(e)
