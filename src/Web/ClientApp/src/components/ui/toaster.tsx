import { Toaster as Sileo } from 'sileo'
import { useTheme } from '@/context/theme-provider'

/**
 * Where toasts appear: a pill at the top centre, under the phone's notch, like a status island.
 * Sileo paints the pill only when it knows the theme, so it follows the app's light or dark.
 * Autopilot opens a toast to show its message, then folds it back to the pill.
 */
export function Toaster() {
  const { resolvedTheme } = useTheme()
  return (
    <Sileo
      position='top-center'
      offset={{ top: 'calc(env(safe-area-inset-top) + 0.75rem)' }}
      theme={resolvedTheme}
      options={{ autopilot: true, duration: 5000 }}
    />
  )
}
