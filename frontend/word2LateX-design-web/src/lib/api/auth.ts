import { apiRequest } from '@/lib/api/client'
import type { AuthResult } from '@/types/api'

export interface LoginPayload {
  account: string
  password: string
}

export interface RegisterPayload {
  username: string
  email?: string
  phone?: string
  password: string
}

export function login(payload: LoginPayload) {
  return apiRequest<AuthResult>('/auth/login', {
    method: 'POST',
    body: payload,
  })
}

export function register(payload: RegisterPayload) {
  const body: RegisterPayload = {
    username: payload.username,
    password: payload.password,
  }

  if (payload.email?.trim()) {
    body.email = payload.email.trim()
  }

  if (payload.phone?.trim()) {
    body.phone = payload.phone.trim()
  }

  return apiRequest<AuthResult>('/auth/register', {
    method: 'POST',
    body,
  })
}

export function fetchProfile() {
  return apiRequest<AuthResult['user']>('/auth/profile', {
    method: 'GET',
    auth: true,
  })
}
