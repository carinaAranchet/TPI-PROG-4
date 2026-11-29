import axios, { type AxiosError } from 'axios'
import { useAuthStore } from '@/store/authStore'

// URL base de la API (frontend/.env). Incluye el prefijo /api/v1.
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1'

const CUENTA_DESACTIVADA = 'Cuenta de usuario desactivada'

// Peticiones cuyo 401 NO cierra la sesión: el login (credenciales incorrectas)
// y /auth/me (lo resuelve checkSession al montar la aplicación)
const RUTAS_SIN_LIMPIEZA = ['/auth/token', '/auth/me']

interface ErrorBody {
  detail?: unknown
}

// Instancia única de Axios: TODAS las peticiones del frontend pasan por acá.
// withCredentials: el navegador envía la cookie HttpOnly access_token en cada
// petición. El frontend nunca lee ni guarda el token.
export const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
})

// Interceptor de respuesta: ante un 401 (sesión vencida o inexistente) o un 400
// «Cuenta de usuario desactivada», limpia el authStore. ProtectedRoute, al
// quedar sin usuario, lleva la aplicación a /login.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ErrorBody>) => {
    const status = error.response?.status
    const url = error.config?.url ?? ''
    const sinLimpieza = RUTAS_SIN_LIMPIEZA.some((ruta) => url.startsWith(ruta))
    const desactivada = status === 400 && error.response?.data?.detail === CUENTA_DESACTIVADA

    if ((status === 401 && !sinLimpieza) || desactivada) {
      useAuthStore.getState().limpiarSesion()
    }
    return Promise.reject(error)
  },
)
