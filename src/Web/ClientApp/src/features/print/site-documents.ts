import { EpoxySupply, type SiteDto } from '@/web-api-client'

/** The papers a site can print besides its cheque requests, and what each one needs first. */

export const siteDocuments = ['store-issue', 'electrical', 'warranty'] as const
export type SiteDocument = (typeof siteDocuments)[number]

/** What the hospital must prepare for a device: the figures of the requirements letter. */
export type DeviceModel = { model: string; slices: number; cable: string; breakerAmps: number }

export const deviceModels: DeviceModel[] = [
  { model: 'AQUILION LIGHTNING', slices: 16, cable: '3x50+1x25', breakerAmps: 150 },
  { model: 'AQUILION PRIME', slices: 160, cable: '3x70+1x35', breakerAmps: 250 },
]

const normal = (v: string) => v.trim().replace(/\s+/g, ' ').toUpperCase()

export const deviceModelOf = (site: SiteDto) =>
  site.deviceModel ? deviceModels.find((m) => normal(m.model) === normal(site.deviceModel!)) : undefined

/** Who the papers are addressed to: the hospital, or the site's name when none is entered. */
export const addresseeOf = (site: SiteDto) => site.hospital || site.name

/** Signs the letters and certificates. */
export const signatory = { company: 'ميديكال تكنولوجي للتجارة', name: 'م/ أحمد ثابت', title: 'مدير المشروعات' }

/**
 * What is still missing before a document can be printed, as keys under `documents.missing`.
 * Empty when it is ready.
 */
export function missingFor(doc: SiteDocument, site: SiteDto): string[] {
  switch (doc) {
    case 'store-issue':
      return site.epoxySupply === EpoxySupply.OnUs && (site.epoxyQuantity ?? 0) > 0 ? [] : ['epoxy']
    case 'electrical':
      return !site.deviceModel ? ['deviceModel'] : deviceModelOf(site) ? [] : ['knownModel']
    case 'warranty':
      return [
        !site.deviceModel && 'deviceModel',
        !site.deviceSerial && 'deviceSerial',
        !site.installedOn && 'installedOn',
        !site.warrantyMonths && 'warrantyMonths',
      ].filter((v): v is string => !!v)
  }
}

export const siteDocumentUrl = (siteId: string, doc: SiteDocument) => `/print/site-document?site=${siteId}&doc=${doc}`

/** A length of time in months, as the certificate says it: "سنة واحدة", "ثلاث سنوات", "18 شهرًا". */
export function durationText(months: number): string {
  const count = (n: number, one: string, two: string, few: string, many: string) =>
    n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`
  return months % 12 === 0
    ? count(months / 12, 'سنة واحدة', 'سنتين', 'سنوات', 'سنة')
    : count(months, 'شهر واحد', 'شهرين', 'أشهر', 'شهرًا')
}
