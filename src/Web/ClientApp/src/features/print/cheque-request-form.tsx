import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { type ChequeRequest, chequeCategories } from './cheque-request'

/**
 * The company's cheque request (طلب إصدار شيك), laid out as the paper form accounts already
 * knows: one A4 page, always in Arabic. The projects department fills in only the date, the
 * department, who is paid, the payment, the purpose and the contract and invoice numbers. The
 * amounts, the category, the tax and the payments made are accounts' to write, so they print
 * blank, and so do the government-payments part and the signatures.
 */

const TAX_RATES = [0, 0.01, 0.03, 0.05]
const PREVIOUS_ROWS = 4
const CLAIM_TYPES = ['كسب عمل', 'ضريبة ق.م', 'ضريبة منبع', 'ضريبة دخل', 'تأمينات اجتماعية', 'مساهمة تكافلية', 'صندوق طوارئ', 'أخرى']

const percentText = (v: number | undefined) => (v == null ? '' : `${Math.round(v * 10000) / 100}`)

const dateText = (v: string | undefined) => {
  if (!v) return '      /      /      '
  const [y, m, d] = v.split('-')
  return `${d} / ${m} / ${y}`
}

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

/** A box for accounts to write a figure in. */
function Figure({ className }: { className?: string }) {
  return <span className={cn('h-[8mm] w-[38mm] shrink-0 border-2 border-black', className)} />
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <div className='-mt-px -me-px w-[45mm] border border-black bg-neutral-300 px-3 py-1 paper-heading'>{children}</div>
}

export function ChequeRequestForm({ request }: { request: ChequeRequest }) {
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
              <Figure className='w-[28mm]' />
              <Blank label='نوع الدفعة :' className='flex-1 whitespace-nowrap'>
                {request.paymentType}
              </Blank>
              <Blank label='نسبة الدفعة :' className='w-[32mm] whitespace-nowrap'>
                <span dir='ltr'>{percentText(request.share)} %</span>
              </Blank>
            </div>
            <Blank label={<span className='paper-small font-normal'>المبلغ بالحروف</span>} className='mt-[1.5mm]' />
          </div>

          <div>
            <div className='flex items-end gap-[4mm]'>
              <span className='shrink-0 font-bold'>ضريبة منبع :</span>
              <Figure className='w-[28mm]' />
              <div className='flex flex-1 items-center justify-between pb-1'>
                {TAX_RATES.map((r) => (
                  <Tick key={r} label={r === 0 ? 'غير خاضع' : <span dir='ltr'>{r * 100}%</span>} />
                ))}
              </div>
            </div>
            <Blank label={<span className='paper-small font-normal'>المبلغ بالحروف</span>} className='mt-[1.5mm]' />
          </div>
        </div>

        <div className='flex w-[44mm] shrink-0 flex-col gap-[0.6mm] border border-black px-2 py-1.5 paper-text font-bold'>
          {chequeCategories.map((c) => (
            <Tick key={c} label={c} />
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
                <Tick label='شامل ضريبة ق.م' />
                <Tick label='غير شامل' />
              </span>
            </span>
          </div>

          {/* A line of its own: tender contract numbers are long. */}
          <Blank label='رقم العقد :' ltr>
            {request.contractNumber}
          </Blank>

          <div className='flex items-end gap-[4mm]'>
            <span className='shrink-0 font-bold'>إجمالي الفاتورة :</span>
            <Figure />
            <Blank label={<span className='paper-small font-normal'>المبلغ بالحروف</span>} className='flex-1' />
          </div>

          <div>
            <div className='mb-[1.5mm] font-bold underline underline-offset-4'>الدفعات المسددة</div>
            <div className='flex flex-col'>
              {Array.from({ length: PREVIOUS_ROWS }, (_, i) => (
                <div key={i} className='flex items-end gap-[3mm]'>
                  <Blank label={<span dir='ltr'>{i + 1}-</span>} className='w-[52mm]' />
                  <span className='-mb-px flex border border-black'>
                    <Tick label='نقدًا' className='w-[19mm] px-1.5 py-1' />
                    <Tick label='بشيك' className='w-[19mm] border-s border-black px-1.5 py-1' />
                  </span>
                  <span className='flex w-[26mm] items-end gap-1 pb-1'>
                    <span className='paper-small'>نسبة</span>
                    <span dir='ltr' className='flex-1 text-center font-semibold'>
                      %
                    </span>
                  </span>
                  <span className='flex flex-1 items-end gap-2 pb-1'>
                    <span className='font-bold'>بتاريخ :</span>
                    <span dir='ltr' className='font-semibold whitespace-pre tabular-nums'>
                      {dateText(undefined)}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className='flex items-end gap-[4mm]'>
            <span className='w-[24mm] shrink-0 font-bold'>الإجمالي :</span>
            <Figure />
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
