# Food Store — Trabajo Práctico Integrador

Programación IV · Tecnicatura Universitaria en Programación a Distancia  
Estudiante: **Carina Aranchet**

Aplicación web para un negocio de comidas: los clientes se registran, recorren el catálogo, arman un carrito y confirman pedidos; el administrador gestiona categorías, productos, stock, pedidos y usuarios.

| | |
|---|---|
| 🔗 **Repositorio** | **https://github.com/carinaAranchet/TPI-PROG-4.git** |
| 🎥 **Video de demostración** | **https://drive.google.com/drive/folders/1IDosW3CHUHEUGUbbGhCwDE9dV20XWbGs?usp=drive_link** |

---

## Stack

| Parte | Tecnologías |
|---|---|
| Backend | Python 3.11–3.13 · FastAPI · SQLModel · PostgreSQL (o SQLite en desarrollo) · JWT en cookie HttpOnly (python-jose) · bcrypt (passlib) · pydantic-settings |
| Frontend | Node.js 20.19+ · pnpm 9+ · React 19 + TypeScript (strict) · Vite · Tailwind CSS 4 · TanStack Query / Form / Table · Zustand · React Router 7 · Axios |

## Requisitos

- **Python 3.11, 3.12 o 3.13** (SQLModel no funciona con 3.14)
- **Node.js 20.19 o superior** y **pnpm 9 o superior** (`npm install -g pnpm`)
- **PostgreSQL 15 o superior**, con una base creada para el proyecto. Para probar sin PostgreSQL se puede usar SQLite (ver más abajo).

---

## Backend

### Instalación

```bash
cd backend
python -m venv .venv
# Windows (PowerShell):  .venv\Scripts\Activate.ps1
# Windows (cmd):         .venv\Scripts\activate.bat
# Linux / macOS:         source .venv/bin/activate
pip install -r requirements.txt
```

### Variables de entorno

Copiar `backend/.env.example` como `backend/.env` y ajustar los valores:

```bash
# Windows:  copy .env.example .env
# Linux / macOS:  cp .env.example .env
```

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Conexión a la base | `postgresql://postgres:postgres@localhost:5432/foodstore_db` |
| `SECRET_KEY` | Clave para firmar el JWT (mínimo 32 caracteres) | `cambiar-esta-clave-de-al-menos-32-caracteres` |
| `ALGORITHM` | Algoritmo del JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Expiración del token y de la cookie | `30` |
| `FRONTEND_ORIGIN` | Origen permitido por CORS (con credenciales) | `http://localhost:5173` |
| `COOKIE_SECURE` | `true` solo en producción con HTTPS | `false` |

**SECRET_KEY:** el valor de ejemplo sirve para probar en local. Para usar una clave propia, generarla con el siguiente comando y pegarla en `SECRET_KEY` del `.env`:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

**PostgreSQL:** crear la base antes de ejecutar el seed, por ejemplo con `createdb -U postgres foodstore_db` o desde pgAdmin, y poner el usuario y la contraseña reales en `DATABASE_URL`.

**SQLite (alternativa para desarrollo):** reemplazar la línea por `DATABASE_URL=sqlite:///./foodstore.db`. No hace falta instalar nada más.

### Carga inicial de datos (seed)

```bash
python -m app.db.seed
```

Crea las tablas y carga los datos. Es **idempotente**: se puede ejecutar más de una vez sin duplicar.

| Usuario | Contraseña | Rol |
|---|---|---|
| **`admin`** | **`Admin1234!`** | admin |
| `cliente` | `Cliente1234` | user (para probar compras) |

Además carga **5 categorías** y **12 productos** con stock e imagen.

### Ejecución

```bash
uvicorn app.main:app --reload
```

- API: <http://localhost:8000/api/v1>
- Documentación Swagger: <http://localhost:8000/docs>
- Documentación ReDoc: <http://localhost:8000/redoc>

---

## Frontend

### Instalación y variables de entorno

```bash
cd frontend
pnpm install
# Windows:  copy .env.example .env
# Linux / macOS:  cp .env.example .env
```

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API, con el prefijo `/api/v1` | `http://localhost:8000/api/v1` |

### Ejecución

```bash
pnpm build   # verifica los tipos (tsc strict) y genera el build
pnpm dev     # servidor de desarrollo en http://localhost:5173
```

> El backend tiene que estar levantado. Abrir el frontend en `http://localhost:5173` (el mismo origen que `FRONTEND_ORIGIN`), así el navegador envía la cookie de sesión.

---

## Funcionalidades

**Cliente (rol `user`)**
- Registro e inicio de sesión (TanStack Form, validación en cliente y en servidor).
- Catálogo paginado en el servidor, con búsqueda por nombre, filtro por categoría, skeleton de carga y estado vacío.
- Carrito persistido en el navegador (Zustand + persist): cantidades, subtotales y total.
- Checkout con dirección de entrega, forma de pago (efectivo o transferencia) y notas.
- «Mis pedidos»: listado, detalle y cancelación mientras el pedido está **PENDIENTE**.

