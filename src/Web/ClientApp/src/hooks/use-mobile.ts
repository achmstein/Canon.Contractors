import { useSyncExternalStore } from 'react'

const query = '(max-width: 767px)'

const subscribe = (onChange: () => void) => {
  const mql = window.matchMedia(query)
  mql.addEventListener('change', onChange)
  return () => mql.removeEventListener('change', onChange)
}

/** Whether the screen is phone-sized (narrower than Tailwind's `md`). */
export function useIsMobile() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}
