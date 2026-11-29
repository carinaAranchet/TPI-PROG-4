import { QueryClient } from '@tanstack/react-query'
import { statusDeError } from './handleApiError'

// Instancia única de TanStack Query: guarda la caché del estado del servidor.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Los errores de sesión o permisos no se arreglan reintentando
      retry: (fallos, error) => {
        const status = statusDeError(error)
        if (status !== undefined && status >= 400 && status < 500) return false
        return fallos < 2
      },
    },
  },
})
