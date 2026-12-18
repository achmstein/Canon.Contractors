import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ChevronLeft, Plus, Search } from 'lucide-react'
import { dashboardApi } from '@/lib/api'
import { money } from '@/lib/format'
import { useContractors } from '@/lib/queries'
import { matches } from '@/lib/search'
import { useCanEdit } from '@/stores/auth-store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/page'
import { StatusBadge } from '@/components/status-badge'
import { ContractorForm } from './contractor-form'

export function Contractors() {
  const { t } = useTranslation()
  const canEdit = useCanEdit()
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const contractors = useContractors()
  const dashboard = useQuery({ queryKey: ['dashboard'], queryFn: () => dashboardApi.getDashboard() })

  const rows = useMemo(() => {
    const summaries = new Map((dashboard.data?.contractors ?? []).map((c) => [c.id, c]))
    return (contractors.data ?? [])
      .filter((c) => matches(query, c.name, c.alias, c.phone))
      .map((c) => ({ ...c, summary: summaries.get(c.id) }))
  }, [contractors.data, dashboard.data, query])

  return (
    <Main>
      <PageHeader
        title={t('nav.contractors')}
        actions={
          canEdit && (
            <Button onClick={() => setCreating(true)}>
              <Plus />
              {t('contractors.new')}
            </Button>
          )
        }
      />
      <div className='relative w-full md:w-64'>
        <Search className='pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
        <Input type='search' aria-label={t('common.search')} placeholder={t('common.search')} className='ps-8' value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {contractors.isLoading ? (
        <Skeleton className='h-80' />
      ) : (
        <ul className='divide-y divide-border/70 overflow-hidden rounded-2xl border bg-card'>
          {rows.map((c) => (
            <li key={c.id}>
              <Link
                to='/contractors/$contractorId'
                params={{ contractorId: c.id }}
                className='flex items-center gap-3 px-4 py-3 hover:bg-muted/50'
              >
                <div className='min-w-0 flex-1'>
                  <div className='flex items-center gap-2'>
                    <span className='truncate font-medium'>{c.name}</span>
                    {!c.isActive && <StatusBadge tone='neutral'>{t('common.inactive')}</StatusBadge>}
                  </div>
                  <div className='truncate text-xs text-muted-foreground'>
                    {[c.alias, t('sites.count', { count: c.sites })].filter(Boolean).join(' · ')}
                  </div>
                </div>
                {c.summary && (
                  <div className='text-end'>
                    <div className='text-xs text-muted-foreground'>{t('money.remaining')}</div>
                    <div className='font-semibold tabular-nums'>{c.summary.remaining > 0 ? money(c.summary.remaining) : '—'}</div>
                  </div>
                )}
                <ChevronLeft className='size-4 shrink-0 text-muted-foreground ltr:rotate-180' />
              </Link>
            </li>
          ))}
          {rows.length === 0 && <li className='px-4 py-10 text-center text-sm text-muted-foreground'>{t('contractors.none')}</li>}
        </ul>
      )}

      {creating && <ContractorForm open onOpenChange={setCreating} />}
    </Main>
  )
}
