import { create } from 'zustand'
import { PaymentAction, PaymentStatus, PaymentTrack, type SiteDto, StageBlocker } from '@/web-api-client'
import { type FactKey } from '@/features/sites/journey'

/**
 * A short guided job. Any page can start one; the flow host (in the layout) shows it, so a flow can
 * end by offering the next one.
 */
export type Flow =
  | { kind: 'newSite'; contractorId?: string }
  | { kind: 'cheque'; siteId: string; track: PaymentTrack; stage: number; action: PaymentAction.Request | PaymentAction.Pay }
  | { kind: 'handover'; siteId: string }
  | { kind: 'dues'; siteId: string }
  /** Several contracts waiting on their dues, answered on one screen: one site of each, to record it on. */
  | { kind: 'duesCatchUp'; contracts: { siteId: string; contractNumber?: string; siteName?: string; count: number }[] }
  | { kind: 'facts'; siteId: string; facts: FactKey[] }

type FlowState = {
  flow?: Flow
  /** Changes with every flow started, so starting the same flow again starts it afresh. */
  key: number
  start: (flow: Flow) => void
  close: () => void
}

export const useFlow = create<FlowState>()((set) => ({
  flow: undefined,
  key: 0,
  start: (flow) => set((s) => ({ flow, key: s.key + 1 })),
  close: () => set({ flow: undefined }),
}))

/**
 * What to do next on a site, as a flow, when there is something the user can do now: request a
 * cheque that is due, confirm the hand-over, record the contract dues or the A/C installation.
 * Nothing when the site waits on others (a cheque requested, the two months) or is settled.
 */
export function suggestFor(site: SiteDto): Flow | undefined {
  const tracks = [
    { track: PaymentTrack.Contractor, payments: site.payments },
    ...(site.acSupplier ? [{ track: PaymentTrack.AirConditioning, payments: site.acPayments }] : []),
  ]
  for (const { track, payments } of tracks) {
    const current = payments.find((p) => p.status !== PaymentStatus.Paid)
    if (!current || current.status !== PaymentStatus.NotRequested) continue
    switch (current.blocker) {
      case StageBlocker.None:
        return { kind: 'cheque', siteId: site.id, track, stage: current.stage, action: PaymentAction.Request }
      case StageBlocker.NotDelivered:
        return { kind: 'handover', siteId: site.id }
      case StageBlocker.FundsNotReceived:
        return { kind: 'dues', siteId: site.id }
      case StageBlocker.NotInstalled:
        return { kind: 'facts', siteId: site.id, facts: ['acInstalledOn'] }
    }
  }
  return undefined
}
