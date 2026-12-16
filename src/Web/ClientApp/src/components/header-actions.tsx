import { UserMenu } from '@/components/user-menu'

// The standard right end of every page header: the user menu, which holds the language, the
// theme and signing out. Global search is not here — it sits beside the sidebar toggle on the
// left, rendered by Header itself.
export function HeaderActions() {
  return (
    <div className='ms-auto flex items-center gap-3'>
      <UserMenu />
    </div>
  )
}
