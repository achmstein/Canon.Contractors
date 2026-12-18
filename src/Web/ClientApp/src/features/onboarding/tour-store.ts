import { create } from 'zustand'

/** Which sheet shows: the welcome tour, or what changed since the user last looked. */
type Show = 'tour' | 'news' | undefined

export const useTour = create<{ show: Show; open: (show: Show) => void }>((set) => ({ show: undefined, open: (show) => set({ show }) }))
