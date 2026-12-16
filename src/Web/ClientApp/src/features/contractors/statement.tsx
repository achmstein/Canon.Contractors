import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, getRouteApi } from '@tanstack/react-router'
import { Download, Pencil, Phone, Plus } from 'lucide-react'
import { exportUrl } from '@/lib/api'
import { money } from '@/lib/format'
import { useContractors, useSites } from '@/lib/queries'
import { useCanEdit } from '@/stores/auth-store'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Main } from '@/components/layout/main'
import { PageHeader, StatCard } from '@/components/page'
import { SiteForm } from '@/features/sites/site-form'
import { SitesTable } from '@/features/sites/sites-table'
import { ContractorForm } from './contractor-form'

const route = getRouteApi('/_authenticated/contractors/$contractorId')

/** One contractor's account: what they are owed, what was paid, and every site behind it. */
export function ContractorStatement() {
  const { t } = useTranslation()
  const { contractorId } = route.useParams()
  const canEdit = useCanEdit()
  const [editing, setEditing] = useState(false)
  const [adding, setAdding] = useState(false)
  const contractors = useContractors()
  const sites = useSites()
  const contractor = contractors.data?.find((c) => c.id === contractorId)
  const rows = useMemo(() => (sites.data ?? []).filter((s) => s.contractorId === contractorId), [sites.data, contractorId])
  const sum = (pick: (s: (typeof rows)[number]) => number) => rows.reduce((a, s) => a + pick(s), 0)
  const loading = sites.isLoading || contractors.isLoading

  return (
    <Main>
      <PageHeader
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to='/contractors'>{t('nav.contractors')}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{contractor?.name}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        }
        title={contractor?.name ?? '…'}
        description={
          contractor?.phone && (
            <a href={`tel:${contractor.phone}`} className='inline-flex items-center gap-1' dir='ltr'>
              <Phone className='size-3.5' />
              {contractor.phone}
            </a>
          )
        }
        actions={
          <>
            <Button variant='outline' asChild>
              <a href={exportUrl(contractorId)} download>
                <Download />
                <span className='max-sm:sr-only'>{t('contractors.statement')}</span>
              </a>
            </Button>
            {canEdit && contractor && (
              <>
                <Button variant='outline' size='icon' aria-label={t('common.edit')} onClick={() => setEditing(true)}>
                  <Pencil />
                </Button>
                <Button onClick={() => setAdding(true)}>
                  <Plus />
                  {t('sites.new')}
                </Button>
              </>
            )}
          </>
        }
      />

      <div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        <StatCard loading={loading} label={t('money.finalInvoice')} value={money(sum((s) => s.total))} />
        <StatCard loading={loading} label={t('money.paid')} value={money(sum((s) => s.paid))} tone='success' />
        <StatCard loading={loading} label={t('money.requested')} value={money(sum((s) => s.requested))} tone='warning' />
        <StatCard loading={loading} label={t('money.remaining')} value={money(sum((s) => s.remaining))} />
      </div>

      {loading ? <Skeleton className='h-80' /> : <SitesTable sites={rows} showContractor={false} />}

      {editing && contractor && <ContractorForm open onOpenChange={setEditing} contractor={contractor} />}
      {adding && <SiteForm open onOpenChange={setAdding} contractorId={contractorId} />}
    </Main>
  )
}
