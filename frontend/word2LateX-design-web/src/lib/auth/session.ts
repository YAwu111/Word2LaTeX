const TOKEN_KEY = 'word2latex_access_token'
const USER_KEY = 'word2latex_user'

export interface StoredUser {
  id: string
  username: string
  email: string | null
  phone: string | null
  registeredAt: string
}

export interface AuthSession {
  accessToken: string
  user: StoredUser
}

export function saveSession(session: AuthSession) {
  localStorage.setItem(TOKEN_KEY, session.accessToken)
  localStorage.setItem(USER_KEY, JSON.stringify(session.user))
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser(): StoredUser | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as StoredUser
  } catch {
    return null
  }
}

export function getSession(): AuthSession | null {
  const accessToken = getAccessToken()
  const user = getStoredUser()
  if (!accessToken || !user) return null
  return { accessToken, user }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function hasSession(): boolean {
  return Boolean(getAccessToken() && getStoredUser())
}
