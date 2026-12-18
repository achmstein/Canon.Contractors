import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from '@/lib/toast'

/** The file name from a Content-Disposition header (RFC 5987 form first), if the server sent one. */
function fileNameFrom(disposition: string | null): string | undefined {
  if (!disposition) return undefined
  const star = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(disposition)
  if (star) return decodeURIComponent(star[1].trim().replace(/^"|"$/g, ''))
  const plain = /filename=([^;]+)/i.exec(disposition)
  return plain?.[1].trim().replace(/^"|"$/g, '')
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Downloads a file in place (no new tab) with its progress in a toast: "Preparing…" while the
 * server builds it, then the percentage (or the size so far when the server sends no length),
 * with Cancel. The browser saves it under the server's file name.
 */
export function useDownload() {
  const { t } = useTranslation()
  const [busy, setBusy] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const download = async (url: string, fallbackName: string) => {
    if (abortRef.current) return // one download at a time per button
    const controller = new AbortController()
    abortRef.current = controller
    setBusy(true)

    let name = fallbackName
    const cancel = { label: t('common.cancel'), onClick: () => controller.abort() }
    const id = toast.loading(t('download.preparing', { name }), { action: cancel, duration: Infinity })

    try {
      const response = await fetch(url, { credentials: 'include', signal: controller.signal })
      if (!response.ok || !response.body) throw new Error(String(response.status))

      name = fileNameFrom(response.headers.get('Content-Disposition')) ?? fallbackName
      const total = Number(response.headers.get('Content-Length')) || 0
      const reader = response.body.getReader()
      const chunks: Uint8Array[] = []
      let received = 0
      let lastPaint = 0

      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        received += value.length
        const now = performance.now()
        if (now - lastPaint > 100) {
          lastPaint = now
          const progress = total
            ? `${Math.round((received / total) * 100)}%`
            : formatSize(received)
          toast.loading(t('download.progress', { name, progress }), { id, action: cancel, duration: Infinity })
        }
      }

      const blob = new Blob(chunks as BlobPart[], {
        type: response.headers.get('Content-Type') ?? 'application/octet-stream',
      })
      const href = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = href
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(href)

      toast.success(t('download.done', { name, size: formatSize(received) }), {
        id,
        action: undefined,
        duration: 4000,
      })
    } catch {
      if (controller.signal.aborted) toast.info(t('download.cancelled', { name }), { id, action: undefined, duration: 3000 })
      else toast.error(t('download.failed', { name }), { id, action: undefined, duration: 6000 })
    } finally {
      abortRef.current = null
      setBusy(false)
    }
  }

  return { download, busy }
}
