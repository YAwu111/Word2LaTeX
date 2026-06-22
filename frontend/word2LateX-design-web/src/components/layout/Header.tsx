import { FileText, LogOut } from 'lucide-react'
import { motion } from 'motion/react'
import { useLocation, useNavigate } from 'react-router-dom'

import type { StoredUser } from '@/lib/auth/session'
import { cn } from '@/lib/utils'
import { ROUTES } from '@/router/paths'

interface HeaderProps {
  isAuthenticated: boolean
  currentUser: StoredUser | null
  onLogout: () => void
}

export function Header({
  isAuthenticated,
  currentUser,
  onLogout,
}: HeaderProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const isUploadActive =
    pathname === ROUTES.upload || pathname === ROUTES.result
  const isAuthActive = pathname.startsWith('/auth')

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <button
          type="button"
          className="flex items-center gap-3 text-left"
          onClick={() => navigate(ROUTES.home)}
        >
          <div className="flex size-9 items-center justify-center rounded-lg border border-white/30 bg-white/10">
            <FileText className="size-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-foreground">
              Word2LaTeX
            </p>
            <p className="text-xs text-muted-foreground">AI 智能排版转换</p>
          </div>
        </button>

        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <button
            type="button"
            className={cn(
              'transition-colors hover:text-white',
              isUploadActive ? 'font-medium text-white' : undefined,
            )}
            onClick={() => navigate(ROUTES.upload)}
          >
            上传文档
          </button>

          {isAuthenticated && currentUser ? (
            <div className="flex items-center gap-4">
              <span className="text-white/80">{currentUser.username}</span>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                onClick={onLogout}
              >
                <LogOut className="size-4" />
                退出
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={cn(
                'transition-colors hover:text-white',
                isAuthActive && 'font-medium text-white',
              )}
              onClick={() => navigate(ROUTES.auth.login)}
            >
              登入/注册
            </button>
          )}
        </nav>
      </div>
    </motion.header>
  )
}
