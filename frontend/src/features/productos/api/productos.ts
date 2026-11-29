import { axiosInstance } from '@/shared/api/axiosInstance'
import type {
  FiltrosProductos,
  ProductoCreate,
  ProductoRead,
  ProductosPaginados,
  ProductoStockUpdate,
  ProductoUpdate,
} from '../types/producto'

export async function getProductos(filtros: FiltrosProductos): Promise<ProductosPaginados> {
  // Los filtros vacíos no se envían
  const params: Record<string, string | number | boolean> = {
    skip: filtros.skip,
    limit: filtros.limit,
  }
  if (filtros.search) params.search = filtros.search
  if (filtros.categoria_id !== undefined) params.categoria_id = filtros.categoria_id
  if (filtros.disponible !== undefined) params.disponible = filtros.disponible
  const { data } = await axiosInstance.get<ProductosPaginados>('/productos', { params })
  return data
}

export async function createProducto(datos: ProductoCreate): Promise<ProductoRead> {
  const { data } = await axiosInstance.post<ProductoRead>('/productos', datos)
  return data
}

export async function updateProducto(id: number, datos: ProductoUpdate): Promise<ProductoRead> {
  const { data } = await axiosInstance.put<ProductoRead>(`/productos/${id}`, datos)
  return data
}

export async function updateStock(id: number, datos: ProductoStockUpdate): Promise<ProductoRead> {
  const { data } = await axiosInstance.patch<ProductoRead>(`/productos/${id}/stock`, datos)
  return data
}

export async function deleteProducto(id: number): Promise<void> {
  await axiosInstance.delete(`/productos/${id}`)
}
