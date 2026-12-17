import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Check, Info, MoreHorizontal, Pencil, Printer, Trash2, Undo2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  PaymentAction,
  PaymentRequest,
  PaymentStatus,
  PaymentTrack,
  SiteAlert,
  type SiteDto,
  StageBlocker,
  type StagePaymentDto,
} from '@/web-api-client'
import { sitesApi } from '@/lib/api'
import { date, dateTime, money, percent, quantity, today } from '@/lib/format'
import { useRefresh } from '@/lib/queries'
import { alertTone, phaseTone } from '@/lib/tone'
import { cn } from '@/lib/utils'
import { useCanEdit, useIsAdmin } from '@/stores/auth-store'
import { useSiteSheet } from '@/hooks/use-sheet-param'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { DateField } from '@/components/ui/date-field'
import { Spinner } from '@/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { MoneyBar, MoneyLegend } from '@/components/money-bar'
import { NextStep } from '@/components/next-step'
import { DetailSheet, PropertyList } from '@/components/page'
import { StageProgress } from '@/components/stage-progress'
import { StatusBadge } from '@/components/status-badge'
import { certificates, durationText, missingFor, siteDocumentUrl, siteDocuments, type SiteDocument } from '@/features/print/site-documents'
import { chequeRequestUrl } from '@/features/print/cheque-request'
import { SiteForm } from './site-form'

