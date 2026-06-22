import { API_BASE_URL, apiRequest } from '@/lib/api/client'
import { getAccessToken } from '@/lib/auth/session'
import {
  parseContentDispositionFilename,
  triggerDownload,
} from '@/lib/download'
import type { DocumentRecord } from '@/types/api'
import { ApiError } from '@/types/api'

export interface LatexContent {
  content: string
  fileName: string
}

export function fetchDocument(id: string) {
  return apiRequest<DocumentRecord>(`/documents/${id}`, { auth: true })
}

export function fetchDocumentLatex(id: string) {
  return apiRequest<LatexContent>(`/documents/${id}/latex`, { auth: true })
}

export function getDocumentFileUrl(id: string) {
  return `${API_BASE_URL}/documents/${id}/file`
}

export async function downloadDocumentFile(id: string, fallbackFileName: string) {
  const token = getAccessToken()
  const response = await fetch(getDocumentFileUrl(id), {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })

  if (!response.ok) {
    throw new ApiError('原文件下载失败')
  }

  const fileName = parseContentDispositionFilename(
    response.headers.get('Content-Disposition'),
    fallbackFileName,
  )
  const blob = await response.blob()
  triggerDownload(blob, fileName)
}

export function downloadLatexFile(content: string, fileName: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  triggerDownload(blob, fileName)
}

export function uploadDocument(
  file: File,
  onProgress?: (percent: number) => void,
) {
  return new Promise<DocumentRecord>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const formData = new FormData()
    formData.append('file', file)

    xhr.open('POST', `${API_BASE_URL}/documents/upload`)

    const token = getAccessToken()
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      try {
        const payload = JSON.parse(xhr.responseText) as {
          success: boolean
          data: DocumentRecord
          message: string
        }

        if (xhr.status >= 200 && xhr.status < 300 && payload.success) {
          resolve(payload.data)
          return
        }

        reject(new ApiError(payload.message || '上传失败'))
      } catch {
        reject(new ApiError('上传响应解析失败'))
      }
    }

    xhr.onerror = () => reject(new ApiError('网络错误，上传失败'))
    xhr.send(formData)
  })
}
