import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useTour } from '@/features/onboarding/tour-store'
import { Link } from '@tanstack/react-router'
import { Building2, CircleCheck, Hourglass, House, Lightbulb, Plus, Sparkles } from 'lucide-react'
import { useSettings } from '@/lib/queries'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/page'
import { StatusDot } from '@/components/status-badge'
import type { Tone } from '@/lib/tone'

/** How the app works, in four steps and a few words: for someone opening it the first time. */
export function Guide() {
  const { t } = useTranslation()
  const openTour = useTour((s) => s.open)
  const settings = useSettings()
  const overdue = settings.data?.chequeOverdueDays ?? 30
  const idle = settings.data?.noProgressDays ?? 90

  const steps = [
    { icon: Plus, title: 'guide.s1t', body: 'guide.s1', to: '/sites' as const },
    { icon: Hourglass, title: 'guide.s2t', body: 'guide.s2' },
    { icon: CircleCheck, title: 'guide.s3t', body: 'guide.s3' },
    { icon: House, title: 'guide.s4t', body: 'guide.s4', to: '/' as const },
  ]

  const terms: { tone: Tone; text: string }[] = [
    { tone: 'ok', text: t('guide.tPaid') },
    { tone: 'attention', text: t('guide.tRequested') },
    { tone: 'neutral', text: t('guide.tNotRequested') },
    { tone: 'attention', text: t('guide.tDue') },
    { tone: 'problem', text: t('guide.tOverdue', { days: overdue }) },
    { tone: 'attention', text: t('guide.tFollowUp', { days: idle }) },
  ]

  return (
    <Main className='max-w-3xl'>
      <PageHeader
        title={t('guide.title')}
        actions={
          <Button variant='outline' className='rounded-full' onClick={() => openTour('tour')}>
            <Sparkles />
            {t('tour.again')}
          </Button>
        }
      />
      <p className='text-muted-foreground'>{t('guide.intro')}</p>

      {/* The four stages of one site, as the app shows them. */}
      <div className='flex scrollbar-none items-center gap-2 overflow-x-auto rounded-2xl border bg-card p-4'>
        {[60, 80, 90, 100].map((stage, i) => (
          <div key={stage} className='flex shrink-0 items-center gap-2'>
            {i > 0 && <span aria-hidden className={cn('h-0.5 w-6 rounded-full', i < 2 ? 'bg-success/60' : 'bg-border')} />}
            <span
              className={cn(
                'flex size-9 items-center justify-center rounded-full text-xs font-semibold',
                i < 2 && 'bg-success text-white',
                i === 2 && 'ring-2 ring-warning',
                i === 3 && 'border-2 border-dashed text-muted-foreground'
              )}
            >
              {stage}%
            </span>
          </div>
        ))}
        <span className='ms-2 text-xs text-muted-foreground'>{t('cheque.howTo')}</span>
      </div>

      <ol className='space-y-3'>
        {steps.map((s, i) => (
          <li key={s.title}>
            <Card className='flex-row items-start gap-4 px-5 py-5'>
              <span className='flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground'>
                {i + 1}
              </span>
              <div className='min-w-0 flex-1 space-y-1'>
                <div className='flex items-center gap-2 font-semibold'>
                  <s.icon className='size-4 text-muted-foreground' />
                  {t(s.title)}
                </div>
                <p className='text-sm text-muted-foreground'>{t(s.body)}</p>
                {s.to && (
                  <Link to={s.to} className='inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline'>
                    {s.to === '/' ? <House className='size-3.5' /> : <Building2 className='size-3.5' />}
                    {t(s.to === '/' ? 'nav.today' : 'nav.sites')}
                  </Link>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ol>

      <div className='grid gap-4 md:grid-cols-2'>
        <Card className='gap-3'>
          <CardHeader>
            <CardTitle className='text-base'>{t('guide.termsTitle')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className='space-y-2.5 text-sm'>
              {terms.map((term) => (
                <li key={term.text} className='flex gap-2.5'>
                  <StatusDot tone={term.tone} className='mt-1.5' />
                  <span>{term.text}</span>
                </li>
              ))}
              <li className='flex gap-2.5'>
                <span aria-hidden className='mt-1.5 size-2 shrink-0' />
                <span>{t('guide.tRemaining')}</span>
              </li>
            </ul>
          </CardContent>
        </Card>
        <Card className='gap-3'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2 text-base'>
              <Lightbulb className='size-4 text-muted-foreground' />
              {t('guide.tips')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className='list-disc space-y-2.5 ps-4 text-sm'>
              <li>{t('guide.tip1')}</li>
              <li>{t('guide.tip2')}</li>
              <li>{t('guide.tip3')}</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </Main>
  )
}
