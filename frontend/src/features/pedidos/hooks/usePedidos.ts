import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PRODUCTOS_KEY } from '@/features/productos/hooks/useProductos'
import { handleApiError } from '@/shared/api/handleApiError'
import { useNotificationStore } from '@/store/notificationStore'
import {
  cambiarEstadoPedido,
  cancelarPedido,
  createPedido,
  getPedidos,
  getResumenPedidos,
} from '../api/pedidos'
import type { EstadoPedido, FiltrosPedidos, PedidoCreate } from '../types/pedido'

export const PEDIDOS_KEY = ['pedidos'] as const
export const RESUMEN_KEY = ['pedidos', 'resumen'] as const

// Pedidos propios (user) o todos (admin), según la sesión
export function usePedidos(filtros: FiltrosPedidos) {
  return useQuery({
    queryKey: [...PEDIDOS_KEY, 'lista', filtros],
    queryFn: () => getPedidos(filtros),
    placeholderData: keepPreviousData,
  })
}

export function useResumenPedidos() {
  return useQuery({ queryKey: RESUMEN_KEY, queryFn: getResumenPedidos })
}

// Crear, cancelar o cambiar el estado de un pedido cambia el stock:
// se invalidan pedidos, resumen y productos.
function useInvalidarPedidosYStock() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: PEDIDOS_KEY })
    void queryClient.invalidateQueries({ queryKey: PRODUCTOS_KEY })
  }
}

export function useCrearPedido() {
  const invalidar = useInvalidarPedidosYStock()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: (datos: PedidoCreate) => createPedido(datos),
    onSuccess: (pedido) => {
      invalidar()
      notificar(`¡Pedido #${pedido.id} confirmado!`)
    },
  })
}

export function useCambiarEstadoPedido() {
  const invalidar = useInvalidarPedidosYStock()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: EstadoPedido }) =>
      cambiarEstadoPedido(id, estado),
    onSuccess: (pedido) => {
      invalidar()
      notificar(`Pedido #${pedido.id} actualizado`)
    },
    onError: (error) => notificar(handleApiError(error), 'error'),
  })
}

export function useCancelarPedido() {
  const invalidar = useInvalidarPedidosYStock()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: (id: number) => cancelarPedido(id),
    onSuccess: (pedido) => {
      invalidar()
      notificar(`Pedido #${pedido.id} cancelado`)
    },
    onError: (error) => notificar(handleApiError(error), 'error'),
  })
}
