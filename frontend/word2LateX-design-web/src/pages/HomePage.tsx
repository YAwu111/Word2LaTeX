import { Upload } from 'lucide-react'
import { motion } from 'motion/react'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '@/components/auth/AuthProvider'
import { HeroYawuBanner } from '@/components/effects/HeroYawuBanner'
import { MouseReactiveTitle } from '@/components/effects/MouseReactiveTitle'
import { Button } from '@/components/ui/button'
import { ROUTES, UPLOAD_AUTH_HINT } from '@/router/paths'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

const features = [
  {
    title: 'Word 文档解析',
    description: '读取 .docx 文件，提取字间距、行高等排版参数',
  },
  {
    title: '排版数据分析',
    description: '结构化呈现文档样式，为 LaTeX 转换提供精确依据',
  },
  {
    title: 'AI 智能转换',
    description: '对接后台 AI Server，将 Word 内容高质量转为 LaTeX',
  },
] as const

export function HomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  function handleUploadClick() {
    if (isAuthenticated) {
      navigate(ROUTES.upload)
      return
    }
    navigate(ROUTES.auth.login, {
      state: {
        from: ROUTES.upload,
        hint: UPLOAD_AUTH_HINT,
      },
    })
  }

  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 z-20">
        <HeroYawuBanner />
      </div>

      <div
        className="pointer-events-none relative z-10 mx-auto max-w-6xl px-6 pb-16 pt-[300px]"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, transparent 8%, black 28%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, transparent 8%, black 28%)',
        }}
      >
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-auto mb-16 text-center"
        >
          <p className="mb-4 text-sm font-medium tracking-widest text-white/80 uppercase">
            Intelligent Document Conversion
          </p>

          <MouseReactiveTitle
            timeScale={1.8}
            spotlightRadius={160}
            className="mb-4 text-4xl text-white md:text-5xl"
          >
            Word to LaTeX
            <span className="block">Faithfully Reproduce the Layout​</span>
          </MouseReactiveTitle>

          <p className="mx-auto mb-8 max-w-2xl text-muted-foreground">
            上传 Word 文档，自动分析字间距与行高等排版数据，通过 AI
            引擎生成高质量 LaTeX 代码。
          </p>

          <Button size="lg" className="gap-2" onClick={handleUploadClick}>
            <Upload className="size-4" />
            上传 Word 文档
          </Button>
        </motion.section>

        <div className="pointer-events-auto grid gap-6 md:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 * (index + 1) }}
            >
              <Card className="h-full border-border/80 bg-card/60 backdrop-blur-sm transition-colors hover:border-white/30">
                <CardHeader>
                  <CardTitle className="text-white">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-1 w-12 rounded-full bg-gradient-to-r from-white/90 to-white/50" />
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
