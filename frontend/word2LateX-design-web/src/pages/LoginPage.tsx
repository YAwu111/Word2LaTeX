import { Eye, EyeOff, LogIn } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { login } from '@/lib/api/auth'
import { saveSession, type StoredUser } from '@/lib/auth/session'
import {
  detectAccountType,
  getAccountTypeLabel,
  validateAccount,
  validatePassword,
} from '@/lib/validation/login'
import { cn } from '@/lib/utils'
import { ApiError } from '@/types/api'

interface LoginPageProps {
  onAuthSuccess?: (user: StoredUser) => void
}

export function LoginPage({ onAuthSuccess }: LoginPageProps) {
  const [account, setAccount] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [accountError, setAccountError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const accountType = detectAccountType(account)
  const accountTypeLabel = getAccountTypeLabel(accountType)

  function handleAccountBlur() {
    setAccountError(validateAccount(account))
  }

  function handlePasswordBlur() {
    setPasswordError(validatePassword(password))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextAccountError = validateAccount(account)
    const nextPasswordError = validatePassword(password)

    setAccountError(nextAccountError)
    setPasswordError(nextPasswordError)
    setSubmitError(null)

    if (nextAccountError || nextPasswordError) return

    setIsSubmitting(true)

    try {
      const result = await login({ account: account.trim(), password })
      saveSession({
        accessToken: result.token.accessToken,
        user: result.user,
      })
      onAuthSuccess?.(result.user)
    } catch (error) {
      setSubmitError(
        error instanceof ApiError ? error.message : '登入失败，请稍后重试',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      {submitError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {submitError}
        </p>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="account">账号</Label>
          {accountType && (
            <span className="text-xs text-white/60">
              已识别为{accountTypeLabel}
            </span>
          )}
        </div>
        <Input
          id="account"
          name="account"
          type="text"
          autoComplete="username"
          placeholder="用户名 / 邮箱 / 手机号"
          value={account}
          aria-invalid={accountError ? true : undefined}
          aria-describedby={accountError ? 'account-error' : undefined}
          onChange={(event) => {
            setAccount(event.target.value)
            if (accountError) setAccountError(null)
          }}
          onBlur={handleAccountBlur}
        />
        {accountError && (
          <p id="account-error" className="text-sm text-destructive">
            {accountError}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">密码</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="请输入密码（大于 6 位）"
            value={password}
            className="pr-10"
            aria-invalid={passwordError ? true : undefined}
            aria-describedby={
              passwordError ? 'password-error' : 'password-hint'
            }
            onChange={(event) => {
              setPassword(event.target.value)
              if (passwordError) setPasswordError(null)
            }}
            onBlur={handlePasswordBlur}
          />
          <button
            type="button"
            className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            aria-label={showPassword ? '隐藏密码' : '显示密码'}
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        <p
          id="password-hint"
          className={cn(
            'text-xs',
            password.length > 0 && password.length <= 6
              ? 'text-destructive'
              : 'text-muted-foreground',
          )}
        >
          {password.length > 0
            ? `当前 ${password.length} 位${password.length <= 6 ? '，需大于 6 位' : ''}`
            : '密码长度需大于 6 位'}
        </p>
        {passwordError && (
          <p id="password-error" className="text-sm text-destructive">
            {passwordError}
          </p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full gap-2"
        size="lg"
        disabled={isSubmitting}
      >
        <LogIn className="size-4" />
        {isSubmitting ? '登入中…' : '登入'}
      </Button>
    </form>
  )
}
