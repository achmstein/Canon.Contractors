import { createFileRoute, redirect } from '@tanstack/react-router'
import { getAuthUser } from '@/lib/auth'
import { useAuthStore } from '@/stores/auth-store'
import { ChangePassword } from '@/features/auth/change-password'

export const Route = createFileRoute('/(auth)/change-password')({
  beforeLoad: async () => {
    const { auth } = useAuthStore.getState()
    if (auth.isAuthenticated) return
    const user = await getAuthUser()
    if (!user) throw redirect({ to: '/sign-in' })
    auth.setUser(user)
  },
  component: ChangePassword,
})
