import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { ChevronDown, KeyRound, Languages, LogOut, SunMoon, UserRound } from 'lucide-react'
import { useAuthStore } from '@/stores/auth-store'
import { useLanguage, type Language } from '@/context/language-provider'
import { useTheme } from '@/context/theme-provider'
import useDialogState from '@/hooks/use-dialog-state'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SignOutDialog } from '@/components/sign-out-dialog'

type Theme = 'light' | 'dark' | 'system'

// Each language under its own name, so it can be found by someone who can't read the current one.
const LANGUAGES: { code: Language; nativeName: string }[] = [
  { code: 'en', nativeName: 'English' },
  { code: 'ar', nativeName: 'العربية' },
]

/** The signed-in user's menu at the end of every page header: who is signed in, language, theme, password, sign out. */
export function UserMenu() {
  const { t } = useTranslation()
  const { language, setLanguage } = useLanguage()
  const { theme, setTheme } = useTheme()
  const [signOutOpen, setSignOutOpen] = useDialogState()
  const user = useAuthStore((s) => s.auth.user)
  const displayName = user?.displayName?.trim() ?? ''
  const username = user?.userName ?? ''
  const name = displayName || username
  const currentLanguage = LANGUAGES.find((lang) => lang.code === language)

  // The browser chrome (mobile address bar) follows the theme.
  useEffect(() => {
    const themeColor = theme === 'dark' ? '#020817' : '#fff'
    const metaThemeColor = document.querySelector("meta[name='theme-color']")
    if (metaThemeColor) metaThemeColor.setAttribute('content', themeColor)
  }, [theme])

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant='ghost' className='h-10 gap-2 rounded-full ps-1 pe-2'>
            {/* No profile pictures or initials: the same person icon for everyone. */}
            <span className='flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground'>
              <UserRound className='size-4' />
            </span>
            <span className='hidden max-w-40 truncate text-sm font-medium md:inline'>
              {name}
            </span>
            <ChevronDown className='h-4 w-4 text-muted-foreground' />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end' className='w-56'>
          <DropdownMenuLabel className='font-normal'>
            <div className='text-sm font-medium break-words'>{name}</div>
            {displayName && username && displayName !== username && (
              <div className='text-xs break-words text-muted-foreground'>
                {username}
              </div>
            )}
          </DropdownMenuLabel>

          <DropdownMenuSeparator />
          <DropdownMenuSub>
            <DropdownMenuSubTrigger className='gap-2'>
              <Languages className='size-4 text-muted-foreground' />
              <span className='flex-1'>{t('settings.language')}</span>
              <span className='text-xs text-muted-foreground'>
                {currentLanguage?.nativeName}
              </span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup
                value={language}
                onValueChange={(value) => setLanguage(value as Language)}
              >
                {LANGUAGES.map((lang) => (
                  <DropdownMenuRadioItem key={lang.code} value={lang.code}>
                    {lang.nativeName}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSub>
            <DropdownMenuSubTrigger className='gap-2'>
              <SunMoon className='size-4 text-muted-foreground' />
              <span className='flex-1'>{t('settings.appearance')}</span>
              <span className='text-xs text-muted-foreground'>
                {t(`settings.theme.${theme}`)}
              </span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuRadioGroup
                value={theme}
                onValueChange={(value) => setTheme(value as Theme)}
              >
                <DropdownMenuRadioItem value='light'>
                  {t('settings.theme.light')}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value='dark'>
                  {t('settings.theme.dark')}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value='system'>
                  {t('settings.theme.system')}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to='/change-password'>
              <KeyRound />
              {t('auth.changePassword')}
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant='destructive'
            onClick={() => setSignOutOpen(true)}
          >
            <LogOut />
            {t('auth.signOut')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog open={!!signOutOpen} onOpenChange={setSignOutOpen} />
    </>
  )
}
