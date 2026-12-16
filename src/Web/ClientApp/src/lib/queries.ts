import { useQuery, useQueryClient } from '@tanstack/react-query'
import { contractorsApi, engineersApi, settingsApi, sitesApi } from '@/lib/api'

export const useSites = () => useQuery({ queryKey: ['sites'], queryFn: () => sitesApi.getSites(undefined) })

export const useContractors = () =>
  useQuery({ queryKey: ['contractors'], queryFn: () => contractorsApi.getContractors() })

export const useEngineers = () => useQuery({ queryKey: ['engineers'], queryFn: () => engineersApi.getEngineers() })

export const useSettings = () => useQuery({ queryKey: ['settings'], queryFn: () => settingsApi.getSettings() })

/** After any change, every figure that may depend on it is fetched again. */
export function useRefresh() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries()
}
