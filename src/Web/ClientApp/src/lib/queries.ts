import { useQuery, useQueryClient } from '@tanstack/react-query'
import { TaskUrgency } from '@/web-api-client'
import { contractorsApi, engineersApi, settingsApi, sitesApi, todayApi } from '@/lib/api'
import { groupTasks, urgencyOf } from '@/features/today/group'

export const useSites = () => useQuery({ queryKey: ['sites'], queryFn: () => sitesApi.getSites(undefined) })

export const useSite = (id: string | undefined) =>
  useQuery({ queryKey: ['site', id], queryFn: () => sitesApi.getSite(id!), enabled: !!id })

export const useContractors = () =>
  useQuery({ queryKey: ['contractors'], queryFn: () => contractorsApi.getContractors() })

export const useEngineers = () => useQuery({ queryKey: ['engineers'], queryFn: () => engineersApi.getEngineers() })

export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: () => settingsApi.getSettings() })

/** The day's tasks. Refetched when the window regains focus, so the list is fresh when the phone is picked up. */
export const useToday = () => useQuery({ queryKey: ['today'], queryFn: () => todayApi.getToday() })

/** How many things need the user now, as Today lists them: the one number on the menu. */
export function useNowCount() {
  const { data } = useToday()
  return groupTasks(data?.tasks ?? []).filter((i) => urgencyOf(i) === TaskUrgency.Now).length
}

/** After any change, every figure that may depend on it is fetched again. */
export function useRefresh() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries()
}
