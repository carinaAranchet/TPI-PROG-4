import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { handleApiError } from '@/shared/api/handleApiError'
import { useNotificationStore } from '@/store/notificationStore'
import { activarUsuario, desactivarUsuario, getUsuarios } from '../api/usuarios'

export const USUARIOS_KEY = ['usuarios'] as const

export function useUsuarios() {
  return useQuery({ queryKey: USUARIOS_KEY, queryFn: getUsuarios })
}

// Activar y desactivar: useMutation + invalidación del listado
export function useCambiarEstadoUsuario() {
  const queryClient = useQueryClient()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: ({ id, activar }: { id: number; activar: boolean }) =>
      activar ? activarUsuario(id) : desactivarUsuario(id),
    onSuccess: (usuario) => {
      void queryClient.invalidateQueries({ queryKey: USUARIOS_KEY })
      notificar(`Usuario "${usuario.username}" ${usuario.disabled ? 'desactivado' : 'activado'}`)
    },
    onError: (error) => notificar(handleApiError(error), 'error'),
  })
}
