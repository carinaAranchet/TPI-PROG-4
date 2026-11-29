"""Carga inicial de datos. Uso, desde la carpeta backend/ con el entorno activado:

    python -m app.db.seed

Es idempotente: solo crea lo que todavía no existe, así que se puede ejecutar
varias veces sin duplicar datos.

- Usuario admin:   admin / Admin1234!   (rol admin)
- Usuario cliente: cliente / Cliente1234 (rol user, para probar compras)
- 5 categorías y 12 productos con stock e imagen.
"""

from sqlmodel import Session, select

from app.core.database import create_all_tables, engine
from app.core.security import hash_password
from app.modules.categorias.models import Categoria
from app.modules.pedidos.models import DetallePedido, Pedido  # noqa: F401  (registra las tablas)
from app.modules.productos.models import Producto
from app.modules.usuarios.models import ROL_ADMIN, ROL_USER, Usuario

IMG = "https://images.unsplash.com/{}?w=600&q=80"

# (username, full_name, email, password, role)
USUARIOS = [
    ("admin", "Administrador Food Store", "admin@foodstore.com", "Admin1234!", ROL_ADMIN),
    ("cliente", "Cliente de Prueba", "cliente@foodstore.com", "Cliente1234", ROL_USER),
]

CATEGORIAS = [
    ("Pizzas", "Pizzas artesanales a la piedra"),
    ("Hamburguesas", "Hamburguesas caseras con papas"),
    ("Platos principales", "Carnes, pastas y ensaladas"),
    ("Bebidas", "Aguas, gaseosas y jugos"),
    ("Postres", "Dulces para el final"),
]

# (categoría, nombre, descripción, precio, stock, id de imagen)
PRODUCTOS = [
    ("Pizzas", "Pizza Muzzarella", "Salsa de tomate, muzzarella y orégano", 8500, 20,
     "photo-1513104890138-7c749659a591"),
    ("Pizzas", "Pizza Margarita", "Tomate, muzzarella fresca y albahaca", 9200, 15,
     "photo-1574071318508-1cdbab80d002"),
    ("Pizzas", "Pizza Especial", "Jamón, morrones, aceitunas y muzzarella", 10400, 10,
     "photo-1565299624946-b28f40a0ae38"),
    ("Hamburguesas", "Hamburguesa Clásica", "Carne, lechuga, tomate y queso", 7800, 25,
     "photo-1571091718767-18b5b1457add"),
    ("Hamburguesas", "Hamburguesa Doble Bacon", "Doble carne, cheddar y panceta", 10500, 12,
     "photo-1553979459-d2229ba7433b"),
    ("Hamburguesas", "Hamburguesa Completa", "Carne, huevo, jamón, queso y cebolla", 9600, 18,
     "photo-1568901346375-23c9450c58cd"),
    ("Platos principales", "Bife con papas fritas", "Bife de chorizo con papas rústicas", 14500, 8,
     "photo-1600891964092-4316c288032e"),
    ("Platos principales", "Spaghetti con parmesano", "Pasta fresca con manteca y parmesano", 8900, 14,
     "photo-1612874742237-6526221588e3"),
    ("Platos principales", "Ensalada Bowl", "Palta, garbanzos, hojas verdes y vegetales", 7200, 10,
     "photo-1512621776951-a57141f2eefd"),
    ("Bebidas", "Agua mineral 500 ml", "Sin gas", 1500, 40,
     "photo-1548839140-29a749e1cf4d"),
    ("Postres", "Donas surtidas", "Caja de 3 donas glaseadas", 4200, 3,
     "photo-1551024601-bec78aea704b"),
    ("Postres", "Macarons", "Caja de 6 macarons de colores", 5100, 6,
     "photo-1528975604071-b4dc52a2d18c"),
]


def seed() -> None:
    create_all_tables()
    with Session(engine) as session:
        # ---------- Usuarios ----------
        for username, full_name, email, password, role in USUARIOS:
            if session.exec(select(Usuario).where(Usuario.username == username)).first():
                print(f"Usuario '{username}' ya existe.")
                continue
            session.add(
                Usuario(
                    username=username,
                    full_name=full_name,
                    email=email,
                    hashed_password=hash_password(password),
                    role=role,
                )
            )
            print(f"Usuario creado: {username} / {password} (rol {role})")

        # ---------- Categorías ----------
        categorias: dict[str, Categoria] = {}
        for nombre, descripcion in CATEGORIAS:
            categoria = session.exec(select(Categoria).where(Categoria.nombre == nombre)).first()
            if categoria is None:
                categoria = Categoria(nombre=nombre, descripcion=descripcion)
                session.add(categoria)
                session.flush()
                print(f"Categoría creada: {nombre}")
            categorias[nombre] = categoria

        # ---------- Productos ----------
        for cat, nombre, descripcion, precio, stock, imagen in PRODUCTOS:
            if session.exec(select(Producto).where(Producto.nombre == nombre)).first():
                continue
            categoria_id = categorias[cat].id
            assert categoria_id is not None
            session.add(
                Producto(
                    categoria_id=categoria_id,
                    nombre=nombre,
                    descripcion=descripcion,
                    precio_base=precio,
                    stock=stock,
                    imagen_url=IMG.format(imagen),
                )
            )
            print(f"Producto creado: {nombre}")

        session.commit()
    print("Seed completo.")


if __name__ == "__main__":
    seed()
