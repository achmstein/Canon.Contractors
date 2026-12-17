import { createFileRoute, Outlet } from '@tanstack/react-router'
import { requireUser } from '@/lib/require-user'

/** Pages made to be printed: signed-in users only, and none of the app's menus around them. */
export const Route = createFileRoute('/_print')({
  beforeLoad: ({ location }) => requireUser(location.href),
  component: Outlet,
})
