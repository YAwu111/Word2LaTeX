export type AccountType = 'username' | 'email' | 'phone'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^1[3-9]\d{9}$/
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/

export function detectAccountType(value: string): AccountType | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (EMAIL_PATTERN.test(trimmed)) return 'email'
  if (PHONE_PATTERN.test(trimmed)) return 'phone'
  if (USERNAME_PATTERN.test(trimmed)) return 'username'
  return null
}

export function validateAccount(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return '请输入用户名、邮箱或手机号'

  const type = detectAccountType(trimmed)
  if (type) return null

  if (trimmed.includes('@')) return '邮箱格式不正确'
  if (/^\d+$/.test(trimmed)) return '手机号格式不正确，请输入 11 位中国大陆手机号'
  return '用户名需为 3-20 位字母、数字或下划线'
}

export function validateUsername(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return '请输入用户名'
  if (!USERNAME_PATTERN.test(trimmed)) {
    return '用户名需为 3-20 位字母、数字或下划线'
  }
  return null
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (!EMAIL_PATTERN.test(trimmed)) return '邮箱格式不正确'
  return null
}

export function validatePhone(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (!PHONE_PATTERN.test(trimmed)) return '手机号格式不正确，请输入 11 位中国大陆手机号'
  return null
}

export function validatePassword(value: string): string | null {
  if (!value) return '请输入密码'
  if (value.length <= 6) return '密码需大于 6 位'
  return null
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | null {
  if (!confirmPassword) return '请再次输入密码'
  if (confirmPassword !== password) return '两次输入的密码不一致'
  return null
}

export function validateRegisterContact(
  email: string,
  phone: string,
): string | null {
  if (!email.trim() && !phone.trim()) {
    return '请至少填写邮箱或手机号其中一项'
  }
  return validateEmail(email) ?? validatePhone(phone)
}

export function getAccountTypeLabel(type: AccountType | null): string {
  switch (type) {
    case 'email':
      return '邮箱'
    case 'phone':
      return '手机号'
    case 'username':
      return '用户名'
    default:
      return '账号'
  }
}
