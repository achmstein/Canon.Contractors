import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { type SiteDto, PaymentStatus, SiteAlert, SitePhase } from '@/web-api-client'
import { StatusBadge } from '@/components/status-badge'

type Site = Pick<SiteDto, 'phase' | 'nextStage' | 'payments' | 'alerts'>

/** The one thing to do on a site now, in words: request a cheque, wait for one, or nothing (settled). */
function nextStep(site: Site, t: TFunction) {
  if (site.phase === SitePhase.Completed) return { label: t('next.done'), tone: 'ok' as const }
  const waiting = site.payments.find((p) => p.status === PaymentStatus.Requested)
  if (waiting)
    return {
      label: t('next.waiting', { stage: waiting.stage }),
      detail: waiting.daysWaiting != null ? t('cheque.waitingDays', { count: waiting.daysWaiting }) : undefined,
      tone: site.alerts.includes(SiteAlert.ChequeOverdue) ? ('problem' as const) : ('attention' as const),
    }
  return {
    label: t('next.request', { stage: site.nextStage }),
    tone: site.alerts.includes(SiteAlert.NoProgress) ? ('attention' as const) : ('neutral' as const),
  }
}

export function NextStep({ site, className }: { site: Site; className?: string }) {
  const { t } = useTranslation()
  const step = nextStep(site, t)
  return (
    <StatusBadge tone={step.tone} className={className}>
      {step.label}
      {step.detail && <span className='opacity-70'> · {step.detail}</span>}
    </StatusBadge>
  )
}
