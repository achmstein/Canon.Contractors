import { redirect } from '@tanstack/react-router'
import { getAuthUser } from '@/lib/auth'
import { useAuthStore } from '@/stores/auth-store'

/** For a route's beforeLoad: only a signed-in user who has set their own password gets in. */
export async function requireUser(href: string) {
  const { auth } = useAuthStore.getState()
  let user = auth.user
  if (!user) {
    user = await getAuthUser()
    if (!user) throw redirect({ to: '/sign-in', search: { redirect: href } })
    auth.setUser(user)
  }
  // A new account, or one whose password the administrator reset, sets its own first.
  if (user.mustChangePassword) throw redirect({ to: '/change-password' })
}
