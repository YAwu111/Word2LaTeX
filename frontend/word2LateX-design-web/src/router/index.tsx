import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'

import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { MainLayout } from '@/components/layout/MainLayout'
import { PageLoader } from '@/components/layout/PageLoader'
import { ROUTES } from '@/router/paths'

const HomePage = lazy(() =>
  import('@/pages/HomePage').then((module) => ({ default: module.HomePage })),
)
const UploadPage = lazy(() =>
  import('@/pages/UploadPage').then((module) => ({
    default: module.UploadPage,
  })),
)
const ConversionResultPage = lazy(() =>
  import('@/pages/ConversionResultPage').then((module) => ({
    default: module.ConversionResultPage,
  })),
)
const AuthPage = lazy(() =>
  import('@/pages/AuthPage').then((module) => ({ default: module.AuthPage })),
)
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((module) => ({
    default: module.NotFoundPage
  })),
)

export function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path={ROUTES.home} element={<HomePage />} />
          <Route
            path={ROUTES.upload}
            element={
              <ProtectedRoute>
                <UploadPage />
              </ProtectedRoute>
            }
          />
          <Route path={ROUTES.result} element={<ConversionResultPage />} />
          <Route path={ROUTES.auth.login} element={<AuthPage tab="login" />} />
          <Route
            path={ROUTES.auth.register}
            element={<AuthPage tab="register" />}
          />
          <Route
            path="/auth"
            element={<Navigate to={ROUTES.auth.login} replace />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
