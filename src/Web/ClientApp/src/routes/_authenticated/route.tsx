import { z } from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { requireUser } from '@/lib/require-user'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

export const Route = createFileRoute('/_authenticated')({
  // The site sheet opens over any page (?site=<id>).
  validateSearch: z.object({ site: z.string().optional().catch(undefined) }),
  beforeLoad: ({ location }) => requireUser(location.href),
  component: AuthenticatedLayout,
})
