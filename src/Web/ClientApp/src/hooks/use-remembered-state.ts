import { useEffect, useState } from 'react'
import { useCanGoBack, useRouter, useRouterState } from '@tanstack/react-router'

/** What each page had set, by history entry. Lives as long as the tab does. */
const remembered = new Map<string, unknown>()

/**
 * `useState` that comes back when you return to the same history entry — open a row, press Back, and the
 * page is as you left it. A fresh visit (sidebar, a link) is a new entry and starts clean. `slot` names the
 * value within the page, so two tables on one page each give their own.
 */
export function useRememberedState<T>(slot: string, initial: T | (() => T)) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const entry = useRouterState({ select: (s) => s.location.state.__TSR_key ?? '' })
  const [home] = useState(pathname)
  const key = `${entry}|${slot}`
  const [value, setValue] = useState<T>(() =>
    remembered.has(key) ? (remembered.get(key) as T) : initial instanceof Function ? initial() : initial
  )
  // While leaving, the location is already the next page's: nothing of ours belongs under its entry.
  useEffect(() => {
    if (pathname === home) remembered.set(key, value)
  }, [pathname, home, key, value])
  return [value, setValue] as const
}

/**
 * A detail page's back button: back the way you came, so the list is as you left it (search, filters,
 * sort, page). A page opened directly has nothing behind it and goes to `fallback` instead.
 */
export function useGoBack() {
  const router = useRouter()
  const canGoBack = useCanGoBack()
  return (fallback: () => void) => (canGoBack ? router.history.back() : fallback())
}
