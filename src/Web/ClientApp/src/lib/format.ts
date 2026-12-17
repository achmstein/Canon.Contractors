import i18n from '@/lib/i18n'

// Latin digits in both languages: the figures read the same as in the workbook people came from.
export const locale = () => (i18n.language === 'en' ? 'en-US' : 'ar-EG-u-nu-latn')

export function money(value: number | null | undefined) {
  if (value == null) return '—'
  return new Intl.NumberFormat(locale(), { maximumFractionDigits: 0 }).format(value)
}

export function quantity(value: number | null | undefined) {
  if (value == null) return '—'
  return new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(value)
}

export function percent(value: number | null | undefined) {
  if (value == null) return '—'
  return new Intl.NumberFormat(locale(), { style: 'percent', maximumFractionDigits: 0 }).format(value)
}

/** A date-only value from the API ("2025-08-28") as the person reads dates. */
export function date(value: string | null | undefined) {
  if (!value) return '—'
  const [y, m, d] = value.split('-').map(Number)
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(y, m - 1, d)
  )
}

export function dateTime(value: string | null | undefined) {
  if (!value) return '—'
  return new Intl.DateTimeFormat(locale(), { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

/** Today as the API's date-only string, in the person's own time zone. */
export function today() {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}
