/** Arabic-tolerant matching: أ/إ/آ read as ا, ى as ي, ة as ه, and case and spacing don't matter. */
export function normalize(text: string | null | undefined) {
  return (text ?? '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\\/g, '/')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

export function matches(query: string, ...fields: (string | null | undefined)[]) {
  const q = normalize(query)
  if (!q) return true
  return fields.some((f) => normalize(f).includes(q))
}
