import { useTranslation } from 'react-i18next'
import { money, percent } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

/**
 * Where the money stands: paid, awaiting its cheque, not requested yet. These are states, so they
 * wear the status colours (with their words beside them), never chart hues.
 */
const moneyParts = [
  { key: 'paid', label: 'money.paid', fill: 'bg-success' },
  { key: 'requested', label: 'money.requested', fill: 'bg-warning' },
  { key: 'notRequested', label: 'money.notRequested', fill: 'bg-muted-foreground/25' },
] as const

type Values = { paid: number; requested: number; notRequested: number }

/** One stacked bar: each part's share of the whole, 2px apart, rounded at the ends. */
export function MoneyBar({ values, className, size = 'md' }: { values: Values; className?: string; size?: 'sm' | 'md' }) {
  const { t } = useTranslation()
  const total = values.paid + values.requested + values.notRequested
  const parts = moneyParts.filter((p) => values[p.key] > 0)

  if (total <= 0) return <div className={cn('rounded-full bg-muted', size === 'sm' ? 'h-1.5' : 'h-3', className)} />

  return (
    <div
      role='img'
      aria-label={moneyParts.map((p) => `${t(p.label)} ${money(values[p.key])}`).join('، ')}
      className={cn('flex gap-0.5', size === 'sm' ? 'h-1.5' : 'h-3', className)}
    >
      {parts.map((p) => (
        <Tooltip key={p.key}>
          <TooltipTrigger asChild>
            <div
              className={cn('h-full min-w-1 first:rounded-s-full last:rounded-e-full', p.fill)}
              style={{ width: `${(values[p.key] / total) * 100}%` }}
            />
          </TooltipTrigger>
          <TooltipContent>
            {t(p.label)}: <span className='tabular-nums'>{money(values[p.key])}</span> ({percent(values[p.key] / total)})
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}

/** The bar's key: a swatch, the part's name, its amount and share. */
export function MoneyLegend({ values, className }: { values: Values; className?: string }) {
  const { t } = useTranslation()
  const total = values.paid + values.requested + values.notRequested
  return (
    <dl className={cn('grid grid-cols-3 gap-3', className)}>
      {moneyParts.map((p) => (
        <div key={p.key} className='min-w-0'>
          <dt className='flex items-center gap-1.5 text-xs text-muted-foreground'>
            <span aria-hidden className={cn('size-2 shrink-0 rounded-full', p.fill)} />
            <span className='truncate'>{t(p.label)}</span>
          </dt>
          <dd className='mt-1 truncate text-sm font-semibold sm:text-base'>{money(values[p.key])}</dd>
          <dd className='text-xs text-muted-foreground'>{total > 0 ? percent(values[p.key] / total) : '—'}</dd>
        </div>
      ))}
    </dl>
  )
}
