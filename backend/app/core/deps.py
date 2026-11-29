"""Dependencias de sesión y rol.

Defensa en profundidad: cada endpoint protegido valida el JWT de la cookie
(get_current_user), que la cuenta esté activa (get_current_active_user) y,
si corresponde, el rol (require_role). Ocultar un botón en el frontend no
reemplaza estas validaciones.
"""

from collections.abc import Callable
from typing import Annotated

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer

from app.core.config import COOKIE_NAME
from app.core.database import SessionDep
from app.core.security import decode_access_token
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.repository import UsuarioRepository


class OAuth2PasswordBearerWithCookie(OAuth2PasswordBearer):
    """Lee el token de la cookie HttpOnly. Si no está, acepta el encabezado
    Authorization: Bearer, así el botón «Authorize» de /docs también funciona."""

    async def __call__(self, request: Request) -> str | None:
        token = request.cookies.get(COOKIE_NAME)
        if token:
            return token
        return await super().__call__(request)


oauth2_scheme = OAuth2PasswordBearerWithCookie(tokenUrl="/api/v1/auth/token", auto_error=False)

CREDENCIALES_INVALIDAS = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="No autenticado o sesión vencida",
    headers={"WWW-Authenticate": "Bearer"},
)
CUENTA_DESACTIVADA = "Cuenta de usuario desactivada"


def get_current_user(
    session: SessionDep, token: Annotated[str | None, Depends(oauth2_scheme)]
) -> Usuario:
    """401 si falta la cookie, el token es inválido o venció, o el usuario no existe."""
    if not token:
        raise CREDENCIALES_INVALIDAS
    username = decode_access_token(token)
    if username is None:
        raise CREDENCIALES_INVALIDAS
    usuario = UsuarioRepository(session).get_by_username(username)
    if usuario is None:
        raise CREDENCIALES_INVALIDAS
    return usuario


def get_current_active_user(
    usuario: Annotated[Usuario, Depends(get_current_user)],
) -> Usuario:
    """400 si la cuenta está desactivada (baja lógica con disabled)."""
    if usuario.disabled:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=CUENTA_DESACTIVADA)
    return usuario


def require_role(roles: list[str]) -> Callable[[Usuario], Usuario]:
    """Fábrica de dependencias: 403 si el rol del usuario no está en la lista."""

    def verificar(usuario: Annotated[Usuario, Depends(get_current_active_user)]) -> Usuario:
        if usuario.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tenés permisos para realizar esta operación",
            )
        return usuario

    return verificar


# Atajos para los routers
CurrentUser = Annotated[Usuario, Depends(get_current_active_user)]
AdminUser = Annotated[Usuario, Depends(require_role(["admin"]))]
