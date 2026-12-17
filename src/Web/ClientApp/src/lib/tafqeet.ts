/**
 * An amount of money in Arabic words, as written on a cheque request (تفقيط):
 * 120500 → "فقط مائة وعشرون ألفًا وخمسمائة جنيه لا غير".
 */

const ONES = [
  '',
  'واحد',
  'اثنان',
  'ثلاثة',
  'أربعة',
  'خمسة',
  'ستة',
  'سبعة',
  'ثمانية',
  'تسعة',
  'عشرة',
  'أحد عشر',
  'اثنا عشر',
  'ثلاثة عشر',
  'أربعة عشر',
  'خمسة عشر',
  'ستة عشر',
  'سبعة عشر',
  'ثمانية عشر',
  'تسعة عشر',
]
const TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون']
const HUNDREDS = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة']

/** A counted noun in its four forms: one, two, three to ten, eleven to ninety-nine. Hundreds take the first. */
type Noun = { one: string; two: string; few: string; many: string }

const SCALES: Noun[] = [
  { one: 'ألف', two: 'ألفان', few: 'آلاف', many: 'ألفًا' },
  { one: 'مليون', two: 'مليونان', few: 'ملايين', many: 'مليونًا' },
  { one: 'مليار', two: 'ملياران', few: 'مليارات', many: 'مليارًا' },
]
const POUND: Noun = { one: 'جنيه', two: 'جنيهان', few: 'جنيهات', many: 'جنيهًا' }
const PIASTRE: Noun = { one: 'قرش', two: 'قرشان', few: 'قروش', many: 'قرشًا' }

const AND = ' و'

/** 1 to 999 in words. */
function belowThousand(n: number): string {
  const parts: string[] = []
  if (n >= 100) parts.push(HUNDREDS[Math.floor(n / 100)])
  const rest = n % 100
  if (rest > 0 && rest < 20) parts.push(ONES[rest])
  else if (rest >= 20) {
    const unit = rest % 10
    parts.push(unit ? ONES[unit] + AND + TENS[Math.floor(rest / 10)] : TENS[rest / 10])
  }
  return parts.join(AND)
}

/** The form a noun takes after a number: decided by the number's last two digits. */
function form(n: number, noun: Noun): string {
  const tail = n % 100
  if (tail >= 3 && tail <= 10) return noun.few
  if (tail >= 11) return noun.many
  return noun.one
}

/** A count with its noun: "جنيه واحد", "ألفان", "ثلاثة آلاف", "خمسة وعشرون ألفًا". */
function counted(n: number, noun: Noun, words: string, alone: boolean): string {
  if (n === 1) return alone ? `${noun.one} واحد` : noun.one
  if (n === 2) return noun.two
  return `${words} ${form(n, noun)}`
}

/** A whole number (up to 999,999,999,999) in words: 2500 → "ألفان وخمسمائة". Zero is "صفر". */
export function numberInWords(value: number): string {
  let n = Math.floor(Math.abs(value))
  if (n === 0) return 'صفر'
  const groups: string[] = []
  const first = n % 1000
  if (first) groups.push(belowThousand(first))
  n = Math.floor(n / 1000)
  for (const scale of SCALES) {
    const group = n % 1000
    if (group) groups.unshift(counted(group, scale, belowThousand(group), false))
    n = Math.floor(n / 1000)
  }
  return groups.join(AND)
}

/** A whole number with the noun it counts. */
function amountOf(n: number, noun: Noun): string {
  return counted(n, noun, numberInWords(n), true)
}

/** An amount in pounds and piastres, in words, opened by "فقط" and closed by "لا غير". Empty for no amount. */
export function tafqeet(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value) || value <= 0) return ''
  const piastresTotal = Math.round(value * 100)
  const pounds = Math.floor(piastresTotal / 100)
  const piastres = piastresTotal % 100
  const parts: string[] = []
  if (pounds) parts.push(amountOf(pounds, POUND))
  if (piastres) parts.push(amountOf(piastres, PIASTRE))
  return `فقط ${parts.join(AND)} لا غير`
}
