import { z } from 'zod'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { getAuthUser } from '@/lib/auth'
import { useAuthStore } from '@/stores/auth-store'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'

export const Route = createFileRoute('/_authenticated')({
  // The site sheet opens over any page (?site=<id>).
  validateSearch: z.object({ site: z.string().optional().catch(undefined) }),
  beforeLoad: async ({ location }) => {
    const { auth } = useAuthStore.getState()
    let user = auth.user
    if (!user) {
      user = await getAuthUser()
      if (!user) throw redirect({ to: '/sign-in', search: { redirect: location.href } })
      auth.setUser(user)
    }
    // A new account, or one whose password the administrator reset, sets its own first.
    if (user.mustChangePassword) throw redirect({ to: '/change-password' })
  },
  component: AuthenticatedLayout,
})
