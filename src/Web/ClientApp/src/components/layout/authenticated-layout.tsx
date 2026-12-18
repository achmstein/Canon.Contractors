import { useEffect } from 'react'
import { Outlet, useNavigate } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth-store'
import { Header } from '@/components/layout/header'
import { BottomNav } from '@/components/layout/nav'
import { SkipToMain } from '@/components/skip-to-main'
import { FlowHost } from '@/features/flows/flows'
import { SiteSheet } from '@/features/sites/site-sheet'

export function AuthenticatedLayout() {
  const isAuthenticated = useAuthStore((s) => s.auth.isAuthenticated)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) navigate({ to: '/sign-in' })
  }, [isAuthenticated, navigate])

  if (!isAuthenticated) return null

  return (
    <div className='min-h-svh bg-background'>
      <SkipToMain />
      <Header />
      <Outlet />
      <BottomNav />
      <SiteSheet />
      <FlowHost />
    </div>
  )
}
