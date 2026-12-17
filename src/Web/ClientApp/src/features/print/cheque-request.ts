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
  /** This payment's share of the invoice, as a fraction. */
  share?: number
  /** Withholding tax as a fraction; 0 is "not subject". */
  taxRate: number
  purpose: string
  contractNumber?: string
  invoiceNumber?: string
  /** Whether the invoice total includes VAT; unknown leaves both boxes empty. */
  vatIncluded?: boolean
  invoiceTotal?: number
  previous: PreviousPayment[]
}
