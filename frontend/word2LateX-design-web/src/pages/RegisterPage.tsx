import { Eye, EyeOff, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { register } from '@/lib/api/auth'
import { saveSession, type StoredUser } from '@/lib/auth/session'
import {
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validatePhone,
  validateRegisterContact,
  validateUsername,
} from '@/lib/validation/login'
import { cn } from '@/lib/utils'
import { ApiError } from '@/types/api'

interface RegisterPageProps {
  onAuthSuccess?: (user: StoredUser) => void
}

export function RegisterPage({ onAuthSuccess }: RegisterPageProps) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string | null>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function setFieldError(field: string, message: string | null) {
    setErrors((prev) => ({ ...prev, [field]: message }))
  }

  function validateAll() {
    const nextErrors = {
      username: validateUsername(username),
      email: validateEmail(email),
      phone: validatePhone(phone),
      contact: validateRegisterContact(email, phone),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    }
    setErrors(nextErrors)
    return Object.values(nextErrors).every((error) => !error)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)
    if (!validateAll()) return

    setIsSubmitting(true)

    try {
      const result = await register({
        username: username.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        password,
      })
      saveSession({
        accessToken: result.token.accessToken,
        user: result.user,
      })
      onAuthSuccess?.(result.user)
    } catch (error) {
      setSubmitError(
        error instanceof ApiError ? error.message : '注册失败，请稍后重试',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      {submitError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {submitError}
        </p>
      )}

      <div className="space-y-2">
        <Label htmlFor="username">用户名</Label>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          placeholder="3-20 位字母、数字或下划线"
          value={username}
          aria-invalid={errors.username ? true : undefined}
          onChange={(event) => {
            setUsername(event.target.value)
            if (errors.username) setFieldError('username', null)
          }}
          onBlur={() => setFieldError('username', validateUsername(username))}
        />
        {errors.username && (
          <p className="text-sm text-destructive">{errors.username}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">邮箱</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="example@mail.com（邮箱或手机号至少填一项）"
          value={email}
          aria-invalid={errors.email || errors.contact ? true : undefined}
          onChange={(event) => {
            setEmail(event.target.value)
            if (errors.email || errors.contact) {
              setFieldError('email', null)
              setFieldError('contact', null)
            }
          }}
          onBlur={() => {
            setFieldError('email', validateEmail(email))
            setFieldError('contact', validateRegisterContact(email, phone))
          }}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">手机号</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="11 位中国大陆手机号"
          value={phone}
          aria-invalid={errors.phone || errors.contact ? true : undefined}
          onChange={(event) => {
            setPhone(event.target.value)
            if (errors.phone || errors.contact) {
              setFieldError('phone', null)
              setFieldError('contact', null)
            }
          }}
          onBlur={() => {
            setFieldError('phone', validatePhone(phone))
            setFieldError('contact', validateRegisterContact(email, phone))
          }}
        />
        {errors.phone && (
          <p className="text-sm text-destructive">{errors.phone}</p>
        )}
        {errors.contact && !errors.email && !errors.phone && (
          <p className="text-sm text-destructive">{errors.contact}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="register-password">密码</Label>
        <div className="relative">
          <Input
            id="register-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="请输入密码（大于 6 位）"
            value={password}
            className="pr-10"
            aria-invalid={errors.password ? true : undefined}
            onChange={(event) => {
              setPassword(event.target.value)
              if (errors.password) setFieldError('password', null)
            }}
            onBlur={() => setFieldError('password', validatePassword(password))}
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
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirm-password">确认密码</Label>
        <div className="relative">
          <Input
            id="confirm-password"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="请再次输入密码"
            value={confirmPassword}
            className="pr-10"
            aria-invalid={errors.confirmPassword ? true : undefined}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              if (errors.confirmPassword) setFieldError('confirmPassword', null)
            }}
            onBlur={() =>
              setFieldError(
                'confirmPassword',
                validateConfirmPassword(password, confirmPassword),
              )
            }
          />
          <button
            type="button"
            className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            aria-label={showConfirmPassword ? '隐藏密码' : '显示密码'}
            onClick={() => setShowConfirmPassword((prev) => !prev)}
          >
            {showConfirmPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-sm text-destructive">{errors.confirmPassword}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full gap-2"
        size="lg"
        disabled={isSubmitting}
      >
        <UserPlus className="size-4" />
        {isSubmitting ? '注册中…' : '注册'}
      </Button>
    </form>
  )
}
