import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/router/paths'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100svh-8rem)] max-w-lg flex-col items-center justify-center px-6 py-12 text-center">
      <p className="mb-2 text-sm font-medium tracking-widest text-white/70 uppercase">
        404
      </p>
      <h1 className="mb-3 text-3xl font-semibold text-white">页面不存在</h1>
      <p className="mb-8 text-muted-foreground">
        您访问的地址不存在或已被移除，请返回首页继续浏览。
      </p>
      <Button asChild>
        <Link to={ROUTES.home}>返回首页</Link>
      </Button>
    </div>
  )
}
