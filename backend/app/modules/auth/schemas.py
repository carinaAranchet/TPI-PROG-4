from sqlmodel import SQLModel


class MessageResponse(SQLModel):
    """Respuesta de login y logout. El token NUNCA viaja en el cuerpo."""

    message: str
