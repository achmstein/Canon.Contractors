import type { ReactNode } from 'react'
import { tafqeet } from '@/lib/tafqeet'
import { cn } from '@/lib/utils'
import { type ChequeRequest, type PreviousPayment, chequeCategories } from './cheque-request'

/**
 * The company's cheque request (طلب إصدار شيك), laid out as the paper form accounts already
 * knows: one A4 page, always in Arabic, filled in from what the system holds. What the system
 * does not hold (the government-payments part, and anything not entered on the site) is left
 * blank for a pen, and so are the signatures.
 */

const TAX_RATES = [0, 0.01, 0.03, 0.05]
const PREVIOUS_ROWS = 4
const CLAIM_TYPES = ['كسب عمل', 'ضريبة ق.م', 'ضريبة منبع', 'ضريبة دخل', 'تأمينات اجتماعية', 'مساهمة تكافلية', 'صندوق طوارئ', 'أخرى']

const amountText = (v: number | undefined) =>
  v == null ? '' : new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v)

const percentText = (v: number | undefined) => (v == null ? '' : `${Math.round(v * 10000) / 100}`)

const dateText = (v: string | undefined) => {
  if (!v) return '      /      /      '
  const [y, m, d] = v.split('-')
  return `${d} / ${m} / ${y}`
}

const sameRate = (a: number, b: number) => Math.abs(a - b) < 0.00001

/** A square to tick with a pen, or ticked already. */
function Tick({ on, label, className }: { on?: boolean; label: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap', className)}>
      <span className='flex size-[3.4mm] shrink-0 items-center justify-center border border-black paper-text leading-none font-bold'>
        {on ? '✓' : ''}
      </span>
      {label}
    </span>
  )
}

/** A labelled blank: the value sits on a dashed line that runs to the end of its space. */
function Blank({ label, children, className, ltr }: { label?: ReactNode; children?: ReactNode; className?: string; ltr?: boolean }) {
  return (
    <div className={cn('flex min-w-0 items-end gap-2', className)}>
      {label && <span className='shrink-0 font-bold'>{label}</span>}
      <span className='min-h-[6mm] min-w-0 flex-1 border-b border-dashed border-black px-1 pb-0.5 font-semibold'>
        {ltr ? <bdi dir='ltr'>{children}</bdi> : children}
      </span>
    </div>
  )
}

/** A boxed figure. */
function Figure({ value, className }: { value?: number; className?: string }) {
  return (
    <span
      dir='ltr'
      className={cn('flex h-[8mm] w-[38mm] shrink-0 items-center justify-center border-2 border-black font-bold tabular-nums', className)}
    >
      {amountText(value)}
    </span>
  )
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <div className='-mt-px -me-px w-[45mm] border border-black bg-neutral-300 px-3 py-1 paper-heading'>{children}</div>
}

