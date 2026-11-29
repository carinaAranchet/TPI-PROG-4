import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'

const claseLink = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-orange-100 text-orange-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`

function Navbar() {
  const usuario = useAuthStore((s) => s.usuario)
  const logout = useAuthStore((s) => s.logout)
  const cantidadCarrito = useCartStore((s) => s.cantidadTotal())
  const navigate = useNavigate()

  const cerrarSesion = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
          <span aria-hidden="true">🍔</span> Food Store
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-1">
          <NavLink to="/" end className={claseLink}>
            Catálogo
          </NavLink>
          <NavLink to="/carrito" className={claseLink}>
            Carrito
            {cantidadCarrito > 0 && (
              <span className="ml-1.5 rounded-full bg-orange-600 px-1.5 py-0.5 text-xs font-bold text-white">
                {cantidadCarrito}
              </span>
            )}
          </NavLink>
          {usuario && (
            <NavLink to="/mis-pedidos" className={claseLink}>
              Mis pedidos
            </NavLink>
          )}
          {/* El acceso al panel solo se muestra al admin (la protección real está en el backend) */}
          {usuario?.role === 'admin' && (
            <NavLink to="/admin" className={claseLink}>
              Panel admin
            </NavLink>
          )}
        </nav>

        {usuario ? (
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold text-slate-800">{usuario.full_name}</p>
              <p className="text-xs text-slate-500">
                @{usuario.username} ·{' '}
                <span className={usuario.role === 'admin' ? 'font-semibold text-orange-700' : ''}>
                  {usuario.role}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => void cerrarSesion()}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cerrar sesión
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Ingresar
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-orange-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-orange-700"
            >
              Registrarse
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}

export default Navbar