/** One site over whatever page it was opened from (?site=<id>): its money, its four cheques, its history. */
export function SiteSheet() {
  const { t } = useTranslation()
  const { id, close } = useSiteSheet()
  const canEdit = useCanEdit()
  const isAdmin = useIsAdmin()
  const refresh = useRefresh()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const query = useQuery({ queryKey: ['site', id], queryFn: () => sitesApi.getSite(id!), enabled: !!id })
  const site = query.data

  const remove = useMutation({
    mutationFn: () => sitesApi.deleteSite(id!),
    onSuccess: () => {
      toast.success(t('sites.deleted'))
      setDeleting(false)
      close()
      refresh()
    },
  })

  return (
    <>
      <DetailSheet
        open={!!id}
        onOpenChange={(open) => !open && close()}
        loading={query.isLoading || !site}
        title={site?.name}
        badges={
          site && (
            <>
              <StatusBadge tone={phaseTone(site.phase)}>{t(`phase.${site.phase}`)}</StatusBadge>
              {site.isDelivered && <StatusBadge tone='neutral'>{t('sites.delivered')}</StatusBadge>}
              {site.fundsReceivedOn && (
                <StatusBadge tone='neutral'>{t('sites.fundsReceived', { date: date(site.fundsReceivedOn) })}</StatusBadge>
              )}
            </>
          )
        }
        description={
          site && (
            <>
              {[site.contractorName, site.engineerName].filter(Boolean).join(' · ')}
              {site.contractNumber && (
                <>
                  {' · '}
                  {t('sites.contract')} <bdi dir='ltr'>{site.contractNumber}</bdi>
                </>
              )}
            </>
          )
        }
        actions={
          site &&
          canEdit && (
            <>
              <Button variant='outline' size='sm' onClick={() => setEditing(true)}>
                <Pencil />
                {t('common.edit')}
              </Button>
              {isAdmin && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant='ghost' size='icon' aria-label={t('common.more')}>
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuItem variant='destructive' onClick={() => setDeleting(true)}>
                      <Trash2 />
                      {t('common.delete')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </>
          )
        }
        notice={
          site &&
          site.alerts.length > 0 && (
            <div className='flex flex-wrap gap-2'>
              {site.alerts.map((a) => (
                <StatusBadge key={a} tone={alertTone(a)}>
                  {t(`alert.${a}`)}
                </StatusBadge>
              ))}
            </div>
          )
        }
        properties={site && <SiteFacts site={site} />}
      >
        {site && (
          <Tabs defaultValue='payments'>
            <TabsList>
              <TabsTrigger value='payments'>{t('sites.payments')}</TabsTrigger>
              <TabsTrigger value='documents'>{t('sites.documents')}</TabsTrigger>
              <TabsTrigger value='history'>{t('sites.history')}</TabsTrigger>
            </TabsList>
            <TabsContent value='payments' className='pt-4'>
              <Payments site={site} canEdit={canEdit} />
            </TabsContent>
            <TabsContent value='documents' className='pt-4'>
              <Documents site={site} />
            </TabsContent>
            <TabsContent value='history' className='pt-3'>
              <History id={site.id} />
            </TabsContent>
          </Tabs>
        )}
      </DetailSheet>

      {editing && site && <SiteForm key={site.version} open onOpenChange={setEditing} site={site} />}

      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t('sites.deleteTitle')}
        desc={t('sites.deleteConfirm', { name: site?.name })}
        confirmText={t('common.delete')}
        destructive
        isLoading={remove.isPending}
        handleConfirm={() => remove.mutate()}
      />
    </>
  )
}

function SiteFacts({ site }: { site: SiteDto }) {
  const { t } = useTranslation()
  return (
    <div className='space-y-5'>
      <div className='flex flex-wrap items-end justify-between gap-x-6 gap-y-3'>
        <div>
          <div className='text-xs text-muted-foreground'>{t('money.remaining')}</div>
          <div className='text-3xl font-semibold tracking-tight'>{money(site.remaining)}</div>
          <div className='text-xs text-muted-foreground'>{t('money.ofTotal', { total: money(site.total) })}</div>
        </div>
        <div className='flex flex-col items-end gap-1.5'>
          <NextStep site={site} />
          <div className='flex items-center gap-2'>
            <StageProgress stage={site.paidStage} />
            {site.lastPaidOn && (
              <span className='text-xs text-muted-foreground'>{t('sites.lastPaid', { date: date(site.lastPaidOn) })}</span>
            )}
          </div>
        </div>
      </div>
      <MoneyBar values={site} />
      <MoneyLegend values={site} />
      <PropertyList
        className='rounded-xl bg-muted/50 p-4'
        items={[
          { label: t('sites.hospital'), value: site.hospital ?? undefined },
          { label: t('sites.deviceModel'), value: site.deviceModel ?? undefined },
          { label: t('sites.deviceSerial'), value: site.deviceSerial ?? undefined },
          { label: t('sites.installedOn'), value: site.installedOn ? date(site.installedOn) : undefined },
          { label: t('sites.warranty'), value: site.warrantyMonths ? durationText(site.warrantyMonths) : undefined },
          { label: t('money.finalInvoice'), value: site.finalInvoice != null ? money(site.finalInvoice) : undefined },
          { label: t('sites.invoiceNumber'), value: site.invoiceNumber ?? undefined },
          { label: t('sites.acInvoice'), value: site.acUnits ? money(site.acUnits) : undefined },
          { label: t('sites.acInstalledOn'), value: site.acInstalledOn ? date(site.acInstalledOn) : undefined },
          { label: t('money.leadGlass'), value: site.leadGlass ? money(site.leadGlass) : undefined },
          {
            label: t('nav.epoxy'),
            value:
              site.epoxySupply === 'None'
                ? undefined
                : `${t(`epoxySupply.${site.epoxySupply}`)}${site.epoxyQuantity != null ? ` · ${quantity(site.epoxyQuantity)}` : ''}`,
          },
          ...(site.notes ? [{ label: t('sites.notes'), value: site.notes, wide: true }] : []),
        ]}
      />
    </div>
  )
}

/** The site's papers besides the cheque requests: each one prints once the site holds what it says. */
function Documents({ site }: { site: SiteDto }) {
  const { t } = useTranslation()
  const own = siteDocuments.filter((d) => !certificates.includes(d))
  return (
    <div className='space-y-5'>
      <DocumentList site={site} docs={own} />
      <section className='space-y-2'>
        <div>
          <h3 className='text-sm font-semibold'>{t('documents.certificates')}</h3>
          <p className='text-xs text-muted-foreground'>
            {t('documents.certificatesHint')}
            {site.contractNumber && (
              <>
                {' '}
                <bdi dir='ltr'>{site.contractNumber}</bdi>
              </>
            )}
          </p>
        </div>
        <DocumentList site={site} docs={certificates} />
      </section>
    </div>
  )
}

function DocumentList({ site, docs }: { site: SiteDto; docs: SiteDocument[] }) {
  const { t } = useTranslation()
  return (
    <ul className='divide-y rounded-xl border'>
      {docs.map((doc) => {
        const missing = missingFor(doc, site)
        return (
          <li key={doc} className='flex items-center justify-between gap-3 p-3'>
            <div className='min-w-0'>
              <div className='text-sm font-medium'>{t(`documents.${doc}`)}</div>
              <div className='text-xs text-muted-foreground'>
                {missing.length
                  ? t('documents.needs', { what: missing.map((m) => t(`documents.missing.${m}`)).join(' · ') })
                  : t(`documents.${doc}Hint`)}
              </div>
            </div>
            {missing.length === 0 && (
              <Button variant='outline' size='sm' asChild>
                <a href={siteDocumentUrl(site.id, doc)} target='_blank' rel='noreferrer'>
                  <Printer />
                  {t('documents.print')}
                </a>
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}

type Step = { stage: number; action: PaymentAction.Request | PaymentAction.Pay }

/** Whose cheques a timeline shows: the contractor's four, or the air conditioning supplier's two. */
type Track = PaymentTrack.Contractor | PaymentTrack.AirConditioning

const trackOf = (site: SiteDto, track: Track) =>
  track === PaymentTrack.AirConditioning
    ? { payments: site.acPayments, known: site.acUnits > 0, beneficiary: site.acSupplier ?? '', print: (stage: number) => chequeRequestUrl(site.id, stage, 'ac') }
    : { payments: site.payments, known: site.finalInvoice != null, beneficiary: site.contractorName, print: (stage: number) => chequeRequestUrl(site.id, stage) }

/** The contractor's four cheques and, when the site has air conditioning, its supplier's two. */
function Payments({ site, canEdit }: { site: SiteDto; canEdit: boolean }) {
  const { t } = useTranslation()
  const hasAc = site.acUnits > 0 || !!site.acSupplier || site.acPayments.some((p) => p.status !== PaymentStatus.NotRequested)
  return (
    <div className='space-y-6'>
      <PaymentTimeline site={site} track={PaymentTrack.Contractor} canEdit={canEdit} />
      {hasAc && (
        <section className='space-y-3'>
          <h3 className='text-sm font-semibold'>
            {t('sites.acPayments')}
            {site.acSupplier && <span className='font-normal text-muted-foreground'> · {site.acSupplier}</span>}
          </h3>
          {site.acSupplier ? (
            <PaymentTimeline site={site} track={PaymentTrack.AirConditioning} canEdit={canEdit} />
          ) : (
            <p className='text-xs text-muted-foreground'>{t('sites.acNoSupplier')}</p>
          )}
        </section>
      )}
      <p className='flex gap-2 text-xs text-muted-foreground'>
        <Info className='mt-0.5 size-3.5 shrink-0' />
        {t('cheque.howTo')}
      </p>
    </div>
  )
}

/**
 * One track's stages as a timeline, in order. Each stage's cheque is requested, then paid; only
 * the first unpaid stage can move, and only the latest step can be undone.
 */
function PaymentTimeline({ site, track, canEdit }: { site: SiteDto; track: Track; canEdit: boolean }) {
  const { t } = useTranslation()
  const [step, setStep] = useState<Step>()
  const [undoing, setUndoing] = useState<StagePaymentDto>()
  const update = usePaymentUpdate(site, track)
  const { payments, known, print } = trackOf(site, track)
  const overdue = track === PaymentTrack.Contractor && site.alerts.includes(SiteAlert.ChequeOverdue)

  const current = payments.find((p) => p.status !== PaymentStatus.Paid)
  const latest = [...payments].reverse().find((p) => p.status !== PaymentStatus.NotRequested)

  return (
    <div>
      <ol>
        {payments.map((p, i) => {
          const isCurrent = p.stage === current?.stage
          const last = i === payments.length - 1
          const paid = p.status === PaymentStatus.Paid
          const requested = p.status === PaymentStatus.Requested
          // The first unpaid stage can move only once its own condition is met.
          const blocked = isCurrent && !requested && p.blocker !== StageBlocker.None
          return (
            <li key={p.stage} className='relative flex gap-4 pb-4 last:pb-0'>
              {!last && (
                <span
                  aria-hidden
                  className={cn('absolute start-[15px] top-9 bottom-0 w-0.5 rounded-full', paid ? 'bg-success/60' : 'bg-border')}
                />
              )}
              <span
                aria-hidden
                className={cn(
                  'relative z-10 mt-3 flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                  paid && 'bg-success text-white',
                  requested && 'bg-background ring-2 ring-warning',
                  !paid && !requested && isCurrent && 'bg-background ring-2 ring-foreground',
                  !paid && !requested && !isCurrent && 'border-2 border-dashed border-border bg-background text-muted-foreground'
                )}
              >
                {paid ? <Check className='size-4' /> : p.stage}
              </span>

              <div
                className={cn(
                  'flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-card px-4 py-3',
                  isCurrent && 'border-foreground/20 shadow-sm',
                  !paid && !requested && !isCurrent && 'bg-transparent'
                )}
              >
                <div className='min-w-0 flex-1'>
                  <div className='flex flex-wrap items-baseline gap-x-2'>
                    <span className={cn('text-base font-semibold tabular-nums', !paid && !requested && !isCurrent && 'text-muted-foreground')}>
                      {known ? money(p.amount) : '—'}
                    </span>
                    <span className='text-xs text-muted-foreground'>
                      {t('dashboard.tranche', { stage: p.stage })} · {percent(p.share)}
                    </span>
                  </div>
                  <div className='mt-0.5 text-xs text-muted-foreground'>
                    {paid && (
                      <>
                        {t('cheque.paidOn', { date: date(p.paidOn) })}
                        {p.chequeNumber && (
                          <>
                            {' · '}
                            {t('cheque.number_short', { number: '' })}
                            <bdi dir='ltr'>{p.chequeNumber}</bdi>
                          </>
                        )}
                      </>
                    )}
                    {requested && (
                      <span className={cn(overdue && 'text-destructive')}>
                        {p.requestedOn ? t('cheque.requestedOn', { date: date(p.requestedOn) }) : t('payment.Requested')}
                        {p.daysWaiting != null && ` · ${t('cheque.waitingDays', { count: p.daysWaiting })}`}
                      </span>
                    )}
                    {blocked && t(track === PaymentTrack.AirConditioning ? `blocker.ac.${p.blocker}` : `blocker.${p.blocker}`, { date: date(p.dueOn) })}
                    {!paid && !requested && isCurrent && !blocked && (known ? t('cheque.dueNow') : t('cheque.noAmount'))}
                    {!paid && !requested && !isCurrent && t('cheque.after', { stage: payments[i - 1]?.stage })}
                  </div>
                </div>

                {(canEdit || requested || paid) && (
                  <div className='flex items-center gap-1'>
                    {canEdit && isCurrent && !requested && !blocked && (
                      <>
                        <Button
                          variant='link'
                          size='sm'
                          className='text-muted-foreground'
                          onClick={() => setStep({ stage: p.stage, action: PaymentAction.Pay })}
                        >
                          {t('cheque.payDirect')}
                        </Button>
                        <Button size='sm' onClick={() => setStep({ stage: p.stage, action: PaymentAction.Request })}>
                          {t('cheque.request')}
                        </Button>
                      </>
                    )}
                    {canEdit && isCurrent && requested && (
                      <Button size='sm' onClick={() => setStep({ stage: p.stage, action: PaymentAction.Pay })}>
                        {t('cheque.pay')}
                      </Button>
                    )}
                    {(requested || paid) && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button asChild variant='ghost' size='icon' className='size-8'>
                            <a href={print(p.stage)} target='_blank' rel='noreferrer' aria-label={t('cheque.print')}>
                              <Printer />
                            </a>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{t('cheque.print')}</TooltipContent>
                      </Tooltip>
                    )}
                    {canEdit && latest?.stage === p.stage && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button variant='ghost' size='icon' className='size-8' aria-label={t('cheque.undo')} onClick={() => setUndoing(p)}>
                            <Undo2 />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{t('cheque.undo')}</TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      {step && (
        <ChequeDialog
          key={`${step.stage}-${step.action}`}
          site={site}
          track={track}
          step={step}
          onOpenChange={(open) => !open && setStep(undefined)}
        />
      )}

      <ConfirmDialog
        open={!!undoing}
        onOpenChange={(open) => !open && setUndoing(undefined)}
        title={t('cheque.undoTitle', { stage: undoing?.stage })}
        desc={undoing?.status === PaymentStatus.Paid ? t('cheque.undoPaid') : t('cheque.undoRequested')}
        confirmText={t('cheque.undo')}
        isLoading={update.isPending}
        handleConfirm={() =>
          undoing &&
          update.mutate(
            { stage: undoing.stage, action: PaymentAction.Undo },
            { onSuccess: () => (setUndoing(undefined), toast.success(t('cheque.undone'))) }
          )
        }
      />
    </div>
  )
}

function usePaymentUpdate(site: SiteDto, track: Track) {
  const queryClient = useQueryClient()
  const refresh = useRefresh()
  return useMutation({
    mutationFn: ({ stage, action, on, chequeNumber }: { stage: number; action: PaymentAction; on?: string; chequeNumber?: string }) =>
      sitesApi.updatePayment(site.id, stage, new PaymentRequest({ action, on, chequeNumber, version: site.version, track })),
    onSuccess: (updated) => {
      queryClient.setQueryData(['site', site.id], updated)
      refresh()
    },
  })
}

/** Request a stage's cheque, or record it paid: a date (today by default) and, when paid, its number. */
function ChequeDialog({ site, track, step, onOpenChange }: { site: SiteDto; track: Track; step: Step; onOpenChange: (open: boolean) => void }) {
  const { t } = useTranslation()
  const update = usePaymentUpdate(site, track)
  const { payments, known, beneficiary, print } = trackOf(site, track)
  const [on, setOn] = useState(today())
  const [number, setNumber] = useState('')
  const pay = step.action === PaymentAction.Pay
  const payment = payments.find((p) => p.stage === step.stage)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    update.mutate(
      { stage: step.stage, action: step.action, on, chequeNumber: pay ? number || undefined : undefined },
      {
        onSuccess: () => {
          if (pay) toast.success(t('cheque.paid'))
          else
            toast.success(t('cheque.requested'), {
              action: { label: t('cheque.print'), onClick: () => window.open(print(step.stage), '_blank') },
            })
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <form onSubmit={submit} className='grid gap-5'>
          <DialogHeader>
            <DialogTitle>{t(pay ? 'cheque.payTitle' : 'cheque.requestTitle', { stage: step.stage })}</DialogTitle>
            <DialogDescription>{t(pay ? 'cheque.payHint' : 'cheque.requestHint')}</DialogDescription>
          </DialogHeader>
          {payment && known && (
            <div className='rounded-xl bg-muted/60 px-4 py-3'>
              <div className='text-xs text-muted-foreground'>
                {beneficiary} · {site.name}
              </div>
              <div className='text-2xl font-semibold tabular-nums'>{money(payment.amount)}</div>
            </div>
          )}
          <FieldGroup>
            <Field>
              <FieldLabel id='cheque-on-label'>{t('cheque.date')}</FieldLabel>
              <DateField aria-labelledby='cheque-on-label' required max={today()} value={on || null} onValueChange={(v) => setOn(v ?? '')} />
            </Field>
            {pay && (
              <Field>
                <FieldLabel htmlFor='cheque-number'>
                  {t('cheque.number')} <span className='font-normal text-muted-foreground'>({t('cheque.optional')})</span>
                </FieldLabel>
                <Input
                  id='cheque-number'
                  dir='ltr'
                  className='rtl:text-right'
                  autoComplete='off'
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                />
              </Field>
            )}
          </FieldGroup>
          <DialogFooter>
            <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type='submit' disabled={update.isPending || !on}>
              {update.isPending && <Spinner />}
              {t(pay ? 'cheque.pay' : 'cheque.request')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function History({ id }: { id: string }) {
  const { t, i18n } = useTranslation()
  const query = useQuery({ queryKey: ['site-history', id], queryFn: () => sitesApi.getSiteHistory(id) })
  // A stage's cheque is logged as e.g. "Payment80.Status": shown as "80% stage · status".
  const field = (name: string) => {
    const m = /^Payment(\d+)\.(\w+)$/.exec(name)
    if (m) return `${t('dashboard.tranche', { stage: m[1] })} · ${t(`fields.payment.${m[2]}`)}`
    return i18n.exists(`fields.${name}`) ? t(`fields.${name}`) : name
  }
  const value = (name: string, v: string | undefined) => {
    if (v == null || v === '') return '—'
    if (name.endsWith('.Status')) return t(`payment.${v}`)
    if (name === 'EpoxySupply') return t(`epoxySupply.${v}`)
    if (v === 'true') return t('common.yes')
    if (v === 'false') return t('common.no')
    return v
  }

  if (query.isLoading) return <Spinner />
  if (!query.data?.length) return <p className='text-sm text-muted-foreground'>{t('sites.noHistory')}</p>

  return (
    <ol className='space-y-4'>
      {query.data.map((h) => (
        <li key={h.id} className='border-s-2 ps-3'>
          <div className='text-sm'>
            <span className='font-medium'>{t(`history.${h.action}`)}</span>
            <span className='text-muted-foreground'>
              {' · '}
              {h.userName ?? t('history.system')} · {dateTime(h.at)}
            </span>
          </div>
          {h.changes.length > 0 && (
            <ul className='mt-1 space-y-0.5 text-xs text-muted-foreground'>
              {h.changes.map((c) => (
                <li key={c.field}>
                  {field(c.field)}: <span dir='auto'>{value(c.field, c.from)}</span>
                  <ArrowRight className='mx-1 inline size-3 rtl:-scale-x-100' />
                  <span dir='auto' className='text-foreground'>{value(c.field, c.to)}</span>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  )
}
