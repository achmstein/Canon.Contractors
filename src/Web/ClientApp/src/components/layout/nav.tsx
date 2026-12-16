import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Building2, FlaskConical, HardHat, LayoutDashboard, type LucideIcon, Settings } from 'lucide-react'
import { dashboardApi } from '@/lib/api'

type NavItem = { to: '/' | '/sites' | '/contractors' | '/epoxy' | '/settings'; label: string; icon: LucideIcon; exact?: boolean }

const items: NavItem[] = [
  { to: '/', label: 'nav.dashboard', icon: LayoutDashboard, exact: true },
  { to: '/sites', label: 'nav.sites', icon: Building2 },
  { to: '/contractors', label: 'nav.contractors', icon: HardHat },
  { to: '/epoxy', label: 'nav.epoxy', icon: FlaskConical },
  { to: '/settings', label: 'nav.settings', icon: Settings },
]

/** Sites waiting too long for a payment: the one number worth carrying on the menu. */
function useLateCount() {
  const { data } = useQuery({ queryKey: ['dashboard'], queryFn: () => dashboardApi.getDashboard() })
  return data?.totals.late ?? 0
}

function LateBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null
  return (
    <span className={`min-w-5 rounded-full bg-destructive px-1.5 text-center text-xs leading-5 font-semibold text-white tabular-nums ${className ?? ''}`}>
      {count}
    </span>
  )
}

/** The pages, in a row in the header (tablets and up). The current one is underlined in Canon red. */
export function TopNav() {
  const { t } = useTranslation()
  const late = useLateCount()
  return (
    <nav aria-label={t('nav.main')} className='hidden h-full items-stretch gap-1 md:flex'>
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: item.exact, includeSearch: false }}
          className='relative flex items-center gap-2 px-3 text-sm font-medium text-muted-foreground transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand after:opacity-0 after:transition-opacity hover:text-foreground data-[status=active]:text-foreground data-[status=active]:after:opacity-100'
        >
          <item.icon className='size-4' />
          {t(item.label)}
          {item.to === '/sites' && <LateBadge count={late} />}
        </Link>
      ))}
    </nav>
  )
}

/**
 * The pages as a tab bar at the bottom of a phone screen, where the thumb is. The current page's
 * icon sits in a solid pill and its name turns bold, so it reads at a glance.
 */
export function BottomNav() {
  const { t } = useTranslation()
  const late = useLateCount()
  return (
    <nav
      aria-label={t('nav.main')}
      className='fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_-8px_oklch(0_0_0/0.08)] backdrop-blur md:hidden'
    >
      <div className='grid grid-cols-5 px-1'>
        {items.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact, includeSearch: false }}
            className='group flex flex-col items-center gap-1 pt-2 pb-1.5 text-xs text-muted-foreground transition-colors data-[status=active]:font-semibold data-[status=active]:text-foreground'
          >
            <span className='relative flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200 group-active:scale-95 group-data-[status=active]:bg-primary group-data-[status=active]:text-primary-foreground group-data-[status=active]:shadow-sm'>
              <item.icon className='size-5 [stroke-width:1.75] group-data-[status=active]:[stroke-width:2.25]' />
              {item.to === '/sites' && <LateBadge count={late} className='absolute -top-1.5 end-0 ring-2 ring-background' />}
            </span>
            <span className='truncate'>{t(item.label)}</span>
          </Link>
        ))}
      </div>
    </nav>
  )
}
