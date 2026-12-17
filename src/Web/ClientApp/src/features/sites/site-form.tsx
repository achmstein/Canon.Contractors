import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { CreateSiteCommand, EpoxySupply, type SiteDto, UpdateSiteCommand } from '@/web-api-client'
import { sitesApi } from '@/lib/api'
import { today } from '@/lib/format'
import { problemOf } from '@/lib/handle-server-error'
import { useContractors, useEngineers, useRefresh } from '@/lib/queries'
import { useSiteSheet } from '@/hooks/use-sheet-param'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSeparator } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { ToggleSwitch } from '@/components/ui/toggle-switch'
import { OptionSelect } from '@/components/option-select'
import { deviceModels } from '@/features/print/site-documents'

type Form = {
  contractorId?: string
  engineerId?: string
  name: string
  contractNumber: string
  hospital: string
  deviceModel: string
  deviceSerial: string
  installedOn: string
  warrantyMonths: string
  invoiceNumber: string
  vatIncluded?: boolean
  finalInvoice: string
  acUnits: string
  leadGlass: string
  isDelivered: boolean
  fundsReceivedOn: string
  epoxySupply: EpoxySupply
  epoxyQuantity: string
  notes: string
}

const fromSite = (s?: SiteDto, contractorId?: string): Form => ({
  contractorId: s?.contractorId ?? contractorId,
  engineerId: s?.engineerId ?? undefined,
  name: s?.name ?? '',
  contractNumber: s?.contractNumber ?? '',
  hospital: s?.hospital ?? '',
  deviceModel: s?.deviceModel ?? '',
  deviceSerial: s?.deviceSerial ?? '',
  installedOn: s?.installedOn ?? '',
  warrantyMonths: s?.warrantyMonths?.toString() ?? '',
  invoiceNumber: s?.invoiceNumber ?? '',
  vatIncluded: s?.vatIncluded ?? undefined,
  finalInvoice: s?.finalInvoice?.toString() ?? '',
  acUnits: s?.acUnits ? String(s.acUnits) : '',
  leadGlass: s?.leadGlass ? String(s.leadGlass) : '',
  isDelivered: s?.isDelivered ?? false,
  fundsReceivedOn: s?.fundsReceivedOn ?? '',
  epoxySupply: s?.epoxySupply ?? EpoxySupply.None,
  epoxyQuantity: s?.epoxyQuantity?.toString() ?? '',
  notes: s?.notes ?? '',
})

const num = (v: string) => (v.trim() === '' ? undefined : Number(v))

