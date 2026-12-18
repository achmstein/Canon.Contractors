import {
  AccountClient,
  ContractorsClient,
  DashboardClient,
  EngineersClient,
  EpoxyClient,
  SettingsClient,
  SitesClient,
  TodayClient,
  UsersClient,
} from '@/web-api-client'

// Same-origin: the .NET host serves the SPA, and Vite proxies /api to it in development.
// The X-Requested-With header marks every call as the app's own (the server refuses unsafe
// requests without it), on top of the SameSite=Strict session cookie.
const http = {
  fetch(url: RequestInfo, init?: RequestInit): Promise<Response> {
    const headers = new Headers(init?.headers)
    headers.set('X-Requested-With', 'projects')
    return window.fetch(url, { ...init, headers, credentials: 'same-origin' })
  },
}

export const accountApi = new AccountClient('', http)
export const contractorsApi = new ContractorsClient('', http)
export const dashboardApi = new DashboardClient('', http)
export const engineersApi = new EngineersClient('', http)
export const epoxyApi = new EpoxyClient('', http)
export const settingsApi = new SettingsClient('', http)
export const sitesApi = new SitesClient('', http)
export const todayApi = new TodayClient('', http)
export const usersApi = new UsersClient('', http)

/** The Excel export is a plain download: the browser saves what the server names. */
export function exportUrl(contractorId?: string) {
  return contractorId ? `/api/sites/export?contractorId=${contractorId}` : '/api/sites/export'
}
