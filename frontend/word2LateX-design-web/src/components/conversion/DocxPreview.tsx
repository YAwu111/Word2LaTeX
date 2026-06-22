import { renderAsync } from 'docx-preview'

import { Loader2 } from 'lucide-react'

import { useEffect, useRef, useState } from 'react'



import type { DocumentLayoutSettings } from '@/types/layout'



interface DocxPreviewProps {

  file: File | Blob

  layoutSettings: DocumentLayoutSettings

}



export function DocxPreview({ file, layoutSettings }: DocxPreviewProps) {

  const containerRef = useRef<HTMLDivElement>(null)

  const [isLoading, setIsLoading] = useState(true)

  const [error, setError] = useState<string | null>(null)



  useEffect(() => {

    const container = containerRef.current

    if (!container) return



    let cancelled = false

    setIsLoading(true)

    setError(null)

    container.innerHTML = ''



    renderAsync(file, container, undefined, {

      className: 'docx',

      inWrapper: true,

      ignoreWidth: false,

      ignoreHeight: false,

      breakPages: true,

    })

      .then(() => {

        if (!cancelled) setIsLoading(false)

      })

      .catch(() => {

        if (!cancelled) {

          setError('原文件预览失败，请尝试下载后本地查看')

          setIsLoading(false)

        }

      })



    return () => {

      cancelled = true

      container.innerHTML = ''

    }

  }, [file])



  return (

    <div className="relative min-h-[420px] overflow-hidden rounded-xl border border-border/80 bg-white">

      {isLoading && (

        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/80">

          <Loader2 className="size-6 animate-spin text-background" />

        </div>

      )}

      {error ? (

        <div className="flex min-h-[420px] items-center justify-center px-6 text-center text-sm text-background/70">

          {error}

        </div>

      ) : (

        <div

          ref={containerRef}

          className="docx-preview-container max-h-[70vh] overflow-auto p-4"

          style={{

            ['--docx-line-height' as string]: String(layoutSettings.lineHeight),

            ['--docx-font-size' as string]: `${layoutSettings.fontSizePt}pt`,

            ['--docx-letter-spacing' as string]: `${layoutSettings.letterSpacingEm}em`,

            ['--docx-paragraph-spacing' as string]: `${layoutSettings.paragraphSpacingPt}px`,

          }}

        />

      )}

    </div>

  )

}


