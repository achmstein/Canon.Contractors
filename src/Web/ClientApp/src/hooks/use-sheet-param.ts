import { useNavigate, useSearch } from '@tanstack/react-router'

/**
 * The site sheet's subject lives in the URL (?site=<id>): the sheet can be linked, survives a
 * refresh, and Back closes it. It opens over any page.
 */
export function useSiteSheet() {
  const navigate = useNavigate()
  const id = useSearch({ strict: false, select: (s) => (s as Record<string, unknown>).site as string | undefined })

  const set = (site: string | undefined, replace: boolean) =>
    navigate({ to: '.', search: ((prev: Record<string, unknown>) => ({ ...prev, site })) as never, replace })

  return {
    id,
    open: (site: string) => set(site, !!id),
    close: () => set(undefined, true),
  }
}