export function ChequeRequestForm({ request }: { request: ChequeRequest }) {
  const tax = request.amount != null && request.taxRate > 0 ? Math.round(request.amount * request.taxRate * 100) / 100 : undefined
  const listedRate = TAX_RATES.some((r) => sameRate(r, request.taxRate))
  const previousTotal = request.previous.length ? request.previous.reduce((sum, p) => sum + p.amount, 0) : undefined
  const previous: (PreviousPayment | undefined)[] = Array.from({ length: PREVIOUS_ROWS }, (_, i) => request.previous[i])

  return (
    <div
      dir='rtl'
      lang='ar'
      className='mx-auto box-border flex h-[297mm] w-[210mm] flex-col gap-[3mm] overflow-hidden bg-white px-[13mm] py-[8mm] paper-text leading-snug text-black paper-form'
      style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}
    >
      <h1 className='mx-auto rounded-lg border border-black bg-neutral-200 px-[14mm] py-1.5 paper-title font-bold underline underline-offset-4'>
        طلب إصدار شيك
      </h1>

      <div className='flex items-start gap-[5mm]'>
        <div className='flex min-w-0 flex-1 flex-col gap-[3.2mm]'>
          <div className='flex gap-[6mm]'>
            <Blank label='التاريخ :' className='w-[62mm]'>
              <span dir='ltr' className='tabular-nums'>
                {dateText(request.date)}
              </span>
            </Blank>
            <Blank label='القسم :' className='flex-1'>
              {request.department}
            </Blank>
          </div>

          <Blank label='اسم المستفيد :'>{request.beneficiary}</Blank>

          <div>
            <div className='flex items-end gap-[2mm]'>
              <span className='shrink-0 font-bold'>المبلغ المطلوب :</span>
              <Figure value={request.amount} className='w-[28mm]' />
              <Blank label='نوع الدفعة :' className='flex-1 whitespace-nowrap'>
                {request.paymentType}
              </Blank>
              <Blank label='نسبة الدفعة :' className='w-[32mm] whitespace-nowrap'>
                <span dir='ltr'>{percentText(request.share)} %</span>
              </Blank>
            </div>
            <Blank label={<span className='paper-small font-normal'>المبلغ بالحروف</span>} className='mt-[1.5mm]'>
              {tafqeet(request.amount)}
            </Blank>
          </div>

          <div>
            <div className='flex items-end gap-[4mm]'>
              <span className='shrink-0 font-bold'>ضريبة منبع :</span>
              <Figure value={tax} className='w-[28mm]' />
              <div className='flex flex-1 items-center justify-between pb-1'>
                {TAX_RATES.map((r) => (
                  <Tick key={r} on={sameRate(r, request.taxRate)} label={r === 0 ? 'غير خاضع' : <span dir='ltr'>{r * 100}%</span>} />
                ))}
                {!listedRate && <Tick on label={<span dir='ltr'>{percentText(request.taxRate)}%</span>} />}
              </div>
            </div>
            <Blank label={<span className='paper-small font-normal'>المبلغ بالحروف</span>} className='mt-[1.5mm]'>
              {tafqeet(tax)}
            </Blank>
          </div>
        </div>

        <div className='flex w-[44mm] shrink-0 flex-col gap-[0.6mm] border border-black px-2 py-1.5 paper-text font-bold'>
          {chequeCategories.map((c) => (
            <Tick key={c} on={c === request.category} label={c} />
          ))}
        </div>
      </div>

      <div>
        <Blank label='الغرض :'>{request.purpose}</Blank>
        <Blank className='mt-[2mm]' />
      </div>

      <div className='flex flex-1 flex-col border-2 border-black'>
        <SectionTitle>مشتريات</SectionTitle>
        <div className='flex flex-col gap-[3.5mm] px-[5mm] py-[3.5mm]'>
          <div className='flex items-end gap-[4mm]'>
            <Blank label='رقم الفاتورة :' className='flex-1' ltr>
              {request.invoiceNumber}
            </Blank>
            <span className='flex shrink-0 items-center gap-2'>
              <span className='font-bold'>نوع التعاقد :</span>
              <span className='flex items-center gap-2 border border-black px-1.5 py-0.5 paper-tiny'>
                <Tick on={request.vatIncluded === true} label='شامل ضريبة ق.م' />
                <Tick on={request.vatIncluded === false} label='غير شامل' />
              </span>
            </span>
          </div>

          {/* A line of its own: tender contract numbers are long. */}
          <Blank label='رقم العقد :' ltr>
            {request.contractNumber}
          </Blank>

          <div className='flex items-end gap-[4mm]'>
            <span className='shrink-0 font-bold'>إجمالي الفاتورة :</span>
            <Figure value={request.invoiceTotal} />
            <Blank label={<span className='paper-small font-normal'>المبلغ بالحروف</span>} className='flex-1'>
              {tafqeet(request.invoiceTotal)}
            </Blank>
          </div>

          <div>
            <div className='mb-[1.5mm] font-bold underline underline-offset-4'>الدفعات المسددة</div>
            <div className='flex flex-col'>
              {previous.map((p, i) => (
                <div key={i} className='flex items-end gap-[3mm]'>
                  <Blank label={<span dir='ltr'>{i + 1}-</span>} className='w-[52mm]'>
                    <span dir='ltr' className='tabular-nums'>
                      {amountText(p?.amount)}
                    </span>
                  </Blank>
                  <span className='-mb-px flex border border-black'>
                    <Tick label='نقدًا' on={p && !p.byCheque} className='w-[19mm] px-1.5 py-1' />
                    <Tick label='بشيك' on={p?.byCheque} className='w-[19mm] border-s border-black px-1.5 py-1' />
                  </span>
                  <span className='flex w-[26mm] items-end gap-1 pb-1'>
                    <span className='paper-small'>نسبة</span>
                    <span dir='ltr' className='flex-1 text-center font-semibold'>
                      {percentText(p?.share)} %
                    </span>
                  </span>
                  <span className='flex flex-1 items-end gap-2 pb-1'>
                    <span className='font-bold'>بتاريخ :</span>
                    <span dir='ltr' className='font-semibold whitespace-pre tabular-nums'>
                      {dateText(p?.paidOn)}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className='flex items-end gap-[4mm]'>
            <span className='w-[24mm] shrink-0 font-bold'>الإجمالي :</span>
            <Figure value={previousTotal} />
          </div>
          <Blank label='الجهات :' />
        </div>

        <SectionTitle>مدفوعات حكومية</SectionTitle>
        <div className='flex flex-col gap-[3.5mm] px-[5mm] py-[3.5mm]'>
          <div className='flex items-end gap-[4mm]'>
            <Blank label='الجهة :' className='flex-1' />
            <Blank label='رقم المطالبة :' className='w-[70mm]' />
          </div>
          <div className='flex items-center gap-[3mm]'>
            <span className='shrink-0 font-bold'>نوع المطالبة :</span>
            <span className='grid flex-1 grid-cols-4 border-s border-t border-black paper-small'>
              {CLAIM_TYPES.map((c) => (
                <Tick key={c} label={c} className='border-e border-b border-black px-2 py-1' />
              ))}
            </span>
          </div>
        </div>
      </div>

      <div className='flex justify-between px-[8mm] pt-[1mm] font-bold underline underline-offset-4'>
        <span>مراجع</span>
        <span>مقدم الطلب</span>
        <span className='invisible'>مراجع</span>
      </div>
      <div className='flex justify-between px-[4mm] pt-[8mm] pb-[2mm] font-bold underline underline-offset-4'>
        <span>اعتماد رئيس القسم</span>
        <span>اعتماد إدارة الحسابات</span>
        <span>اعتماد الإدارة للصرف</span>
      </div>
    </div>
  )
}
