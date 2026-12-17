/** What a cheque request (طلب إصدار شيك) says: the facts the printed form is filled in from. */

export const chequeCategories = [
  'مشتريات بغرض البيع',
  'مشتريات عقود صيانة',
  'مشتريات متنوعة',
  'مقاولات',
  'مصروفات',
  'أصول ثابتة',
  'تمويل خزينة',
  'رسوم حكومية',
  'أخرى',
] as const

export type ChequeCategory = (typeof chequeCategories)[number]

/** A payment already made against the same invoice. */
export type PreviousPayment = { amount: number; share: number; paidOn?: string; byCheque: boolean }

export type ChequeRequest = {
  /** The day the cheque is requested, as the API's date ("2026-03-10"). */
  date?: string
  department: string
  category: ChequeCategory
  beneficiary: string
  amount?: number
  paymentType: string
  /** The stage this payment completes, as a fraction of the invoice: 0.9 for the 90% stage. */
  share?: number
  /** Withholding tax as a fraction; 0 is "not subject". */
  taxRate: number
  purpose: string
  contractNumber?: string
  invoiceNumber?: string
  invoiceTotal?: number
  previous: PreviousPayment[]
}

/** The printable cheque requests open in their own tab. */
export const chequeRequestUrl = (siteId: string, stage: number, track?: 'ac') =>
  `/print/cheque-request?site=${siteId}&stage=${stage}${track ? `&track=${track}` : ''}`

export const epoxyChequeUrl = (receiptId: string) => `/print/epoxy-cheque?receipt=${receiptId}`
