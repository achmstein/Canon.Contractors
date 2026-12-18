import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { UserMenu } from '@/components/user-menu'
import { TopNav } from './nav'

/** The bar over every page: the logo, the pages (on wider screens), and the user's menu (help is inside it). */
export function Header() {
  const { t } = useTranslation()
  return (
    <header className='sticky top-0 z-40 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur'>
      <div className='mx-auto flex h-14 max-w-7xl items-stretch gap-6 px-4'>
        <Link to='/' className='flex shrink-0 items-center gap-2 self-center' aria-label={t('app.name')}>
          <img src='/logo.png' alt='Canon' className='h-5 w-auto' />
          <span className='hidden border-s ps-2 text-sm text-muted-foreground lg:inline'>{t('app.name')}</span>
        </Link>
        <TopNav />
        <div className='ms-auto flex items-center gap-1 self-center'>
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
