export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
}

export interface AuthToken {
  accessToken: string
  tokenType: string
  expiresIn: string
}

export interface AuthUser {
  id: string
  username: string
  email: string | null
  phone: string | null
  registeredAt: string
}

export interface AuthResult {
  token: AuthToken
  user: AuthUser
}

export interface DocumentRecord {
  id: string
  originalName: string
  mimeType: string
  size: number
  status: 'pending' | 'processing' | 'completed' | 'failed'
  latexPath: string | null
  errorMessage: string | null
  createdAt: string
  updatedAt: string
}

export class ApiError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ApiError'
  }
}
