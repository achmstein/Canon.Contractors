import { EpoxyState, PaymentStatus, SiteAlert, SitePhase } from '@/web-api-client'

/**
 * What a state asks of the person looking at it: nothing (ok, neutral), a step (attention), or a
 * fix (problem). Every status in the app is shown through one of these four.
 */
export type Tone = 'ok' | 'attention' | 'problem' | 'neutral'

const phaseTones: Record<SitePhase, Tone> = {
  [SitePhase.NotStarted]: 'neutral',
  [SitePhase.InProgress]: 'neutral',
  [SitePhase.AwaitingCheque]: 'attention',
  [SitePhase.Completed]: 'ok',
}

export const phaseTone = (phase: SitePhase): Tone => phaseTones[phase] ?? 'neutral'

const paymentTones: Record<PaymentStatus, Tone> = {
  [PaymentStatus.NotRequested]: 'neutral',
  [PaymentStatus.Requested]: 'attention',
  [PaymentStatus.Paid]: 'ok',
}

export const paymentTone = (status: PaymentStatus): Tone => paymentTones[status] ?? 'neutral'

const alertTones: Record<SiteAlert, Tone> = {
  [SiteAlert.ChequeOverdue]: 'problem',
  [SiteAlert.ChequeDue]: 'attention',
  [SiteAlert.NoProgress]: 'attention',
  [SiteAlert.MissingInvoice]: 'problem',
  [SiteAlert.Duplicate]: 'problem',
  [SiteAlert.EpoxyQuantityMissing]: 'attention',
}

export const alertTone = (alert: SiteAlert): Tone => alertTones[alert] ?? 'neutral'

const epoxyTones: Record<EpoxyState, Tone> = {
  [EpoxyState.Available]: 'ok',
  [EpoxyState.Low]: 'attention',
  [EpoxyState.Empty]: 'problem',
  [EpoxyState.Shortage]: 'problem',
}

export const epoxyTone = (state: EpoxyState): Tone => epoxyTones[state] ?? 'neutral'
