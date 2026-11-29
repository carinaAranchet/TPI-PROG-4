import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { handleApiError } from '@/shared/api/handleApiError'
import { useNotificationStore } from '@/store/notificationStore'
import {
  createProducto,
  deleteProducto,
  getProductos,
  updateProducto,
  updateStock,
} from '../api/productos'
import type {
  FiltrosProductos,
  ProductoCreate,
  ProductoStockUpdate,
  ProductoUpdate,
} from '../types/producto'

export const PRODUCTOS_KEY = ['productos'] as const

// Listado paginado en el servidor. La queryKey incluye los filtros: cada
// combinación (página, búsqueda, categoría) tiene su propia entrada en caché.
export function useProductos(filtros: FiltrosProductos) {
  return useQuery({
    queryKey: [...PRODUCTOS_KEY, filtros],
    queryFn: () => getProductos(filtros),
    // Mientras llega la página nueva se sigue mostrando la anterior
    placeholderData: keepPreviousData,
  })
}

function useInvalidarProductos() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: PRODUCTOS_KEY })
}

export function useCrearProducto() {
  const invalidar = useInvalidarProductos()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: (datos: ProductoCreate) => createProducto(datos),
    onSuccess: (producto) => {
      void invalidar()
      notificar(`Producto "${producto.nombre}" creado`)
    },
  })
}

export function useEditarProducto() {
  const invalidar = useInvalidarProductos()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: ({ id, datos }: { id: number; datos: ProductoUpdate }) => updateProducto(id, datos),
    onSuccess: (producto) => {
      void invalidar()
      notificar(`Producto "${producto.nombre}" actualizado`)
    },
  })
}

export function useActualizarStock() {
  const invalidar = useInvalidarProductos()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: ({ id, datos }: { id: number; datos: ProductoStockUpdate }) =>
      updateStock(id, datos),
    onSuccess: (producto) => {
      void invalidar()
      notificar(`Stock de "${producto.nombre}": ${producto.stock} u.`)
    },
  })
}

export function useEliminarProducto() {
  const invalidar = useInvalidarProductos()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: (id: number) => deleteProducto(id),
    onSuccess: () => {
      void invalidar()
      notificar('Producto dado de baja')
    },
    onError: (error) => notificar(handleApiError(error), 'error'),
  })
}
