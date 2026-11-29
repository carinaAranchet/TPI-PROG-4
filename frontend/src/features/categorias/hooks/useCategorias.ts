import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { handleApiError } from '@/shared/api/handleApiError'
import { useNotificationStore } from '@/store/notificationStore'
import {
  createCategoria,
  deleteCategoria,
  getCategorias,
  updateCategoria,
} from '../api/categorias'
import type { CategoriaCreate, CategoriaUpdate } from '../types/categoria'

export const CATEGORIAS_KEY = ['categorias'] as const

export function useCategorias() {
  return useQuery({ queryKey: CATEGORIAS_KEY, queryFn: getCategorias })
}

// Al cambiar una categoría también cambian los productos que la muestran
function useInvalidarCatalogo() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: CATEGORIAS_KEY })
    void queryClient.invalidateQueries({ queryKey: ['productos'] })
  }
}

export function useCrearCategoria() {
  const invalidar = useInvalidarCatalogo()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: (datos: CategoriaCreate) => createCategoria(datos),
    onSuccess: (categoria) => {
      invalidar()
      notificar(`Categoría "${categoria.nombre}" creada`)
    },
  })
}

export function useEditarCategoria() {
  const invalidar = useInvalidarCatalogo()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: ({ id, datos }: { id: number; datos: CategoriaUpdate }) =>
      updateCategoria(id, datos),
    onSuccess: (categoria) => {
      invalidar()
      notificar(`Categoría "${categoria.nombre}" actualizada`)
    },
  })
}

export function useEliminarCategoria() {
  const invalidar = useInvalidarCatalogo()
  const notificar = useNotificationStore((s) => s.notificar)
  return useMutation({
    mutationFn: (id: number) => deleteCategoria(id),
    onSuccess: () => {
      invalidar()
      notificar('Categoría dada de baja')
    },
    onError: (error) => notificar(handleApiError(error), 'error'),
  })
}
