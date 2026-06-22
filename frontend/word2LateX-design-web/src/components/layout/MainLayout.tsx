import { Outlet, useNavigate } from 'react-router-dom'

import { useAuth } from '@/components/auth/AuthProvider'
import { ROUTES } from '@/router/paths'

import { Footer } from './Footer'
import { Header } from './Header'

export function MainLayout() {
  const { isAuthenticated, currentUser, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate(ROUTES.home)
  }

  return (
    <div className="relative flex min-h-svh flex-col">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.07)_0%,_transparent_50%)]"
      />
      <Header
        isAuthenticated={isAuthenticated}
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      <main className="relative flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
