import { Check, Copy, Download, Eye, FileCode2, Loader2 } from 'lucide-react'
import { useMemo, useState } from 'react'

import { LatexCompiledView } from '@/components/conversion/LatexCompiledView'
import { Button } from '@/components/ui/button'
import { downloadLatexFile } from '@/lib/api/documents'
import { applyLayoutToLatex } from '@/lib/latex/layout'
import type { DocumentLayoutSettings } from '@/types/layout'
import { cn } from '@/lib/utils'

type LatexViewMode = 'compiled' | 'source'

interface LatexPreviewProps {
  content: string | null
  fileName: string
  isLoading: boolean
  error: string | null
  layoutSettings: DocumentLayoutSettings
  onContentChange?: (content: string) => void
  embedded?: boolean
}

export function LatexPreview({
  content,
  fileName,
  isLoading,
  error,
  layoutSettings,
  onContentChange,
  embedded = false,
}: LatexPreviewProps) {
  const [viewMode, setViewMode] = useState<LatexViewMode>('compiled')
  const [copied, setCopied] = useState(false)

  const previewLatex = useMemo(() => {
    if (!content) return null
    return applyLayoutToLatex(content, layoutSettings)
  }, [content, layoutSettings])

  const shellClass = embedded
    ? 'rounded-lg bg-background/30'
    : 'rounded-xl border border-border/80 bg-background/30'

  async function handleCopy() {
    if (!previewLatex) return
    await navigator.clipboard.writeText(previewLatex)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return (
      <div
        className={cn(
          'flex min-h-[420px] flex-col items-center justify-center gap-3',
          shellClass,
        )}
      >
        <Loader2 className="size-8 animate-spin text-white/80" />
        <p className="text-sm text-muted-foreground">AI 正在生成 LaTeX 代码…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div
        className={cn(
          'flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-destructive',
          embedded
            ? 'rounded-lg bg-destructive/5'
            : 'rounded-xl border border-destructive/40 bg-destructive/5',
        )}
      >
        {error}
      </div>
    )
  }

  return (
    <div className={cn('overflow-hidden', shellClass)}>
      <div className="flex flex-col gap-3 border-b border-border/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="truncate text-sm text-muted-foreground" title={fileName}>
          {fileName}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-background/40 p-0.5">
            <button
              type="button"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                viewMode === 'compiled'
                  ? 'bg-white text-background'
                  : 'text-muted-foreground hover:text-foreground',
              )}
              onClick={() => setViewMode('compiled')}
            >
              <Eye className="size-3.5" />
              编译预览
            </button>
            <button
              type="button"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                viewMode === 'source'
                  ? 'bg-white text-background'
                  : 'text-muted-foreground hover:text-foreground',
              )}
              onClick={() => setViewMode('source')}
            >
              <FileCode2 className="size-3.5" />
              源码
            </button>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            disabled={!previewLatex}
            onClick={handleCopy}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? '已复制' : '复制'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            disabled={!previewLatex}
            onClick={() => previewLatex && downloadLatexFile(previewLatex, fileName)}
          >
            <Download className="size-3.5" />
            下载 .tex
          </Button>
        </div>
      </div>

      {viewMode === 'compiled' ? (
        <LatexCompiledView latex={content} layoutSettings={layoutSettings} />
      ) : (
        <textarea
          className="min-h-[420px] w-full resize-y bg-transparent p-4 font-mono text-sm leading-6 text-emerald-100/90 outline-none"
          value={content ?? ''}
          spellCheck={false}
          onChange={(event) => onContentChange?.(event.target.value)}
        />
      )}
    </div>
  )
}
