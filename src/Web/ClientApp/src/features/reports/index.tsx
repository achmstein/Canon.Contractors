import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ChevronLeft, FlaskConical } from 'lucide-react'
import { type ChequeItem } from '@/web-api-client'
import { dashboardApi } from '@/lib/api'
import { date, money, percent, quantity } from '@/lib/format'
import { useSettings } from '@/lib/queries'
import { epoxyTone } from '@/lib/tone'
import { cn } from '@/lib/utils'
import { useSiteSheet } from '@/hooks/use-sheet-param'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Main } from '@/components/layout/main'
import { MoneyBar, MoneyLegend } from '@/components/money-bar'
import { PageHeader } from '@/components/page'
import { StatusBadge, StatusDot } from '@/components/status-badge'

/**
 * The figures: what is left to pay contractors, which cheques we are waiting for (oldest first),
 * which sites need chasing, and what was paid lately.
 */
export function Reports() {
  const { t } = useTranslation()
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: () => dashboardApi.getDashboard() })
  const settings = useSettings()
  const sheet = useSiteSheet()

  if (isLoading || !data)
    return (
      <Main>
        <PageHeader title={t('nav.reports')} />
        <div className='grid gap-4 lg:grid-cols-3'>
          <Skeleton className='h-64 rounded-2xl lg:col-span-2' />
          <Skeleton className='h-64 rounded-2xl' />
        </div>
        <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className='h-24 rounded-2xl' />
          ))}
        </div>
        <Skeleton className='h-80 rounded-2xl' />
      </Main>
    )

  const { totals } = data
  const overdueAfter = settings.data?.chequeOverdueDays ?? 30
  const owed = data.contractors.filter((c) => c.remaining > 0)
  const maxOwed = owed[0]?.remaining ?? 0

  return (
    <Main>
      <PageHeader title={t('nav.reports')} />

      <div className='grid gap-4 lg:grid-cols-3'>
        {/* The headline: what is still owed, and how much of it is already on its way. */}
        <Card className='gap-5 lg:col-span-2'>
          <CardHeader>
            <div className='text-sm text-muted-foreground'>{t('dashboard.remaining')}</div>
            <div className='text-4xl font-semibold tracking-tight sm:text-5xl'>{money(totals.total - totals.paid)}</div>
            <div className='text-sm text-muted-foreground'>
              {t('dashboard.ofTotal', { total: money(totals.total), count: totals.sites })}
            </div>
          </CardHeader>
          <CardContent className='space-y-5'>
            <MoneyBar values={totals} />
            <MoneyLegend values={totals} />
          </CardContent>
        </Card>

        <Card className='gap-3'>
          <CardHeader>
            <CardTitle className='flex items-center justify-between text-base'>
              {t('dashboard.waiting')}
              <span className='text-sm font-normal text-muted-foreground tabular-nums'>{data.waiting.length}</span>
            </CardTitle>
            <div className='text-xs text-muted-foreground'>{t('dashboard.waitingHint')}</div>
          </CardHeader>
          <CardContent className='px-3'>
            {data.waiting.length === 0 ? (
              <p className='px-3 py-2 text-sm text-muted-foreground'>{t('dashboard.waitingNone')}</p>
            ) : (
              <ul className='space-y-0.5'>
                {data.waiting.slice(0, 5).map((c) => (
                  <ChequeRow key={`${c.siteId}-${c.stage}`} item={c} onOpen={() => sheet.open(c.siteId)} late={(c.days ?? 0) > overdueAfter} />
                ))}
              </ul>
            )}
            {data.waiting.length > 5 && (
              <Link
                to='/sites'
                search={{ view: 'waiting' }}
                className='mt-1 flex items-center justify-center gap-1 rounded-lg py-2 text-sm text-muted-foreground hover:bg-muted'
              >
                {t('dashboard.seeAll')}
                <ChevronLeft className='size-4 ltr:rotate-180' />
              </Link>
            )}
          </CardContent>
        </Card>
      </div>

      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        <Tile label={t('dashboard.paidThisMonth')} value={money(totals.paidThisMonth)} to={{ paid: 'month' }} />
        <Tile
          label={t('dashboard.followUp')}
          value={totals.needsFollowUp.toLocaleString()}
          tone={totals.needsFollowUp ? 'attention' : undefined}
          to={{ view: 'followUp' }}
        />
        <Tile
          label={t('dashboard.completed')}
          value={totals.completed.toLocaleString()}
          hint={percent(totals.sites ? totals.completed / totals.sites : 0)}
          to={{ view: 'completed' }}
        />
        <Tile label={t('dashboard.sites')} value={totals.sites.toLocaleString()} hint={`${t('dashboard.delivered')} ${totals.delivered}`} to={{}} />
      </div>

      <div className='grid gap-4 lg:grid-cols-3'>
        <Card className='gap-4 lg:col-span-2'>
          <CardHeader>
            <CardTitle className='text-base'>{t('dashboard.byContractor')}</CardTitle>
            <div className='text-sm text-muted-foreground'>{t('dashboard.byContractorHint')}</div>
          </CardHeader>
          <CardContent className='px-3'>
            <ol className='space-y-1'>
              {owed.map((c) => (
                <li key={c.id}>
                  <Link
                    to='/contractors/$contractorId'
                    params={{ contractorId: c.id }}
                    className='group block rounded-xl px-3 py-2.5 transition-colors hover:bg-muted'
                  >
                    <div className='flex items-baseline justify-between gap-3'>
                      <span className='truncate text-sm font-medium'>{c.name}</span>
                      <span className='shrink-0 text-sm font-semibold tabular-nums'>{money(c.remaining)}</span>
                    </div>
                    <div className='mt-2 flex items-center gap-3'>
                      {/* The contractor's remaining, split into what is awaiting a cheque and what is not requested. */}
                      {/* A full-width track keeps the label in place however long the bar is. */}
                      <div className='min-w-0 flex-1'>
                        <div className='flex h-2 gap-0.5' style={{ width: `${(c.remaining / maxOwed) * 100}%` }}>
                          {c.requested > 0 && (
                            <div className='h-full rounded-s-full bg-warning last:rounded-e-full' style={{ width: `${(c.requested / c.remaining) * 100}%` }} />
                          )}
                          <div className='h-full flex-1 rounded-e-full bg-muted-foreground/25 first:rounded-s-full' />
                        </div>
                      </div>
                      <span className='w-28 shrink-0 text-end text-xs text-muted-foreground'>
                        {c.needsFollowUp > 0 ? (
                          <span className='text-warning-foreground'>{t('dashboard.followUpCount', { count: c.needsFollowUp })}</span>
                        ) : (
                          t('sites.count', { count: c.sites })
                        )}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
            <div className='mt-3 flex gap-4 px-3 text-xs text-muted-foreground'>
              <span className='flex items-center gap-1.5'>
                <span className='size-2 rounded-full bg-warning' />
                {t('money.requested')}
              </span>
              <span className='flex items-center gap-1.5'>
                <span className='size-2 rounded-full bg-muted-foreground/25' />
                {t('money.notRequested')}
              </span>
            </div>
          </CardContent>
        </Card>

        <div className='flex flex-col gap-4'>
          <Card className='gap-3'>
            <CardHeader>
              <CardTitle className='text-base'>{t('dashboard.recent')}</CardTitle>
            </CardHeader>
            <CardContent className='px-3'>
              <ul className='space-y-0.5'>
                {data.recentlyPaid.slice(0, 5).map((c) => (
                  <ChequeRow key={`${c.siteId}-${c.stage}`} item={c} onOpen={() => sheet.open(c.siteId)} paid />
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className='gap-4'>
            <CardHeader>
              <CardTitle className='text-base'>{t('dashboard.byStage')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className='space-y-4'>
                {data.stages.map((s) => (
                  <li key={s.stage}>
                    <div className='mb-1.5 flex items-baseline justify-between gap-2 text-sm'>
                      <span className='font-medium'>{t('dashboard.tranche', { stage: s.stage })}</span>
                      <span className='text-muted-foreground tabular-nums'>
                        {money(s.paid)} / {money(s.total)}
                      </span>
                    </div>
                    <MoneyBar size='sm' values={{ paid: s.paid, requested: s.requested, notRequested: Math.max(0, s.total - s.paid - s.requested) }} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Link to='/epoxy' className='block'>
            <Card className='gap-3 transition-colors hover:bg-muted/40'>
              <CardHeader className='flex items-center justify-between gap-2'>
                <div className='flex items-center gap-2 text-sm font-medium'>
                  <FlaskConical className='size-4 text-muted-foreground' />
                  {data.epoxy.itemName}
                </div>
                <StatusBadge tone={epoxyTone(data.epoxy.state)}>{t(`epoxyState.${data.epoxy.state}`)}</StatusBadge>
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-semibold'>
                  {quantity(data.epoxy.balance)} <span className='text-sm font-normal text-muted-foreground'>{data.epoxy.unit}</span>
                </div>
                <div className='text-xs text-muted-foreground'>{t('epoxy.balance')}</div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </Main>
  )
}

/** One cheque: which site and stage, how much, and how long it has waited (or when it was paid). */
function ChequeRow({ item, onOpen, late, paid }: { item: ChequeItem; onOpen: () => void; late?: boolean; paid?: boolean }) {
  const { t } = useTranslation()
  return (
    <li>
      <button type='button' onClick={onOpen} className='flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition-colors hover:bg-muted'>
        <StatusDot tone={paid ? 'ok' : late ? 'problem' : 'attention'} className='size-2.5' />
        <div className='min-w-0 flex-1'>
          <div className='truncate text-sm font-medium'>{item.siteName}</div>
          <div className='truncate text-xs text-muted-foreground'>
            {item.contractorName} · {item.stage}%
          </div>
        </div>
        <div className='shrink-0 text-end'>
          <div className='text-sm font-semibold tabular-nums'>{money(item.amount)}</div>
          <div className={cn('text-xs text-muted-foreground', late && 'text-destructive')}>
            {paid
              ? date(item.on)
              : item.days != null
                ? item.days === 0
                  ? t('dashboard.today')
                  : t('dashboard.daysAgo', { count: item.days })
                : '—'}
          </div>
        </div>
      </button>
    </li>
  )
}

function Tile({
  label,
  value,
  hint,
  tone,
  to,
}: {
  label: string
  value: string
  hint?: string
  tone?: 'attention'
  /** The sites the number counts, opened in the Sites list. */
  to?: { view?: 'followUp' | 'completed'; paid?: 'month' }
}) {
  const body = (
    <Card className={cn('h-full gap-1 px-4 py-4 transition-colors md:px-5', to && 'hover:bg-muted/40 active:scale-[0.98] active:bg-muted/60')}>
      <div className='flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm'>
        {tone && <StatusDot tone={tone} />}
        <span className='min-w-0 flex-1 truncate'>{label}</span>
        {/* A chevron says the tile opens the sites it counts. */}
        {to && <ChevronLeft className='size-4 shrink-0 text-muted-foreground/60 ltr:rotate-180' />}
      </div>
      <div className='flex min-w-0 items-baseline gap-2'>
        <span className='truncate text-2xl font-semibold sm:text-3xl'>{value}</span>
        {hint && <span className='shrink-0 text-xs text-muted-foreground'>{hint}</span>}
      </div>
    </Card>
  )
  return to ? (
    <Link to='/sites' search={to} className='block transition-transform'>
      {body}
    </Link>
  ) : (
    body
  )
}
