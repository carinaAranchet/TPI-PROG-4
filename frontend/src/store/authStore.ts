import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import * as authApi from '@/features/auth/api/auth'
import type { LoginCredentials, Rol, UserPublic } from '@/features/auth/types/auth'
import { queryClient } from '@/shared/api/queryClient'

// Datos del usuario que guarda el cliente: nombre, email y rol. NUNCA el token,
// que viaja solo en la cookie HttpOnly (JavaScript no puede leerla).
export interface UsuarioSesion {
  id: number
  username: string
  full_name: string
  email: string
  role: Rol
}

interface AuthState {
  usuario: UsuarioSesion | null
  // true mientras checkSession confirma la sesión con GET /auth/me
  cargando: boolean
  login: (credenciales: LoginCredentials) => Promise<UsuarioSesion>
  logout: () => Promise<void>
  checkSession: () => Promise<void>
  limpiarSesion: () => void
}

function aUsuarioSesion({ id, username, full_name, email, role }: UserPublic): UsuarioSesion {
  return { id, username, full_name, email, role }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      cargando: true,

      // POST /auth/token (el backend fija la cookie) y luego GET /auth/me
      login: async (credenciales) => {
        await authApi.login(credenciales)
        const usuario = aUsuarioSesion(await authApi.getMe())
        queryClient.clear() // no mezclar datos cacheados de otra sesión
        set({ usuario, cargando: false })
        return usuario
      },

      // POST /auth/logout (el backend borra la cookie) y se limpia el store
      logout: async () => {
        try {
          await authApi.logout()
        } finally {
          useAuthStore.getState().limpiarSesion()
        }
      },

      // Se llama una sola vez al montar la aplicación (App.tsx)
      checkSession: async () => {
        set({ cargando: true })
        try {
          const usuario = aUsuarioSesion(await authApi.getMe())
          set({ usuario, cargando: false })
        } catch {
          // 401: no hay sesión o la cookie venció
          set({ usuario: null, cargando: false })
        }
      },

      // La usan logout y el interceptor de Axios (ante un 401)
      limpiarSesion: () => {
        queryClient.clear()
        set({ usuario: null, cargando: false })
      },
    }),
    {
      name: 'foodstore-auth',
      storage: createJSONStorage(() => localStorage),
      // Solo se persiste el usuario (nombre, email y rol); nunca el token
      partialize: (estado) => ({ usuario: estado.usuario }),
    },
  ),
)
