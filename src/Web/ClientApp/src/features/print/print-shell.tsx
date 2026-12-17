import { type ReactNode, useEffect } from 'react'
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
        <div className='overflow-x-auto p-6 print:overflow-visible print:p-0'>
          <div className='mx-auto w-fit shadow-lg print:shadow-none'>{children}</div>
        </div>
      ) : (
        <div className='p-10 text-center text-muted-foreground'>{empty}</div>
      )}
    </div>
  )
}
