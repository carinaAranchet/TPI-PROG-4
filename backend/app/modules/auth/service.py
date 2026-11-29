from fastapi import HTTPException, status

from app.core.deps import CUENTA_DESACTIVADA
from app.core.security import create_access_token, hash_password, verify_password
from app.modules.usuarios.models import ROL_USER, Usuario
from app.modules.usuarios.schemas import UserCreate, UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


class AuthService:
    """Registro y login. Como en el proyecto de seguridad de la materia,
    lanza HTTPException directamente."""

    def __init__(self, uow: UsuarioUnitOfWork) -> None:
        self.uow = uow

    def registrar(self, data: UserCreate) -> UserPublic:
        with self.uow as uow:
            if uow.usuarios.get_by_username(data.username):
                raise HTTPException(
                    status.HTTP_409_CONFLICT,
                    detail=f"El nombre de usuario '{data.username}' ya está registrado",
                )
            if uow.usuarios.get_by_email(data.email):
                raise HTTPException(
                    status.HTTP_409_CONFLICT,
                    detail=f"El email '{data.email}' ya está registrado",
                )
            usuario = uow.usuarios.add(
                Usuario(
                    username=data.username,
                    full_name=data.full_name,
                    email=data.email.lower(),
                    hashed_password=hash_password(data.password),
                    role=ROL_USER,  # el registro público siempre crea "user"
                )
            )
            return UserPublic.model_validate(usuario)

    def login(self, username: str, password: str) -> str:
        """Valida las credenciales y devuelve el JWT (lo guarda el Router en la cookie)."""
        with self.uow as uow:
            usuario = uow.usuarios.get_by_username(username.strip())
            # Mismo mensaje si el usuario no existe o la contraseña no coincide
            if usuario is None or not verify_password(password, usuario.hashed_password):
                raise HTTPException(
                    status.HTTP_401_UNAUTHORIZED,
                    detail="Usuario o contraseña incorrectos",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            if usuario.disabled:
                raise HTTPException(status.HTTP_400_BAD_REQUEST, detail=CUENTA_DESACTIVADA)
            return create_access_token(usuario.username)
