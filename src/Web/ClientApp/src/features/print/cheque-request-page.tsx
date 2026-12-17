import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { PaymentStatus, type SettingsDto, type SiteDto } from '@/web-api-client'
import { sitesApi } from '@/lib/api'
import { today } from '@/lib/format'
import { useSettings } from '@/lib/queries'
import type { ChequeRequest } from './cheque-request'
import { ChequeRequestForm } from './cheque-request-form'
import { PrintShell } from './print-shell'

const route = getRouteApi('/_print/print/cheque-request')

/** The cheque request for one stage of a site's final invoice, paid to the site's contractor. */
function contractorRequest(site: SiteDto, stage: number, settings: SettingsDto): ChequeRequest | undefined {
  const payment = site.payments.find((p) => p.stage === stage)
  if (!payment || payment.status === PaymentStatus.NotRequested) return undefined
  const known = site.finalInvoice != null
  return {
    date: payment.requestedOn ?? payment.paidOn ?? today(),
    department: 'المشروعات',
    category: 'مقاولات',
    beneficiary: site.contractorName,
    amount: known ? payment.amount : undefined,
    paymentType: `دفعة ${stage}%`,
    share: payment.share,
    taxRate: settings.withholdingTaxRate,
    purpose: `دفعة ${stage}% من المستخلص النهائي لموقع ${site.name}`,
    contractNumber: site.contractNumber || undefined,
    invoiceNumber: site.invoiceNumber ?? undefined,
    vatIncluded: site.vatIncluded ?? undefined,
    invoiceTotal: site.finalInvoice ?? undefined,
    previous: known
      ? site.payments
          .filter((p) => p.stage < stage && p.status === PaymentStatus.Paid)
          .map((p) => ({ amount: p.amount, share: p.share, paidOn: p.paidOn ?? undefined, byCheque: true }))
      : [],
  }
}

/** A cheque request on screen as it will print. Opens in its own tab. */
export function ChequeRequestPage() {
  const { t } = useTranslation()
  const { site: id, stage } = route.useSearch()
  const site = useQuery({ queryKey: ['site', id], queryFn: () => sitesApi.getSite(id) })
  const settings = useSettings()
  const request = site.data && settings.data ? contractorRequest(site.data, stage, settings.data) : undefined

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
