import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Rol } from '@/features/auth/types/auth'
import { useAuthStore } from '@/store/authStore'

interface ProtectedRouteProps {
  // Roles permitidos. Si no se indica, alcanza con tener sesión.
  roles?: Rol[]
}

// Protege las rutas hijas (se muestran con <Outlet />). Organiza la navegación,
// pero la protección real está en el backend (401 / 403 en cada petición).
function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const usuario = useAuthStore((s) => s.usuario)
  const cargando = useAuthStore((s) => s.cargando)
  const location = useLocation()

  // 1. checkSession todavía está confirmando la sesión con GET /auth/me
  if (cargando) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-20 text-slate-500">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-orange-200 border-t-orange-600" />
        <p className="text-sm">Verificando la sesión…</p>
      </div>
    )
  }

  // 2. Sin sesión: al login, recordando a dónde quería ir
  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />
  }

  // 3. Con sesión pero sin el rol: acceso denegado
  if (roles && !roles.includes(usuario.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
