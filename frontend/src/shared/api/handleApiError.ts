import { isAxiosError } from 'axios'
import { API_URL } from './axiosInstance'

interface DetalleValidacion {
  msg?: string
  loc?: (string | number)[]
}

// Convierte el error de una petición en un mensaje para mostrar en pantalla,
// a partir del campo "detail" que devuelve FastAPI.
export function handleApiError(error: unknown): string {
  if (!isAxiosError(error)) {
    return error instanceof Error ? error.message : 'Ocurrió un error inesperado'
  }
  if (!error.response) {
    return `No se pudo conectar con el servidor (${API_URL}). ¿Está levantado el backend?`
  }
  const detail: unknown = (error.response.data as { detail?: unknown } | undefined)?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    // 422 de FastAPI: lista de errores de validación
    const mensajes = (detail as DetalleValidacion[])
      .map((d) => {
        const campo = d.loc?.at(-1)
        return campo !== undefined ? `${String(campo)}: ${d.msg ?? ''}` : (d.msg ?? '')
      })
      .filter(Boolean)
    if (mensajes.length > 0) return mensajes.join('. ')
  }
  return `Error ${error.response.status} al comunicarse con el servidor`
}

export function statusDeError(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined
}
