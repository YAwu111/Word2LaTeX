import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import { fetchProfile } from '@/lib/api/auth'
import {
  clearSession,
  getSession,
  hasSession,
  type StoredUser,
} from '@/lib/auth/session'

interface AuthContextValue {
  isAuthenticated: boolean
  currentUser: StoredUser | null
  isBootstrapping: boolean
  setUser: (user: StoredUser) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(hasSession())
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(
    () => getSession()?.user ?? null,
  )
  const [isBootstrapping, setIsBootstrapping] = useState(hasSession())

  useEffect(() => {
    if (!hasSession()) {
      setIsBootstrapping(false)
      return
    }

    fetchProfile()
      .then((user) => {
        setCurrentUser(user)
        setIsAuthenticated(true)
      })
      .catch(() => {
        clearSession()
        setCurrentUser(null)
        setIsAuthenticated(false)
      })
      .finally(() => setIsBootstrapping(false))
  }, [])

  const setUser = useCallback((user: StoredUser) => {
    setCurrentUser(user)
    setIsAuthenticated(true)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setCurrentUser(null)
    setIsAuthenticated(false)
  }, [])

  const value = useMemo(
    () => ({
      isAuthenticated,
      currentUser,
      isBootstrapping,
      setUser,
      logout,
    }),
    [isAuthenticated, currentUser, isBootstrapping, setUser, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
