import { describe, expect, it } from 'vitest'
import { EpoxySupply, PaymentStatus, type SiteDto, SitePhase, type StagePaymentDto } from '@/web-api-client'
import { journeyOf } from './journey'

const payments = (paid: number[]) =>
  [60, 80, 90, 100].map((stage) => ({ stage, status: paid.includes(stage) ? PaymentStatus.Paid : PaymentStatus.NotRequested }) as StagePaymentDto)

const site = (over: Partial<SiteDto> = {}) =>
  ({
    name: 'موقع',
    contractNumber: '',
    epoxySupply: EpoxySupply.None,
    acUnits: 0,
    isDelivered: false,
    phase: SitePhase.NotStarted,
    payments: payments([]),
    ...over,
  }) as SiteDto

const states = (s: SiteDto) => Object.fromEntries(journeyOf(s).map((step) => [step.key, step.state]))

describe('journeyOf', () => {
  it('starts a new site on its contract, with the rest later', () => {
    expect(states(site())).toEqual({ contract: 'current', installation: 'later', handover: 'later', dues: 'later', settled: 'later' })
  })

  it('asks a new site only for what it lacks, and never for the hospital', () => {
    const contract = journeyOf(site({ contractNumber: '53' }))[0]
    expect(contract.missing).toEqual([])
    expect(contract.facts).toContain('hospital')
  })

  it('asks for the final invoice only once the site is handed over', () => {
    expect(journeyOf(site({ contractNumber: '53', isDelivered: true }))[0].missing).toEqual(['finalInvoice', 'invoiceNumber'])
  })

  it('moves on as the site is paid, installed and handed over', () => {
    const s = site({ payments: payments([60]), installedOn: '2026-05-01', isDelivered: true })
    expect(states(s)).toMatchObject({ contract: 'done', installation: 'done', handover: 'done', dues: 'current', settled: 'later' })
  })

  it('asks for the air conditioning facts only once the site has air conditioning', () => {
    expect(journeyOf(site())[1].facts).not.toContain('acInstalledOn')
    const withAc = journeyOf(site({ acSupplier: 'مورد', acUnits: 50000 }))[1]
    expect(withAc.missing).toEqual(expect.arrayContaining(['acInvoiceNumber', 'acInstalledOn']))
    expect(withAc.missing).not.toContain('acUnits')
  })

  it('needs the epoxy quantity only when we supply it', () => {
    expect(journeyOf(site())[0].missing).not.toContain('epoxy')
    expect(journeyOf(site({ epoxySupply: EpoxySupply.OnUs }))[0].missing).toContain('epoxy')
  })
})
