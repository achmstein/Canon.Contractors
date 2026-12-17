import { type ReactNode, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Printer, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'

/**
 * A paper on screen as it will print, with Print and Close above it. Opens in its own tab.
 * `title` names the tab, which is the name the browser offers when the paper is saved as a PDF.
 * Without children there is nothing to print yet: `empty` says why.
 */
export function PrintShell({ loading, title, empty, children }: { loading: boolean; title?: string; empty?: ReactNode; children?: ReactNode }) {
  const { t } = useTranslation()
  const [setFrame, zoom] = useFitPaper()

  useEffect(() => {
    if (!title) return
    const before = document.title
    document.title = title
    return () => {
      document.title = before
    }
  }, [title])

  if (loading)
    return (
      <div className='flex min-h-svh items-center justify-center'>
        <Spinner />
      </div>
    )

  return (
    <div className='min-h-svh bg-muted print:bg-white'>
      <div className='no-print sticky top-0 z-10 flex items-center justify-center gap-2 border-b bg-background/95 p-3'>
        <Button onClick={() => window.print()} disabled={!children}>
          <Printer />
          {t('print.print')}
        </Button>
        <Button variant='outline' onClick={() => window.close()}>
          <X />
          {t('print.close')}
        </Button>
      </div>
      {children ? (
        <div ref={setFrame} className='overflow-x-auto p-3 sm:p-6 print:overflow-visible print:p-0'>
          {/* On a narrow screen the page is shown smaller; it always prints at full size. */}
          <div
            className='mx-auto w-fit shadow-lg [zoom:var(--paper-zoom)] print:shadow-none print:[zoom:1]'
            style={{ '--paper-zoom': zoom } as React.CSSProperties}
          >
            {children}
          </div>
        </div>
      ) : (
        <div className='p-10 text-center text-muted-foreground'>{empty}</div>
      )}
    </div>
  )
}

/** An A4 page is 210 mm wide: 210 × 96 / 25.4 CSS pixels. */
const PAPER_WIDTH = (210 * 96) / 25.4

/** How much to shrink the page so that it fits the width of the screen, never enlarging it. */
function useFitPaper() {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null)
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    if (!frame) return
    const fit = () => {
      const style = getComputedStyle(frame)
      const room = frame.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
      setZoom(Math.min(1, room / PAPER_WIDTH))
    }
    const observer = new ResizeObserver(fit)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [frame])

  return [setFrame, zoom] as const
}
