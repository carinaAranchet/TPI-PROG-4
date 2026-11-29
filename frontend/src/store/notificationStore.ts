import { create } from 'zustand'

export type TipoNotificacion = 'exito' | 'error'

interface Notificacion {
  id: number
  mensaje: string
  tipo: TipoNotificacion
}

interface NotificationState {
  notificacion: Notificacion | null
  notificar: (mensaje: string, tipo?: TipoNotificacion) => void
  cerrar: () => void
}

let temporizador: ReturnType<typeof setTimeout> | undefined

// Estado del cliente para el aviso flotante (toast) tras una mutación
export const useNotificationStore = create<NotificationState>()((set) => ({
  notificacion: null,
  notificar: (mensaje, tipo = 'exito') => {
    clearTimeout(temporizador)
    set({ notificacion: { id: Date.now(), mensaje, tipo } })
    temporizador = setTimeout(() => set({ notificacion: null }), 3500)
  },
  cerrar: () => {
    clearTimeout(temporizador)
    set({ notificacion: null })
  },
}))
