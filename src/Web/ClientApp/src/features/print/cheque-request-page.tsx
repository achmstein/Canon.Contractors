import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { Printer, X } from 'lucide-react'
import { PaymentStatus, type SettingsDto, type SiteDto } from '@/web-api-client'
import { sitesApi } from '@/lib/api'
import { today } from '@/lib/format'
import { useSettings } from '@/lib/queries'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import type { ChequeRequest } from './cheque-request'
import { ChequeRequestForm } from './cheque-request-form'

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
    invoiceTotal: site.finalInvoice ?? undefined,
    previous: known
      ? site.payments
          .filter((p) => p.stage < stage && p.status === PaymentStatus.Paid)
          .map((p) => ({ amount: p.amount, share: p.share, paidOn: p.paidOn ?? undefined, byCheque: true }))
      : [],
  }
}

/** A cheque request on screen as it will print, with a Print button above it. Opens in its own tab. */
export function ChequeRequestPage() {
  const { t } = useTranslation()
  const { site: id, stage } = route.useSearch()
  const site = useQuery({ queryKey: ['site', id], queryFn: () => sitesApi.getSite(id) })
  const settings = useSettings()
  const request = site.data && settings.data ? contractorRequest(site.data, stage, settings.data) : undefined

  // The tab's title is the name the browser offers when the form is saved as a PDF.
  useEffect(() => {
    if (!request) return
    const before = document.title
    document.title = `طلب إصدار شيك - ${request.beneficiary} - ${site.data?.name} - ${stage}%`
    return () => {
      document.title = before
    }
  }, [request, site.data?.name, stage])

  if (site.isLoading || settings.isLoading)
    return (
      <div className='flex min-h-svh items-center justify-center'>
        <Spinner />
      </div>
    )

  return (
    <div className='min-h-svh bg-muted print:bg-white'>
      <div className='no-print sticky top-0 z-10 flex items-center justify-center gap-2 border-b bg-background/95 p-3'>
        <Button onClick={() => window.print()} disabled={!request}>
          <Printer />
          {t('print.print')}
        </Button>
        <Button variant='outline' onClick={() => window.close()}>
          <X />
          {t('print.close')}
        </Button>
      </div>
      {request ? (
        <div className='overflow-x-auto p-6 print:overflow-visible print:p-0'>
          <div className='mx-auto w-fit shadow-lg print:shadow-none'>
            <ChequeRequestForm request={request} />
          </div>
        </div>
      ) : (
        <p className='p-10 text-center text-muted-foreground'>{t('print.notRequested')}</p>
      )}
    </div>
  )
}