/** Add a site, or change one: the facts that come from the contract and the site visits. */
export function SiteForm({
  open,
  onOpenChange,
  site,
  contractorId,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  site?: SiteDto
  contractorId?: string
}) {
  const { t } = useTranslation()
  const refresh = useRefresh()
  const sheet = useSiteSheet()
  const contractors = useContractors()
  const engineers = useEngineers()
  const [form, setForm] = useState<Form>(() => fromSite(site, contractorId))
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }))

  const save = useMutation({
    mutationFn: () => {
      const fields = {
        contractorId: form.contractorId,
        engineerId: form.engineerId,
        name: form.name,
        contractNumber: form.contractNumber || undefined,
        hospital: form.hospital || undefined,
        deviceModel: form.deviceModel || undefined,
        deviceSerial: form.deviceSerial || undefined,
        installedOn: form.installedOn || undefined,
        warrantyMonths: num(form.warrantyMonths),
        invoiceNumber: form.invoiceNumber || undefined,
        vatIncluded: form.vatIncluded,
        finalInvoice: num(form.finalInvoice),
        acUnits: num(form.acUnits) ?? 0,
        leadGlass: num(form.leadGlass) ?? 0,
        epoxySupply: form.epoxySupply,
        epoxyQuantity: form.epoxySupply === EpoxySupply.None ? undefined : num(form.epoxyQuantity),
        notes: form.notes || undefined,
        isDelivered: form.isDelivered,
        fundsReceivedOn: form.fundsReceivedOn || undefined,
      }
      return site
        ? sitesApi.updateSite(site.id, new UpdateSiteCommand({ ...fields, id: site.id, version: site.version }))
        : sitesApi.createSite(new CreateSiteCommand(fields))
    },
    onSuccess: (saved) => {
      refresh()
      toast.success(t('common.saved'))
      onOpenChange(false)
      if (!site) sheet.open(saved.id)
    },
    onError: (err) => setErrors(problemOf(err)?.errors ?? {}),
  })

  const error = (key: string) =>
    errors[key]?.length ? <FieldError>{errors[key].join(' ')}</FieldError> : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90svh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>{site ? t('sites.edit') : t('sites.new')}</DialogTitle>
        </DialogHeader>
        <form
          id='site-form'
          onSubmit={(e) => {
            e.preventDefault()
            save.mutate()
          }}
        >
          <FieldGroup className='gap-4'>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field>
                <FieldLabel htmlFor='name'>{t('sites.site')}</FieldLabel>
                <Input id='name' required value={form.name} onChange={(e) => set('name', e.target.value)} />
                {error('name')}
              </Field>
              <Field>
                <FieldLabel htmlFor='contractNumber'>{t('sites.contractNumber')}</FieldLabel>
                <Input id='contractNumber' dir='ltr' className='rtl:text-right' value={form.contractNumber} onChange={(e) => set('contractNumber', e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor='contractorId'>{t('sites.contractor')}</FieldLabel>
                <OptionSelect
                  id='contractorId'
                  value={form.contractorId}
                  onChange={(v) => set('contractorId', v)}
                  placeholder={t('common.choose')}
                  options={(contractors.data ?? []).filter((c) => c.isActive || c.id === form.contractorId).map((c) => ({ value: c.id, label: c.name }))}
                />
                {error('contractorId')}
              </Field>
              <Field>
                <FieldLabel htmlFor='engineerId'>{t('sites.engineer')}</FieldLabel>
                <OptionSelect
                  id='engineerId'
                  value={form.engineerId}
                  onChange={(v) => set('engineerId', v)}
                  allLabel={t('common.none')}
                  options={(engineers.data ?? []).filter((e) => e.isActive || e.id === form.engineerId).map((e) => ({ value: e.id, label: e.name }))}
                />
              </Field>
            </div>

            <FieldSeparator>{t('sites.device')}</FieldSeparator>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field className='sm:col-span-2'>
                <FieldLabel htmlFor='hospital'>{t('sites.hospital')}</FieldLabel>
                <Input id='hospital' value={form.hospital} onChange={(e) => set('hospital', e.target.value)} />
                <FieldDescription>{t('sites.hospitalHint')}</FieldDescription>
                {error('hospital')}
              </Field>
              <Field>
                <FieldLabel htmlFor='deviceModel'>{t('sites.deviceModel')}</FieldLabel>
                <Input id='deviceModel' dir='ltr' className='rtl:text-right' list='device-models' value={form.deviceModel} onChange={(e) => set('deviceModel', e.target.value)} />
                <datalist id='device-models'>
                  {deviceModels.map((m) => (
                    <option key={m.model} value={m.model} />
                  ))}
                </datalist>
                {error('deviceModel')}
              </Field>
              <Field>
                <FieldLabel htmlFor='deviceSerial'>{t('sites.deviceSerial')}</FieldLabel>
                <Input id='deviceSerial' dir='ltr' className='rtl:text-right' value={form.deviceSerial} onChange={(e) => set('deviceSerial', e.target.value)} />
                {error('deviceSerial')}
              </Field>
              <Field>
                <FieldLabel htmlFor='installedOn'>{t('sites.installedOn')}</FieldLabel>
                <Input id='installedOn' type='date' max={today()} value={form.installedOn} onChange={(e) => set('installedOn', e.target.value)} />
                {error('installedOn')}
              </Field>
              <Field>
                <FieldLabel htmlFor='warrantyMonths'>{t('sites.warrantyMonths')}</FieldLabel>
                <Input id='warrantyMonths' type='number' inputMode='numeric' min={1} max={240} step={1} value={form.warrantyMonths} onChange={(e) => set('warrantyMonths', e.target.value)} />
                {error('warrantyMonths')}
              </Field>
            </div>

            <FieldSeparator>{t('sites.amounts')}</FieldSeparator>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field>
                <FieldLabel htmlFor='invoiceNumber'>{t('sites.invoiceNumber')}</FieldLabel>
                <Input id='invoiceNumber' dir='ltr' className='rtl:text-right' value={form.invoiceNumber} onChange={(e) => set('invoiceNumber', e.target.value)} />
                {error('invoiceNumber')}
              </Field>
              <Field>
                <FieldLabel htmlFor='vatIncluded'>{t('sites.vat')}</FieldLabel>
                <OptionSelect
                  id='vatIncluded'
                  value={form.vatIncluded == null ? undefined : form.vatIncluded ? 'yes' : 'no'}
                  onChange={(v) => set('vatIncluded', v == null ? undefined : v === 'yes')}
                  allLabel={t('sites.vatUnknown')}
                  options={[
                    { value: 'yes', label: t('sites.vatIncluded') },
                    { value: 'no', label: t('sites.vatExcluded') },
                  ]}
                />
              </Field>
            </div>
            <div className='grid gap-4 sm:grid-cols-3'>
              <Field>
                <FieldLabel htmlFor='finalInvoice'>{t('money.finalInvoice')}</FieldLabel>
                <Input id='finalInvoice' type='number' inputMode='decimal' min={0} step='any' value={form.finalInvoice} onChange={(e) => set('finalInvoice', e.target.value)} />
                {error('finalInvoice')}
              </Field>
              <Field>
                <FieldLabel htmlFor='acUnits'>{t('money.acUnits')}</FieldLabel>
                <Input id='acUnits' type='number' inputMode='decimal' min={0} step='any' value={form.acUnits} onChange={(e) => set('acUnits', e.target.value)} />
              </Field>
              <Field>
                <FieldLabel htmlFor='leadGlass'>{t('money.leadGlass')}</FieldLabel>
                <Input id='leadGlass' type='number' inputMode='decimal' min={0} step='any' value={form.leadGlass} onChange={(e) => set('leadGlass', e.target.value)} />
              </Field>
            </div>

            <Label className='flex items-start justify-between gap-3 rounded-xl border p-3'>
              <span className='space-y-1'>
                <span className='block'>{t('sites.delivered')}</span>
                <span className='block text-xs font-normal text-muted-foreground'>{t('sites.deliveredHint')}</span>
              </span>
              <ToggleSwitch checked={form.isDelivered} onCheckedChange={(v) => set('isDelivered', v)} />
            </Label>

            <Field>
              <FieldLabel htmlFor='fundsReceivedOn'>{t('sites.fundsReceivedOn')}</FieldLabel>
              <Input
                id='fundsReceivedOn'
                type='date'
                className='w-48'
                max={today()}
                value={form.fundsReceivedOn}
                onChange={(e) => set('fundsReceivedOn', e.target.value)}
              />
              <FieldDescription>{t('sites.fundsReceivedHint')}</FieldDescription>
              {error('fundsReceivedOn')}
            </Field>

            <FieldSeparator>{t('nav.epoxy')}</FieldSeparator>
            <div className='grid gap-4 sm:grid-cols-2'>
              <Field>
                <FieldLabel htmlFor='epoxySupply'>{t('epoxy.supply')}</FieldLabel>
                <OptionSelect
                  id='epoxySupply'
                  value={form.epoxySupply}
                  onChange={(v) => set('epoxySupply', (v as EpoxySupply) ?? EpoxySupply.None)}
                  options={Object.values(EpoxySupply).map((s) => ({ value: s, label: t(`epoxySupply.${s}`) }))}
                />
              </Field>
              {form.epoxySupply !== EpoxySupply.None && (
                <Field>
                  <FieldLabel htmlFor='epoxyQuantity'>{t('epoxy.quantity')}</FieldLabel>
                  <Input id='epoxyQuantity' type='number' inputMode='decimal' min={0} step='any' value={form.epoxyQuantity} onChange={(e) => set('epoxyQuantity', e.target.value)} />
                  {error('epoxyQuantity')}
                </Field>
              )}
            </div>

            <Field>
              <FieldLabel htmlFor='notes'>{t('sites.notes')}</FieldLabel>
              <Textarea id='notes' rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
            </Field>
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type='submit' form='site-form' disabled={save.isPending}>
            {save.isPending && <Spinner />}
            {t('common.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
