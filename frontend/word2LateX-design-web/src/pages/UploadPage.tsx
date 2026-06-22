import {
  FileSearch,
  Loader2,
  Sparkles,
  Upload,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  FileDropZone,
  SelectedFileCard,
} from '@/components/upload/FileDropZone'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { uploadDocument } from '@/lib/api/documents'
import { cn } from '@/lib/utils'
import { ROUTES } from '@/router/paths'
import { ApiError } from '@/types/api'

type UploadStatus = 'idle' | 'uploading'

const workflowSteps = [
  {
    icon: Upload,
    title: '上传文档',
    description: '选择 .docx 文件并上传至服务器',
  },
  {
    icon: FileSearch,
    title: '解析排版',
    description: '提取字间距、行高、字体等排版参数',
  },
  {
    icon: Sparkles,
    title: 'AI 转换',
    description: '生成高质量 LaTeX 代码',
  },
] as const

export function UploadPage() {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<UploadStatus>('idle')
  const [progress, setProgress] = useState(0)

  const isUploading = status === 'uploading'

  async function handleUpload() {
    if (!file || isUploading) return

    setStatus('uploading')
    setProgress(0)
    setError(null)

    try {
      const document = await uploadDocument(file, setProgress)
      navigate(ROUTES.result, {
        state: { session: { document, originalFile: file } },
      })
    } catch (uploadError) {
      setStatus('idle')
      setProgress(0)
      setError(
        uploadError instanceof ApiError
          ? uploadError.message
          : '上传失败，请稍后重试',
      )
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-10 text-center"
      >
        <p className="mb-2 text-sm font-medium tracking-widest text-white/70 uppercase">
          Document Upload
        </p>
        <h1 className="mb-3 text-3xl font-semibold text-white md:text-4xl">
          上传 Word 文档
        </h1>
        <p className="mx-auto max-w-2xl text-muted-foreground">
          上传 .docx 文件后，系统将自动解析排版数据，并通过 AI 引擎转换为 LaTeX。
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="border-border/80 bg-card/70 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white">选择文件</CardTitle>
              <CardDescription>
                支持拖拽上传，请确保文档为 .docx 格式
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <FileDropZone
                file={file}
                error={error}
                disabled={isUploading}
                onFileSelect={setFile}
                onError={setError}
              />

              {file && (
                <SelectedFileCard
                  file={file}
                  disabled={isUploading}
                  onRemove={() => {
                    setFile(null)
                    setError(null)
                  }}
                />
              )}

              {isUploading && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">上传中…</span>
                    <span className="text-white">{progress}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-white/80 to-white transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <Button
                className="w-full gap-2"
                size="lg"
                disabled={!file || isUploading}
                onClick={handleUpload}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    上传中…
                  </>
                ) : (
                  <>
                    <Upload className="size-4" />
                    开始上传并转换
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-6"
        >
          <Card className="border-border/80 bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white">转换流程</CardTitle>
              <CardDescription>上传后系统将按以下步骤处理</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {workflowSteps.map((step, index) => {
                const Icon = step.icon
                const isActive =
                  (index === 0 && file !== null) ||
                  (index === 1 && isUploading) ||
                  (index === 2 && isUploading)

                return (
                  <div key={step.title} className="flex gap-3">
                    <div
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-lg border',
                        isActive
                          ? 'border-white/30 bg-white/10 text-white'
                          : 'border-border bg-background/40 text-muted-foreground',
                      )}
                    >
                      <Icon className="size-4" />
                    </div>
                    <div>
                      <p
                        className={cn(
                          'text-sm font-medium',
                          isActive ? 'text-white' : 'text-muted-foreground',
                        )}
                      >
                        {index + 1}. {step.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          <Card className="border-border/80 bg-card/60 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white">上传要求</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>· 文件格式：.docx（Word 2007 及以上）</li>
                <li>· 文件大小：不超过 20 MB</li>
                <li>· 不支持 .doc 旧版格式</li>
                <li>· 建议文档已完成排版后再上传</li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
