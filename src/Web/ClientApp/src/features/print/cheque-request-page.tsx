import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { type EpoxyReceiptDto, PaymentStatus, type SettingsDto, type SiteDto, type StagePaymentDto } from '@/web-api-client'
import { epoxyApi, sitesApi } from '@/lib/api'
import { today } from '@/lib/format'
import { useSettings } from '@/lib/queries'
import type { ChequeCategory, ChequeRequest } from './cheque-request'
import { ChequeRequestForm } from './cheque-request-form'
import { PrintShell } from './print-shell'

const chequeRoute = getRouteApi('/_print/print/cheque-request')
const epoxyRoute = getRouteApi('/_print/print/epoxy-cheque')

const DEPARTMENT = 'المشروعات'
// The category accounts files a supplier's cheque under.
const SUPPLIER_CATEGORY: ChequeCategory = 'مشتريات متنوعة'

const started = (p: StagePaymentDto | undefined) => p && p.status !== PaymentStatus.NotRequested

/** The stages paid before this one, each with the stage it completed (60%, 80%, …), as the form lists them. */
const paidBefore = (payments: StagePaymentDto[], stage: number) =>
  payments
    .filter((p) => p.stage < stage && p.status === PaymentStatus.Paid)
    .map((p) => ({ amount: p.amount, share: p.stage / 100, paidOn: p.paidOn ?? undefined, byCheque: true }))

/** One stage of a site's final invoice, paid to the site's contractor. */
function contractorRequest(site: SiteDto, stage: number, settings: SettingsDto): ChequeRequest | undefined {
  const payment = site.payments.find((p) => p.stage === stage)
  if (!started(payment)) return undefined
  const known = site.finalInvoice != null
  return {
    date: payment!.requestedOn ?? payment!.paidOn ?? today(),
    department: DEPARTMENT,
    category: 'مقاولات',
    beneficiary: site.contractorName,
    amount: known ? payment!.amount : undefined,
    paymentType: `دفعة ${stage}%`,
    share: stage / 100,
    taxRate: settings.withholdingTaxRate,
    purpose: `دفعة ${stage}% من المستخلص النهائي لموقع ${site.name}`,
    contractNumber: site.contractNumber || undefined,
    invoiceNumber: site.invoiceNumber ?? undefined,
    invoiceTotal: site.finalInvoice ?? undefined,
    previous: known ? paidBefore(site.payments, stage) : [],
  }
}

/** One of the air conditioning supplier's two cheques: 90% on installation, the rest on hand-over. */
function acRequest(site: SiteDto, stage: number, settings: SettingsDto): ChequeRequest | undefined {
  const payment = site.acPayments.find((p) => p.stage === stage)
  if (!started(payment) || !site.acSupplier) return undefined
  const known = site.acUnits > 0
  return {
    date: payment!.requestedOn ?? payment!.paidOn ?? today(),
    department: DEPARTMENT,
    category: SUPPLIER_CATEGORY,
    beneficiary: site.acSupplier,
    amount: known ? payment!.amount : undefined,
    paymentType: `دفعة ${stage}%`,
    share: stage / 100,
    taxRate: settings.withholdingTaxRate,
    purpose: `دفعة ${stage}% من فاتورة توريد وتركيب التكييفات لموقع ${site.name}`,
    contractNumber: site.contractNumber || undefined,
    invoiceNumber: site.acInvoiceNumber ?? undefined,
    invoiceTotal: known ? site.acUnits : undefined,
    previous: known ? paidBefore(site.acPayments, stage) : [],
  }
}

/** The epoxy supplier's one cheque for a delivery to the stores. */
function epoxyRequest(receipt: EpoxyReceiptDto, settings: SettingsDto): ChequeRequest | undefined {
  if (receipt.paymentStatus === PaymentStatus.NotRequested || !receipt.supplier) return undefined
  return {
    date: receipt.requestedOn ?? receipt.paidOn ?? today(),
    department: DEPARTMENT,
    category: SUPPLIER_CATEGORY,
    beneficiary: receipt.supplier,
    amount: receipt.amount ?? undefined,
    paymentType: 'دفعة 100%',
    share: 1,
    taxRate: settings.withholdingTaxRate,
    purpose: `توريد ${receipt.quantity} ${settings.epoxyUnit} ${settings.epoxyItemName} إلى مخازن الشركة`,
    invoiceNumber: receipt.invoiceNumber ?? undefined,
    invoiceTotal: receipt.amount ?? undefined,
    previous: [],
  }
}

/** A cheque request for one stage of a site, to its contractor or, with `track=ac`, to its air conditioning supplier. */
export function ChequeRequestPage() {
  const { t } = useTranslation()
  const { site: id, stage, track } = chequeRoute.useSearch()
  const site = useQuery({ queryKey: ['site', id], queryFn: () => sitesApi.getSite(id) })
  const settings = useSettings()
  const ac = track === 'ac'
  const request =
    site.data && settings.data ? (ac ? acRequest : contractorRequest)(site.data, stage, settings.data) : undefined

  return (
    <PrintShell
      loading={site.isLoading || settings.isLoading}
      title={request && `طلب إصدار شيك - ${request.beneficiary} - ${site.data?.name} - ${stage}%`}
      empty={t('print.notRequested')}
    >
      {request && <ChequeRequestForm request={request} />}
    </PrintShell>
  )
}

/** A cheque request for an epoxy delivery, to its supplier. */
export function EpoxyChequePage() {
  const { t } = useTranslation()
  const { receipt: id } = epoxyRoute.useSearch()
  const receipt = useQuery({ queryKey: ['epoxy-receipt', id], queryFn: () => epoxyApi.getEpoxyReceipt(id) })
  const settings = useSettings()
  const request = receipt.data && settings.data ? epoxyRequest(receipt.data, settings.data) : undefined

  return (
    <PrintShell
      loading={receipt.isLoading || settings.isLoading}
      title={request && `طلب إصدار شيك - ${request.beneficiary} - ${receipt.data?.date}`}
      empty={t('print.notRequested')}
    >
      {request && <ChequeRequestForm request={request} />}
    </PrintShell>
  )
}
