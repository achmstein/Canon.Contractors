import { type SiteDto } from '@/web-api-client'
import { describe, expect, it } from 'vitest'
import { fillFromProfile, modelSuggestions, profileOf } from './device-profile'

const site = (
  id: string,
  deviceModel?: string,
  electricalCable?: string,
  breakerAmps?: number,
  warrantyMonths?: number
) =>
  ({ id, deviceModel, electricalCable, breakerAmps, warrantyMonths }) as SiteDto

describe('profileOf', () => {
  it('learns the most common specs from sites with the same model, whatever its spelling', () => {
    const sites = [
      site('1', 'Vantage Galan', '3x95+1x50', 200, 24),
      site('2', 'VANTAGE  GALAN ', '3x95+1x50', 250, 24),
      site('3', 'vantage galan', '3x70+1x35', 200, 36),
      site('4', 'Other', '1x1', 10, 12),
    ]
    expect(profileOf('Vantage Galan', sites)).toEqual({
      electricalCable: '3x95+1x50',
      breakerAmps: 200,
      warrantyMonths: 24,
      learnedFrom: 3,
    })
  })

  it('leaves the site being edited out of what it learns from', () => {
    expect(profileOf('X', [site('1', 'X', 'c', 1, 1)], '1')).toBeUndefined()
  })

  it('falls back on the catalogue for a model no site has yet', () => {
    expect(profileOf('Aquilion Lightning', [])).toEqual({
      electricalCable: '3x50+1x25',
      breakerAmps: 150,
      warrantyMonths: undefined,
      learnedFrom: 0,
    })
  })
})

describe('fillFromProfile', () => {
  it('fills empty specs, keeps typed ones, and swaps what the last model filled', () => {
    const first = fillFromProfile(
      { breakerAmps: 99 },
      {
        electricalCable: 'A',
        breakerAmps: 150,
        warrantyMonths: 24,
        learnedFrom: 1,
      },
      new Set()
    )
    expect(first.patch).toEqual({ electricalCable: 'A', warrantyMonths: 24 })
    const values = { breakerAmps: 99, ...first.patch }
    const second = fillFromProfile(
      values,
      { electricalCable: 'B', learnedFrom: 1 },
      first.filled
    )
    expect(second.patch).toEqual({
      electricalCable: 'B',
      warrantyMonths: undefined,
    })
  })
})

describe('modelSuggestions', () => {
  it('puts the models most used first, then the catalogue', () => {
    expect(
      modelSuggestions([site('1', 'B'), site('2', 'A'), site('3', 'a')])
    ).toEqual(['A', 'B', 'AQUILION LIGHTNING', 'AQUILION PRIME'])
  })
})
