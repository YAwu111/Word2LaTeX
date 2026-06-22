import { useEffect, useState } from 'react'

import { fetchDocument } from '@/lib/api/documents'
import type { DocumentRecord } from '@/types/api'

const TERMINAL_STATUSES = new Set<DocumentRecord['status']>([
  'completed',
  'failed',
])

export function useDocumentPolling(initialDocument: DocumentRecord) {
  const [document, setDocument] = useState(initialDocument)

  useEffect(() => {
    setDocument(initialDocument)
  }, [initialDocument])

  useEffect(() => {
    if (TERMINAL_STATUSES.has(document.status)) return

    let cancelled = false

    async function poll() {
      try {
        const latest = await fetchDocument(document.id)
        if (!cancelled) {
          setDocument(latest)
        }
      } catch {
        // 轮询失败时保留当前状态，等待下次重试
      }
    }

    const timer = window.setInterval(poll, 2000)
    void poll()

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [document.id, document.status])

  return document
}
