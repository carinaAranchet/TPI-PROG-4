import { axiosInstance } from '@/shared/api/axiosInstance'
import type { LoginCredentials, MessageResponse, UserCreate, UserPublic } from '../types/auth'

// POST /auth/token con formulario OAuth2. El backend fija la cookie HttpOnly;
// el cuerpo de la respuesta NO trae el token.
export async function login({ username, password }: LoginCredentials): Promise<MessageResponse> {
  const form = new URLSearchParams({ username, password })
  const { data } = await axiosInstance.post<MessageResponse>('/auth/token', form)
  return data
}

export async function register(datos: UserCreate): Promise<UserPublic> {
  const { data } = await axiosInstance.post<UserPublic>('/auth/register', datos)
  return data
}

export async function logout(): Promise<MessageResponse> {
  const { data } = await axiosInstance.post<MessageResponse>('/auth/logout')
  return data
}

export async function getMe(): Promise<UserPublic> {
  const { data } = await axiosInstance.get<UserPublic>('/auth/me')
  return data
}
