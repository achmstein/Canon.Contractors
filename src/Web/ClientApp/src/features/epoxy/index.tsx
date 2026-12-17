import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { AddEpoxyReceiptCommand } from '@/web-api-client'
import { epoxyApi } from '@/lib/api'
import { date, quantity, today } from '@/lib/format'
import { useRefresh } from '@/lib/queries'
import { epoxyTone } from '@/lib/tone'
import { useCanEdit, useIsAdmin } from '@/stores/auth-store'
import { useSiteSheet } from '@/hooks/use-sheet-param'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { DateField } from '@/components/ui/date-field'
import { NumberField } from '@/components/ui/number-field'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { Main } from '@/components/layout/main'
import { PageHeader, StatCard } from '@/components/page'
import { StatusBadge } from '@/components/status-badge'

export function Epoxy() {
  const { t } = useTranslation()
  const canEdit = useCanEdit()
  const isAdmin = useIsAdmin()
  const refresh = useRefresh()
  const sheet = useSiteSheet()
  const [adding, setAdding] = useState(false)
  const { data, isLoading } = useQuery({ queryKey: ['epoxy'], queryFn: () => epoxyApi.getEpoxy() })
  const s = data?.summary
  const unit = s?.unit ?? ''

  const remove = useMutation({
    mutationFn: (id: string) => epoxyApi.deleteEpoxyReceipt(id),
    onSuccess: () => refresh(),
  })

  return (
    <Main>
      <PageHeader
        title={s?.itemName ?? t('nav.epoxy')}
        actions={
          canEdit && (
            <Button onClick={() => setAdding(true)}>
              <Plus />
              {t('epoxy.receive')}
            </Button>
          )
        }
      />

      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        <StatCard loading={isLoading} label={t('epoxy.received')} value={s && `${quantity(s.received)} ${unit}`} />
        <StatCard loading={isLoading} label={t('epoxy.used')} value={s && `${quantity(s.used)} ${unit}`} />
        <StatCard loading={isLoading} label={t('epoxy.balance')} value={s && `${quantity(s.balance)} ${unit}`} />
        <Card className='gap-2'>
          <CardHeader>
            <div className='text-sm text-muted-foreground'>{t('epoxy.state')}</div>
            <div>{s && <StatusBadge tone={epoxyTone(s.state)}>{t(`epoxyState.${s.state}`)}</StatusBadge>}</div>
          </CardHeader>
        </Card>
      </div>

      {isLoading || !data ? (
        <Skeleton className='h-80' />
      ) : (
        <div className='grid gap-4 lg:grid-cols-2'>
          <Card>
            <CardHeader>
              <CardTitle className='text-base'>{t('epoxy.receipts')}</CardTitle>
            </CardHeader>
            <CardContent className='px-2'>
              {data.receipts.length === 0 ? (
                <p className='px-4 py-6 text-sm text-muted-foreground'>{t('epoxy.noReceipts')}</p>
              ) : (
                <ul className='divide-y'>
                  {data.receipts.map((r) => (
                    <li key={r.id} className='flex items-center gap-3 px-3 py-2.5'>
                      <div className='min-w-0 flex-1'>
                        <div className='font-medium tabular-nums'>
                          {quantity(r.quantity)} {unit}
                        </div>
                        <div className='truncate text-xs text-muted-foreground'>
                          {[date(r.date), r.note, r.createdBy].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                      {isAdmin && (
                        <Button variant='ghost' size='icon' aria-label={t('common.delete')} disabled={remove.isPending} onClick={() => remove.mutate(r.id)}>
                          <Trash2 />
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className='text-base'>{t('epoxy.onUsSites')}</CardTitle>
              <CardAction className='text-sm text-muted-foreground'>{data.sites.length}</CardAction>
            </CardHeader>
            <CardContent className='px-2'>
              <ul className='divide-y'>
                {data.sites.map((site) => (
                  <li key={site.id}>
                    <button
                      type='button'
                      onClick={() => sheet.open(site.id)}
                      className='flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-start hover:bg-muted/60'
                    >
                      <div className='min-w-0 flex-1'>
                        <div className='truncate font-medium'>{site.name}</div>
                        <div className='truncate text-xs text-muted-foreground'>
                          {[site.contractorName, site.engineerName].filter(Boolean).join(' · ')}
                        </div>
                      </div>
                      {site.quantity == null ? (
                        <StatusBadge tone='attention'>{t('alert.EpoxyQuantityMissing')}</StatusBadge>
                      ) : (
                        <span className='tabular-nums'>
                          {quantity(site.quantity)} {unit}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      {adding && <ReceiptForm unit={unit} onClose={() => setAdding(false)} />}
    </Main>
  )
}

function ReceiptForm({ unit, onClose }: { unit: string; onClose: () => void }) {
  const { t } = useTranslation()
  const refresh = useRefresh()
  const [day, setDay] = useState(today())
  const [qty, setQty] = useState('')
  const [note, setNote] = useState('')

  const save = useMutation({
    mutationFn: () =>
      epoxyApi.addEpoxyReceipt(new AddEpoxyReceiptCommand({ date: day, quantity: Number(qty), note: note || undefined })),
    onSuccess: () => {
      refresh()
      toast.success(t('common.saved'))
      onClose()
    },
  })

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className='sm:max-w-sm'>
        <DialogHeader>
          <DialogTitle>{t('epoxy.receive')}</DialogTitle>
        </DialogHeader>
        <form
          id='receipt-form'
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate()
          }}
        >
          <FieldGroup className='gap-4'>
            <Field>
              <FieldLabel htmlFor='r-qty'>
                {t('epoxy.quantity')} ({unit})
              </FieldLabel>
              <NumberField id='r-qty' step={0.001} required autoFocus value={qty.trim() === '' ? null : Number(qty)} onValueChange={(v) => setQty(v == null ? '' : String(v))} />
              <FieldDescription>{t('epoxy.negativeHint')}</FieldDescription>
            </Field>
            <Field>
              <FieldLabel id='r-date-label'>{t('common.date')}</FieldLabel>
              <DateField aria-labelledby='r-date-label' required value={day || null} onValueChange={(v) => setDay(v ?? '')} />
            </Field>
            <Field>
              <FieldLabel htmlFor='r-note'>{t('sites.notes')}</FieldLabel>
              <Input id='r-note' value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' form='receipt-form' disabled={save.isPending}>
            {save.isPending && <Spinner />}
            {t('common.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
