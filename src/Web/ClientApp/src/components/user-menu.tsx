import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from '@tanstack/react-router'
import { BookOpen, Download, KeyRound, LogOut, Sparkles, UserRound } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { useLanguage, type Language } from '@/context/language-provider'
import { useTheme } from '@/context/theme-provider'
import useDialogState from '@/hooks/use-dialog-state'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { ListGroup, ListRow } from '@/components/ui/list-group'
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/segmented-control'
import { SignOutDialog } from '@/components/sign-out-dialog'
import { useTour } from '@/features/onboarding/tour-store'
import { useCanInstall, useInstall } from '@/features/install/install-store'

type Theme = 'light' | 'dark' | 'system'

// Each language under its own name, so it can be found by someone who can't read the current one.
const LANGUAGES: { code: Language; nativeName: string }[] = [
  { code: 'ar', nativeName: 'العربية' },
  { code: 'en', nativeName: 'English' },
]

/**
 * The signed-in user's button at the end of the header. It opens a sheet (from the bottom on a
 * phone): who is signed in, language and appearance as one-tap switches, help, password, sign out.
 */
export function UserMenu() {
  const { t } = useTranslation()
  const { language, setLanguage } = useLanguage()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [signOutOpen, setSignOutOpen] = useDialogState()
  const openTour = useTour((s) => s.open)
  const canInstall = useCanInstall()
  const install = useInstall((s) => s.install)
  const user = useAuthStore((s) => s.auth.user)
  const displayName = user?.displayName?.trim() ?? ''
  const username = user?.userName ?? ''
  const name = displayName || username

  // The browser chrome (mobile address bar) follows the theme.
  useEffect(() => {
    const themeColor = theme === 'dark' ? '#020817' : '#fff'
    const metaThemeColor = document.querySelector("meta[name='theme-color']")
    if (metaThemeColor) metaThemeColor.setAttribute('content', themeColor)
  }, [theme])

  /** Close the sheet, then do what the row asks. */
  const then = (action: () => void) => () => {
    setOpen(false)
    action()
  }

  return (
    <>
      <button
        type='button'
        onClick={() => setOpen(true)}
        aria-haspopup='dialog'
        aria-label={name}
        className='flex h-10 items-center gap-2 rounded-full ps-1 pe-1 transition-colors hover:bg-muted md:pe-3'
      >
        {/* No profile pictures or initials: the same person icon for everyone. */}
        <span className='flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground'>
          <UserRound className='size-4' />
        </span>
        <span className='hidden max-w-40 truncate text-sm font-medium md:inline'>{name}</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='gap-5 sm:max-w-sm'>
          <div className='flex flex-col items-center gap-2 pt-2 text-center'>
            <span className='flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground'>
              <UserRound className='size-7' />
            </span>
            <DialogTitle className='text-lg font-semibold'>{name}</DialogTitle>
            <DialogDescription className='flex items-center gap-2 text-sm text-muted-foreground'>
              {username && username !== name && <bdi dir='ltr'>{username}</bdi>}
              {user?.role && <span className='rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium'>{t(`role.${user.role}`)}</span>}
            </DialogDescription>
          </div>

          <div className='grid grid-cols-1 gap-3'>
            <Setting label={t('settings.language')}>
              <SegmentedControl aria-label={t('settings.language')} value={language} onValueChange={(v) => v && setLanguage(v as Language)} className='h-10 w-full'>
                {LANGUAGES.map((lang) => (
                  <SegmentedControlItem key={lang.code} value={lang.code} className='flex-1'>
                    {lang.nativeName}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </Setting>
            <Setting label={t('settings.appearance')}>
              <SegmentedControl aria-label={t('settings.appearance')} value={theme} onValueChange={(v) => v && setTheme(v as Theme)} className='h-10 w-full'>
                {(['light', 'dark', 'system'] as const).map((v) => (
                  <SegmentedControlItem key={v} value={v} className='flex-1'>
                    {t(`settings.theme.${v}`)}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </Setting>
          </div>

          <ListGroup>
            <ListRow icon={BookOpen} label={t('profile.guide')} onClick={then(() => void navigate({ to: '/guide' }))} />
            <ListRow icon={Sparkles} label={t('tour.again')} onClick={then(() => openTour('tour'))} />
            {canInstall && (
              <ListRow icon={Download} iconClassName='bg-primary text-primary-foreground' label={t('install.title')} onClick={then(() => void install())} />
            )}
            <ListRow icon={KeyRound} label={t('auth.changePassword')} onClick={then(() => void navigate({ to: '/change-password' }))} />
          </ListGroup>

          <ListGroup>
            <ListRow
              icon={LogOut}
              iconClassName='bg-destructive/10 text-destructive'
              label={<span className='font-medium text-destructive'>{t('auth.signOut')}</span>}
              onClick={then(() => setSignOutOpen(true))}
              trailing={<span />}
            />
          </ListGroup>
        </DialogContent>
      </Dialog>

      <SignOutDialog open={!!signOutOpen} onOpenChange={setSignOutOpen} />
    </>
  )
}

function Setting({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className='space-y-1.5'>
      <div className='px-1 text-xs font-medium text-muted-foreground'>{label}</div>
      {children}
    </div>
  )
}
