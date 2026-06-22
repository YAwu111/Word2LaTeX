import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'

import { DocxPreview } from '@/components/conversion/DocxPreview'
import {
  LayoutSettingsFlyout,
  LayoutSettingsMobileTrigger,
} from '@/components/conversion/LayoutSettingsFlyout'
import { LatexPreview } from '@/components/conversion/LatexPreview'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useDocumentPolling } from '@/hooks/useDocumentPolling'
import {
  downloadDocumentFile,
  fetchDocumentLatex,
} from '@/lib/api/documents'
import { formatFileSize } from '@/lib/format/file-size'
import { cn } from '@/lib/utils'
import type { ConversionSession } from '@/types/app'
import type { ResultLocationState } from '@/types/router'
import { ROUTES } from '@/router/paths'
import { ApiError } from '@/types/api'
import {
  DEFAULT_LAYOUT_SETTINGS,
  type DocumentLayoutSettings,
} from '@/types/layout'

interface ConversionResultContentProps {
  session: ConversionSession
  onUploadAnother: () => void
}

const statusMeta = {
  pending: {
    label: '排队中',
    className: 'text-amber-300 bg-amber-500/10 border-amber-500/30',
  },
  processing: {
    label: '转换中',
    className: 'text-sky-300 bg-sky-500/10 border-sky-500/30',
  },
  completed: {
    label: '已完成',
    className: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30',
  },
  failed: {
    label: '转换失败',
    className: 'text-destructive bg-destructive/10 border-destructive/30',
  },
} as const

export function ConversionResultPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const session = (location.state as ResultLocationState | null)?.session

  if (!session) {
    return <Navigate to={ROUTES.upload} replace />
  }

  return (
    <ConversionResultContent
      session={session}
      onUploadAnother={() => navigate(ROUTES.upload)}
    />
  )
}

function ConversionResultContent({
  session,
  onUploadAnother,
}: ConversionResultContentProps) {
  const [layoutSettings, setLayoutSettings] = useState<DocumentLayoutSettings>(
    DEFAULT_LAYOUT_SETTINGS,
  )
  const [layoutMobileOpen, setLayoutMobileOpen] = useState(false)

  const document = useDocumentPolling(session.document)
  const [latexContent, setLatexContent] = useState<string | null>(null)
  const [latexFileName, setLatexFileName] = useState(
    `${session.document.originalName.replace(/\.docx$/i, '')}.tex`,
  )
  const [latexLoading, setLatexLoading] = useState(
    document.status !== 'completed' && document.status !== 'failed',
  )
  const [latexError, setLatexError] = useState<string | null>(null)

  useEffect(() => {
    if (document.status === 'failed') {
      setLatexLoading(false)
      setLatexError(document.errorMessage ?? '文档转换失败')
      return
    }

    if (document.status !== 'completed') {
      setLatexLoading(true)
      setLatexError(null)
      return
    }

    let cancelled = false
    setLatexLoading(true)
    setLatexError(null)

    fetchDocumentLatex(document.id)
      .then((result) => {
        if (cancelled) return
        setLatexContent(result.content)
        setLatexFileName(result.fileName)
        setLatexLoading(false)
      })
      .catch((error) => {
        if (cancelled) return
        setLatexLoading(false)
        setLatexError(
          error instanceof ApiError ? error.message : 'LaTeX 内容加载失败',
        )
      })

    return () => {
      cancelled = true
    }
  }, [document.id, document.status, document.errorMessage])

  const status = statusMeta[document.status]

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-6"
      >
        <p className="mb-2 text-sm font-medium tracking-widest text-white/70 uppercase">
          Conversion Result
        </p>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-semibold text-white">转换结果</h1>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm',
                status.className,
              )}
            >
              {document.status === 'completed' ? (
                <CheckCircle2 className="size-4" />
              ) : document.status === 'failed' ? (
                <AlertCircle className="size-4" />
              ) : (
                <Loader2 className="size-4 animate-spin" />
              )}
              {status.label}
            </span>
            <Button variant="outline" className="gap-2" onClick={onUploadAnother}>
              <Upload className="size-4" />
              上传新文档
            </Button>
          </div>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {document.originalName} · {formatFileSize(document.size)}
        </p>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left: original docx preview */}
        <Card className="flex flex-col border-border/80 bg-card/70 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="size-4 text-white/70" />
                <CardTitle className="text-base text-white">原文件</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <LayoutSettingsMobileTrigger
                  onClick={() => setLayoutMobileOpen(true)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() =>
                    downloadDocumentFile(document.id, document.originalName)
                  }
                >
                  <Download className="size-3.5" />
                  下载
                </Button>
              </div>
            </div>
            <CardDescription className="text-xs">
              靠近左缘可调整排版参数
            </CardDescription>
          </CardHeader>
          <CardContent className="flex min-h-[480px] flex-1 flex-col pt-0">
            <LayoutSettingsFlyout
              settings={layoutSettings}
              onChange={setLayoutSettings}
              mobileOpen={layoutMobileOpen}
              onMobileOpenChange={setLayoutMobileOpen}
              className="min-h-[420px]"
            >
              <DocxPreview
                file={session.originalFile}
                layoutSettings={layoutSettings}
              />
            </LayoutSettingsFlyout>
          </CardContent>
        </Card>

        {/* Right: LaTeX preview */}
        <Card className="flex flex-col border-border/80 bg-card/70 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-white/70" />
              <CardTitle className="text-base text-white">LaTeX</CardTitle>
            </div>
            <CardDescription className="text-xs">
              编译预览与源码编辑，排版与原文件同步
            </CardDescription>
          </CardHeader>
          <CardContent className="flex min-h-[480px] flex-1 flex-col pt-0">
            <LatexPreview
              content={latexContent}
              fileName={latexFileName}
              isLoading={latexLoading}
              error={latexError}
              layoutSettings={layoutSettings}
              onContentChange={setLatexContent}
              embedded
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