**Administrador (rol `admin`)**
- Resumen con tarjetas: pendientes, en preparación, entregados, cancelados, pedidos de hoy e ingresos de los entregados.
- ABM de categorías y productos (TanStack Table + TanStack Form), con cambio de stock y disponibilidad.
- Gestión de pedidos con filtro por estado y botones según la máquina de estados.
- Gestión de usuarios: activar y desactivar (no puede desactivarse a sí mismo).

**Reglas de negocio**
- **RN-01:** el pedido se crea en una sola transacción: valida que no haya productos repetidos, que cada producto exista, esté activo y disponible, y que haya stock; descuenta el stock y copia nombre y precio en cada línea. Si algo falla, no se guarda nada.
- **RN-02:** `PENDIENTE → EN_PREPARACION | CANCELADO`, `EN_PREPARACION → ENTREGADO | CANCELADO`. `ENTREGADO` y `CANCELADO` son terminales. Una transición inválida responde 400.
- **RN-03:** al cancelar se restituye el stock en la misma transacción.
- **RN-04:** el cliente solo ve y cancela sus pedidos (y solo en PENDIENTE); el admin ve todos.
- **RN-05:** las líneas y el total no cambian después de crear el pedido.
- **RN-06:** forma de pago `EFECTIVO` o `TRANSFERENCIA`; dirección de 5 a 200 caracteres.

## Arquitectura

### Backend: módulos por dominio y capas

```
backend/
├── app/
│   ├── main.py                 FastAPI, CORS con credenciales, routers bajo /api/v1
│   ├── core/
│   │   ├── config.py           Settings (pydantic-settings, lee .env)
│   │   ├── database.py         engine, create_all_tables, session_factory
│   │   ├── security.py         hash bcrypt, create_access_token, decode_access_token
│   │   ├── deps.py             get_current_user, get_current_active_user, require_role
│   │   ├── unit_of_work.py     UnitOfWork: commit / rollback / close en __exit__
│   │   ├── base_repository.py  BaseRepository[T]: get_by_id, get_all, add, delete
│   │   └── types.py            fechas UTC
│   ├── modules/
│   │   ├── auth/               router, service, schemas (usa el modelo Usuario)
│   │   ├── usuarios/           models, schemas, repository, unit_of_work, service, router
│   │   ├── categorias/         ídem
│   │   ├── productos/          ídem
│   │   └── pedidos/            ídem: RN-01 a RN-06 y mapa de transiciones
│   └── db/seed.py              seed idempotente
└── requirements.txt            versiones fijadas
```

Flujo: **Router → Service → Unit of Work → Repository → Model**. El Router obtiene el Service con `Depends(get_<modulo>_service)` y traduce las excepciones de dominio a `HTTPException`. El Service abre `with self.uow as uow:`, aplica las reglas y devuelve el schema de salida dentro del bloque. El **commit ocurre solo en el `__exit__` del Unit of Work**: ningún Service ni Router llama a `session.commit()`.

### Frontend: organización por features

```
frontend/src/
├── shared/      api/ (axiosInstance, handleApiError, queryClient), ui/, components/, layout/
├── features/    auth · categorias · productos · usuarios · pedidos
│                (cada una con pages/, components/, hooks/, api/, types/)
├── store/       authStore.ts, cartStore.ts (Zustand + persist)
├── routes/      AppRouter.tsx, ProtectedRoute.tsx
├── App.tsx      llama a checkSession al montar
└── main.tsx     QueryClientProvider
```

- **Estado del servidor:** TanStack Query (`useQuery` / `useMutation` con invalidación).
- **Estado del cliente:** Zustand. `authStore` persiste solo el usuario (con `partialize`), nunca el token. `cartStore` persiste el carrito.
- **Sesión:** el JWT viaja en la cookie HttpOnly `access_token`. Axios usa `withCredentials: true` y un interceptor que, ante un 401 o una cuenta desactivada, limpia el `authStore`. `ProtectedRoute` redirige a `/login` sin sesión y a `/unauthorized` sin el rol.

## Endpoints principales (`/api/v1`)

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/auth/register`, `/auth/token`, `/auth/logout` | Público |
| GET | `/auth/me` | Sesión |
| GET · POST | `/admin/usuarios`, `/admin/usuarios/{id}/activar`, `/admin/usuarios/{id}/desactivar` | admin |
| GET | `/categorias`, `/categorias/{id}` | Público |
| POST · PUT · DELETE | `/categorias`, `/categorias/{id}` | admin |
| GET | `/productos?skip&limit&search&categoria_id&disponible`, `/productos/{id}` | Público |
| POST · PUT · PATCH · DELETE | `/productos`, `/productos/{id}`, `/productos/{id}/stock` | admin |
| POST · GET | `/pedidos`, `/pedidos/{id}` | Sesión (dueño o admin) |
| GET | `/pedidos/resumen` | admin |
| PATCH | `/pedidos/{id}/estado` | admin |
| PATCH | `/pedidos/{id}/cancelar` | Dueño |

La documentación completa, con schemas y códigos de respuesta, está en `/docs` y `/redoc`.
