import { BrowserRouter } from 'react-router-dom'

import { AuthProvider, useAuth } from '@/components/auth/AuthProvider'
import { AppRouter } from '@/router'

function AppContent() {
  const { isBootstrapping } = useAuth()

  if (isBootstrapping) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        加载中…
      </div>
    )
  }

  return <AppRouter />
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
