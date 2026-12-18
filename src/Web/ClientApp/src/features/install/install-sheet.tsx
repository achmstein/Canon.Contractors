import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Ellipsis, type LucideIcon, Share, SquarePlus, Smartphone, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { isIos, useCanInstall, useInstall } from './install-store'

/** How to put the app on the home screen. On an iPhone, Safari's own steps, with its own icons. */
export function InstallSheet() {
  const { t } = useTranslation()
  const { open, setOpen } = useInstall()
  const steps: { icon: LucideIcon; text: string; hint?: string }[] = isIos()
    ? [
        { icon: Share, text: t('install.ios1'), hint: t('install.ios1Hint') },
        { icon: SquarePlus, text: t('install.ios2'), hint: t('install.ios2Hint') },
        { icon: Smartphone, text: t('install.ios3') },
      ]
    : [
        { icon: Ellipsis, text: t('install.other1') },
        { icon: SquarePlus, text: t('install.other2') },
      ]
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className='sm:max-w-md'>
        <div className='flex flex-col items-center gap-3 pt-2 text-center'>
          <img src='/apple-touch-icon.png' alt='' className='size-16 rounded-2xl border shadow-sm' />
          <DialogTitle className='text-xl font-semibold'>{t('install.title')}</DialogTitle>
          <DialogDescription className='text-sm text-muted-foreground'>{t('install.why')}</DialogDescription>
        </div>
        <ol className='grid grid-cols-1 gap-2.5'>
          {steps.map((s, i) => (
            <li key={i} className='flex items-center gap-3 rounded-2xl bg-muted/50 p-3'>
              <span className='flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground'>{i + 1}</span>
              <span className='min-w-0 flex-1 text-sm'>
                {s.text}
                {s.hint && <span className='block text-xs text-muted-foreground'>{s.hint}</span>}
              </span>
              <span className='flex size-9 shrink-0 items-center justify-center rounded-xl border bg-background text-[#007aff]'>
                <s.icon className='size-5' />
              </span>
            </li>
          ))}
        </ol>
        <Button size='lg' className='w-full rounded-xl' onClick={() => setOpen(false)}>
          {t('tour.gotIt')}
        </Button>
      </DialogContent>
    </Dialog>
  )
}

const dismissedKey = 'canon.install.dismissed'

/** On Today, until the app is installed or the card is closed: an offer to put it on the home screen. */
export function InstallCard() {
  const { t } = useTranslation()
  const canInstall = useCanInstall()
  const install = useInstall((s) => s.install)
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(dismissedKey) === '1')
  if (!canInstall || dismissed) return null
  return (
    <div className='flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-xs'>
      <img src='/apple-touch-icon.png' alt='' className='size-11 shrink-0 rounded-xl border' />
      <div className='min-w-0 flex-1'>
        <div className='text-sm font-medium'>{t('install.cardTitle')}</div>
        <div className='text-xs text-muted-foreground'>{t('install.cardBody')}</div>
      </div>
      <Button size='sm' className='shrink-0 rounded-full' onClick={() => void install()}>
        {t('install.action')}
      </Button>
      <button
        type='button'
        aria-label={t('common.close')}
        className='-me-1 rounded-full p-1 text-muted-foreground hover:bg-muted'
        onClick={() => {
          localStorage.setItem(dismissedKey, '1')
          setDismissed(true)
        }}
      >
        <X className='size-4' />
      </button>
    </div>
  )
}
