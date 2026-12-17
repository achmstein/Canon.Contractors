/**
 * What a cheque request (طلب إصدار شيك) says. The projects department fills in only who is paid
 * and why; every amount, the category and the tax are for accounts to write.
 */

/** The categories printed on the form, for accounts to tick. */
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

export type ChequeRequest = {
  /** The day the cheque is requested, as the API's date ("2026-03-10"). */
  date?: string
  department: string
  beneficiary: string
  paymentType: string
  /** The stage this payment completes, as a fraction: 0.8 for the 80% stage. */
  share?: number
  purpose: string
  contractNumber?: string
  invoiceNumber?: string
}

/** The printable cheque requests open in their own tab. */
export const chequeRequestUrl = (siteId: string, stage: number, track?: 'ac') =>
  `/print/cheque-request?site=${siteId}&stage=${stage}${track ? `&track=${track}` : ''}`

export const epoxyChequeUrl = (receiptId: string) => `/print/epoxy-cheque?receipt=${receiptId}`
