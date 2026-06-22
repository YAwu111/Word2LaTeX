import { motion } from 'motion/react'
import { useNavigate, useLocation } from 'react-router-dom'

import { useAuth } from '@/components/auth/AuthProvider'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import type { StoredUser } from '@/lib/auth/session'
import type { AuthTab } from '@/types/app'
import type { AuthLocationState } from '@/types/router'
import { ROUTES } from '@/router/paths'
import { cn } from '@/lib/utils'

interface AuthPageProps {
  tab: AuthTab
}

const tabs: { id: AuthTab; label: string; path: string }[] = [
  { id: 'login', label: '登入', path: ROUTES.auth.login },
  { id: 'register', label: '注册', path: ROUTES.auth.register },
]

export function AuthPage({ tab }: AuthPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { setUser } = useAuth()
  const { hint, from } = (location.state as AuthLocationState | null) ?? {}

  function handleAuthSuccess(user: StoredUser) {
    setUser(user)
    navigate(from ?? ROUTES.home, { replace: true })
  }

  return (
    <div className="mx-auto flex min-h-[calc(100svh-8rem)] max-w-md items-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <Card className="border-border/80 bg-card/70 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-white">登入 / 注册</CardTitle>
            <CardDescription>
              {tab === 'login'
                ? '支持用户名、邮箱或手机号登入'
                : '创建账号后即可上传并转换文档'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {hint && (
              <div className="rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-sm text-white/80">
                {hint}
              </div>
            )}

            <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-background/40 p-1">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={cn(
                    'rounded-md py-2 text-sm font-medium transition-colors',
                    tab === item.id
                      ? 'bg-white text-background shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                  onClick={() =>
                    navigate(item.path, {
                      replace: true,
                      state: location.state,
                    })
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab === 'login' ? (
              <LoginPage onAuthSuccess={handleAuthSuccess} />
            ) : (
              <RegisterPage onAuthSuccess={handleAuthSuccess} />
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
