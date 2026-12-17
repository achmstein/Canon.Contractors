import { describe, expect, it } from 'vitest'
import { EpoxySupply, type SiteDto } from '@/web-api-client'
import { deviceModelOf, durationText, missingFor } from './site-documents'

const site = (over: Partial<SiteDto>) => ({ name: 'موقع', epoxySupply: EpoxySupply.None, ...over }) as SiteDto

describe('durationText', () => {
  it.each([
    [1, 'شهر واحد'],
    [2, 'شهرين'],
    [6, '6 أشهر'],
    [18, '18 شهرًا'],
    [12, 'سنة واحدة'],
    [24, 'سنتين'],
    [36, '3 سنوات'],
    [132, '11 سنة'],
  ])('%i months', (months, text) => expect(durationText(months)).toBe(text))
})

describe('missingFor', () => {
  it('needs epoxy that we supply for the store issue', () => {
    expect(missingFor('store-issue', site({}))).toEqual(['epoxy'])
    expect(missingFor('store-issue', site({ epoxySupply: EpoxySupply.OnUs, epoxyQuantity: 0 }))).toEqual(['epoxy'])
    expect(missingFor('store-issue', site({ epoxySupply: EpoxySupply.OnUs, epoxyQuantity: 2 }))).toEqual([])
  })

  it('needs a model whose requirements are known for the electrical letter', () => {
    expect(missingFor('electrical', site({}))).toEqual(['deviceModel'])
    expect(missingFor('electrical', site({ deviceModel: 'Something Else' }))).toEqual(['knownModel'])
    expect(missingFor('electrical', site({ deviceModel: ' aquilion  prime ' }))).toEqual([])
    expect(deviceModelOf(site({ deviceModel: 'Aquilion Lightning' }))?.breakerAmps).toBe(150)
  })

  it('lists everything the warranty certificate still needs', () => {
    expect(missingFor('warranty', site({ deviceModel: 'AQUILION PRIME' }))).toEqual(['deviceSerial', 'installedOn', 'warrantyMonths'])
    expect(
      missingFor('warranty', site({ deviceModel: 'AQUILION PRIME', deviceSerial: 'A1', installedOn: '2026-05-01', warrantyMonths: 24 })),
    ).toEqual([])
  })
})
