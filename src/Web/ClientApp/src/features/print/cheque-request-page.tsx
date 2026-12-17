import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { type EpoxyReceiptDto, PaymentStatus, type SettingsDto, type SiteDto, type StagePaymentDto } from '@/web-api-client'
import { epoxyApi, sitesApi } from '@/lib/api'
import { today } from '@/lib/format'
import { useSettings } from '@/lib/queries'
import type { ChequeRequest } from './cheque-request'
import { ChequeRequestForm } from './cheque-request-form'
import { PrintShell } from './print-shell'
import { roomText } from './site-documents'

const chequeRoute = getRouteApi('/_print/print/cheque-request')
const epoxyRoute = getRouteApi('/_print/print/epoxy-cheque')

const DEPARTMENT = 'المشروعات'

const started = (p: StagePaymentDto | undefined) => p && p.status !== PaymentStatus.NotRequested

/** One stage of a site's final invoice, paid to the site's contractor. */
function contractorRequest(site: SiteDto, stage: number): ChequeRequest | undefined {
  const payment = site.payments.find((p) => p.stage === stage)
  if (!started(payment)) return undefined
  return {
    date: payment!.requestedOn ?? payment!.paidOn ?? today(),
    department: DEPARTMENT,
    beneficiary: site.contractorName,
    paymentType: `دفعة ${stage}%`,
    share: stage / 100,
    purpose: `تجهيز ${roomText(site)}`,
    contractNumber: site.contractNumber || undefined,
    invoiceNumber: site.invoiceNumber ?? undefined,
  }
}

/** One of the air conditioning supplier's two cheques: 90% on installation, the rest on hand-over. */
function acRequest(site: SiteDto, stage: number): ChequeRequest | undefined {
  const payment = site.acPayments.find((p) => p.stage === stage)
  if (!started(payment) || !site.acSupplier) return undefined
  return {
    date: payment!.requestedOn ?? payment!.paidOn ?? today(),
    department: DEPARTMENT,
    beneficiary: site.acSupplier,
    paymentType: `دفعة ${stage}%`,
    share: stage / 100,
    purpose: `توريد وتركيب تكييفات ${roomText(site)}`,
    contractNumber: site.contractNumber || undefined,
    invoiceNumber: site.acInvoiceNumber ?? undefined,
  }
}

/** The epoxy supplier's one cheque for a delivery to the stores. */
function epoxyRequest(receipt: EpoxyReceiptDto, settings: SettingsDto): ChequeRequest | undefined {
  if (receipt.paymentStatus === PaymentStatus.NotRequested || !receipt.supplier) return undefined
  return {
    date: receipt.requestedOn ?? receipt.paidOn ?? today(),
    department: DEPARTMENT,
    beneficiary: receipt.supplier,
    paymentType: 'دفعة 100%',
    share: 1,
    purpose: `توريد ${receipt.quantity} ${settings.epoxyUnit} ${settings.epoxyItemName} إلى مخازن الشركة`,
    invoiceNumber: receipt.invoiceNumber ?? undefined,
  }
}

/** A cheque request for one stage of a site, to its contractor or, with `track=ac`, to its air conditioning supplier. */
export function ChequeRequestPage() {
  const { t } = useTranslation()
  const { site: id, stage, track } = chequeRoute.useSearch()
  const site = useQuery({ queryKey: ['site', id], queryFn: () => sitesApi.getSite(id) })
  const request = site.data ? (track === 'ac' ? acRequest : contractorRequest)(site.data, stage) : undefined

  return (
    <PrintShell
      loading={site.isLoading}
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
