import { create } from 'zustand'

/** The browser's own install prompt (Chrome, Edge, Android), kept until the user asks for it. */
type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

const standalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

/** An iPhone or iPad: no install prompt there, only Share → Add to Home Screen. */
export const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

type InstallState = {
  /** Already running from the home screen. */
  installed: boolean
  prompt?: PromptEvent
  /** The sheet that explains how. */
  open: boolean
  setOpen: (open: boolean) => void
  /** Ask the browser to install, where it can; otherwise show the steps. */
  install: () => Promise<void>
}

export const useInstall = create<InstallState>((set, get) => ({
  installed: typeof window !== 'undefined' && standalone(),
  open: false,
  setOpen: (open) => set({ open }),
  install: async () => {
    const p = get().prompt
    if (!p) return set({ open: true })
    await p.prompt()
    if ((await p.userChoice).outcome === 'accepted') set({ installed: true, prompt: undefined })
  },
}))

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    useInstall.setState({ prompt: e as PromptEvent })
  })
  window.addEventListener('appinstalled', () => useInstall.setState({ installed: true, prompt: undefined }))
}

/** Whether to offer installing at all: not once installed, and only where it can be done. */
export const useCanInstall = () => useInstall((s) => !s.installed && (!!s.prompt || isIos()))
