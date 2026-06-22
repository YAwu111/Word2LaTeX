export const ROUTES = {
  home: '/',
  upload: '/upload',
  result: '/result',
  auth: {
    login: '/auth/login',
    register: '/auth/register',
  },
} as const

export const UPLOAD_AUTH_HINT = '上传文档需要先登入或注册账号'
