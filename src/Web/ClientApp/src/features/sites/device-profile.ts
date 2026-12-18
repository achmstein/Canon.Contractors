import { type SiteDto } from '@/web-api-client'
import { deviceModelNamed, deviceModels } from '@/features/print/site-documents'

/** The specs a device model usually comes with. Each is a starting point: any site may differ. */
export type DeviceProfile = {
  electricalCable?: string
  breakerAmps?: number
  warrantyMonths?: number
  /** How many of the user's own sites with this model it was learned from; 0 when only the catalogue knows it. */
  learnedFrom: number
}

/** The specs a profile fills in. */
export const profileFacts = [
  'electricalCable',
  'breakerAmps',
  'warrantyMonths',
] as const
export type ProfileFact = (typeof profileFacts)[number]

const normal = (v: string) => v.trim().replace(/\s+/g, ' ').toUpperCase()

/** The value most sites use; on a tie, the one used most recently (later in the list). */
function mostCommon<T>(values: (T | null | undefined)[]): T | undefined {
  const counts = new Map<T, { n: number; last: number }>()
  values.forEach((v, i) => {
    if (v == null || v === '') return
    const c = counts.get(v) ?? { n: 0, last: 0 }
    counts.set(v, { n: c.n + 1, last: i })
  })
  let best: [T, { n: number; last: number }] | undefined
  for (const entry of counts)
    if (
      !best ||
      entry[1].n > best[1].n ||
      (entry[1].n === best[1].n && entry[1].last > best[1].last)
    )
      best = entry
  return best?.[0]
}

/**
 * What a model usually needs, learned from the user's own sites with the same model (the most
 * common value of each spec), else from the catalogue of models we know. Undefined when nothing is
 * known about the model.
 */
export function profileOf(
  model: string | null | undefined,
  sites: SiteDto[],
  exceptSiteId?: string
): DeviceProfile | undefined {
  if (!model?.trim()) return undefined
  const same = sites.filter(
    (s) =>
      s.id !== exceptSiteId &&
      s.deviceModel &&
      normal(s.deviceModel) === normal(model)
  )
  const known = deviceModelNamed(model)
  const profile: DeviceProfile = {
    electricalCable:
      mostCommon(same.map((s) => s.electricalCable)) ?? known?.cable,
    breakerAmps:
      mostCommon(same.map((s) => s.breakerAmps)) ?? known?.breakerAmps,
    warrantyMonths: mostCommon(same.map((s) => s.warrantyMonths)),
    learnedFrom: same.filter((s) =>
      profileFacts.some((f) => s[f] != null && s[f] !== '')
    ).length,
  }
  return profileFacts.some((f) => profile[f] != null) ? profile : undefined
}

/** Every model to suggest: those on the user's sites, most used first, then the catalogue's. */
export function modelSuggestions(sites: SiteDto[]): string[] {
  const counts = new Map<string, { name: string; n: number }>()
  for (const s of sites) {
    if (!s.deviceModel?.trim()) continue
    const key = normal(s.deviceModel)
    counts.set(key, {
      name: counts.get(key)?.name ?? s.deviceModel.trim(),
      n: (counts.get(key)?.n ?? 0) + 1,
    })
  }
  for (const m of deviceModels)
    if (!counts.has(normal(m.model)))
      counts.set(normal(m.model), { name: m.model, n: 0 })
  return [...counts.values()].sort((a, b) => b.n - a.n).map((c) => c.name)
}

type Values = Partial<
  Record<ProfileFact | 'deviceModel', string | number | undefined>
>

/**
 * The specs to set when the model changes: each one that is empty, or still holds what the last
 * model filled in, takes the new model's value. What the user typed is kept.
 */
export function fillFromProfile<V extends Values>(
  values: V,
  next: DeviceProfile | undefined,
  filled: ReadonlySet<ProfileFact>
): { patch: Partial<V>; filled: Set<ProfileFact> } {
  const patch: Partial<V> = {}
  const nowFilled = new Set<ProfileFact>()
  for (const f of profileFacts) {
    const current = values[f]
    const free = current == null || current === '' || filled.has(f)
    if (!free) continue
    const value = next?.[f]
    ;(patch as Values)[f] = value
    if (value != null) nowFilled.add(f)
  }
  return { patch, filled: nowFilled }
}
