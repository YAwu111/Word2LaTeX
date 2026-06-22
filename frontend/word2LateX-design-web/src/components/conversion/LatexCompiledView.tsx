import { AlertCircle, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import {
  layoutSettingsToPreviewStyle,
  normalizeLatexForPreview,
} from '@/lib/latex/layout'
import type { DocumentLayoutSettings } from '@/types/layout'

interface LatexCompiledViewProps {
  latex: string | null
  layoutSettings: DocumentLayoutSettings
}

export function LatexCompiledView({
  latex,
  layoutSettings,
}: LatexCompiledViewProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stylesMountedRef = useRef(false)
  const [isCompiling, setIsCompiling] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host || !latex) {
      setError(null)
      return
    }

    let cancelled = false
    setIsCompiling(true)
    setError(null)

    void import('latex.js')
      .then(({ parse, HtmlGenerator }) => {
        if (cancelled) return

        host.innerHTML = ''

        const previewSource = normalizeLatexForPreview(latex)
        const generator = new HtmlGenerator({ hyphenate: false })

        parse(previewSource, { generator })

        if (!stylesMountedRef.current) {
          document.head.appendChild(generator.stylesAndScripts(''))
          stylesMountedRef.current = true
        }

        host.appendChild(generator.domFragment())
        setIsCompiling(false)
      })
      .catch((compileError: unknown) => {
        if (cancelled) return
        setIsCompiling(false)
        setError(
          compileError instanceof Error
            ? compileError.message
            : 'LaTeX 编译预览失败，请检查源码格式',
        )
      })

    return () => {
      cancelled = true
      host.innerHTML = ''
    }
  }, [latex])

  if (!latex) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-xl border border-border/80 bg-white text-sm text-background/60">
        暂无 LaTeX 内容
      </div>
    )
  }

  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-xl border border-border/80 bg-white">
      {isCompiling && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80">
          <Loader2 className="size-6 animate-spin text-background" />
        </div>
      )}
      {error ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center gap-2 px-6 text-center text-sm text-destructive">
          <AlertCircle className="size-5" />
          <p>{error}</p>
          <p className="text-xs text-background/50">
            预览已自动简化宏包；若仍失败，请切换到「源码」手动调整后重试
          </p>
        </div>
      ) : (
        <div
          ref={hostRef}
          className="latex-preview-host max-h-[70vh] overflow-auto p-6 text-background"
          style={layoutSettingsToPreviewStyle(layoutSettings)}
        />
      )}
    </div>
  )
}
