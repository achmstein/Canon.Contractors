import { useTranslation } from 'react-i18next'
import { getRouteApi } from '@tanstack/react-router'
import { useIsAdmin } from '@/stores/auth-store'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/page'
import { Engineers } from './engineers'
import { General } from './general'
import { Users } from './users'

const route = getRouteApi('/_authenticated/settings')

export function Settings() {
  const { t } = useTranslation()
  const isAdmin = useIsAdmin()
  const { tab = 'general' } = route.useSearch()
  const navigate = route.useNavigate()

  return (
    <Main>
      <PageHeader title={t('nav.settings')} />
      <Tabs value={tab} onValueChange={(v) => navigate({ search: { tab: v as typeof tab }, replace: true })}>
        <TabsList className='max-w-full scrollbar-none overflow-x-auto'>
          <TabsTrigger value='general'>{t('settings.general')}</TabsTrigger>
          <TabsTrigger value='engineers'>{t('settings.engineers')}</TabsTrigger>
          {isAdmin && <TabsTrigger value='users'>{t('settings.users')}</TabsTrigger>}
        </TabsList>
        <TabsContent value='general' className='pt-4'>
          <General />
        </TabsContent>
        <TabsContent value='engineers' className='pt-4'>
          <Engineers />
        </TabsContent>
        {isAdmin && (
          <TabsContent value='users' className='pt-4'>
            <Users />
          </TabsContent>
        )}
      </Tabs>
    </Main>
  )
}
