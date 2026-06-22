import { FileText, Upload, X } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'

import { Button } from '@/components/ui/button'
import { formatFileSize } from '@/lib/format/file-size'
import { validateUploadFile } from '@/lib/validation/upload'
import { cn } from '@/lib/utils'

interface FileDropZoneProps {
  file: File | null
  error: string | null
  disabled?: boolean
  onFileSelect: (file: File | null) => void
  onError: (message: string | null) => void
}

export function FileDropZone({
  file,
  error,
  disabled = false,
  onFileSelect,
  onError,
}: FileDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  function handleFile(fileList: FileList | null) {
    const selected = fileList?.[0]
    if (!selected) return

    const validationError = validateUploadFile(selected)
    if (validationError) {
      onError(validationError)
      onFileSelect(null)
      return
    }

    onError(null)
    onFileSelect(selected)
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    if (!disabled) setIsDragging(true)
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    if (disabled) return
    handleFile(event.dataTransfer.files)
  }

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        className={cn(
          'relative flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors',
          isDragging
            ? 'border-white/60 bg-white/10'
            : 'border-border/80 bg-background/30 hover:border-white/30 hover:bg-white/5',
          disabled && 'pointer-events-none opacity-60',
          error && !file && 'border-destructive/60',
        )}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(event) => {
          if (disabled) return
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          disabled={disabled}
          onChange={(event) => {
            handleFile(event.target.files)
            event.target.value = ''
          }}
        />

        <div className="mb-4 flex size-14 items-center justify-center rounded-full border border-white/20 bg-white/5">
          <Upload className="size-6 text-white/80" />
        </div>        <p className="mb-1 text-base font-medium text-white">
          拖拽 Word 文档到此处
        </p>
        <p className="mb-4 text-sm text-muted-foreground">
          或{' '}
          <span className="text-white underline-offset-4 hover:underline">
            点击选择文件
          </span>
        </p>
        <p className="text-xs text-muted-foreground">
          仅支持 .docx 格式，最大 20 MB
        </p>
      </div>

      {error && !file && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  )
}

interface SelectedFileCardProps {
  file: File
  disabled?: boolean
  onRemove: () => void
}

export function SelectedFileCard({
  file,
  disabled = false,
  onRemove,
}: SelectedFileCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-white/15 bg-white/5 px-4 py-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/10">
        <FileText className="size-5 text-white" />
      </div>
      <div className="min-w-0 flex-1 text-left">        <p className="truncate text-sm font-medium text-white">{file.name}</p>
        <p className="text-xs text-muted-foreground">
          {formatFileSize(file.size)}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="shrink-0 text-muted-foreground hover:text-white"
        disabled={disabled}
        aria-label="移除文件"
        onClick={(event) => {
          event.stopPropagation()
          onRemove()
        }}
      >
        <X className="size-4" />
      </Button>
    </div>
  )
}
