import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from '@/components/auth/AuthProvider'
import { ROUTES, UPLOAD_AUTH_HINT } from '@/router/paths'

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.auth.login}
        replace
        state={{
          from: location.pathname,
          hint: UPLOAD_AUTH_HINT,
        }}
      />
    )
  }

  return children
}
