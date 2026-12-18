import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth-store'
import { errorStatus, handleServerError } from '@/lib/handle-server-error'
import { DirectionProvider } from './context/direction-provider'
import { FontProvider } from './context/font-provider'
import { LanguageProvider } from './context/language-provider'
import { ThemeProvider } from './context/theme-provider'
// i18n initialization (must be imported before any component)
import './lib/i18n'
// Generated Routes
import { routeTree } from './routeTree.gen'
// Styles
import 'sileo/styles.css'
// One type family on screen, Arabic and Latin: Rubik, compact enough for long site names. Served
// with the app; only the subsets and weights it uses.
import '@fontsource/rubik/arabic-400.css'
import '@fontsource/rubik/arabic-500.css'
import '@fontsource/rubik/arabic-600.css'
import '@fontsource/rubik/arabic-700.css'
import '@fontsource/rubik/latin-400.css'
import '@fontsource/rubik/latin-500.css'
import '@fontsource/rubik/latin-600.css'
import '@fontsource/rubik/latin-700.css'
import './styles/index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) =>
        import.meta.env.PROD && failureCount < 3 && ![401, 403, 404].includes(errorStatus(error)),
      refetchOnWindowFocus: import.meta.env.PROD,
      staleTime: 10 * 1000,
    },
    mutations: {
      onError: handleServerError,
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      // The session ended (signed out elsewhere, deactivated, expired): back to sign-in.
      if (errorStatus(error) === 401) {
        useAuthStore.getState().auth.reset()
        router.navigate({ to: '/sign-in', search: { redirect: router.history.location.href } })
      }
    },
  }),
})

// Create a new router instance
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
})

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById('root')!
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <FontProvider>
            <DirectionProvider>
              <LanguageProvider>
                <RouterProvider router={router} />
              </LanguageProvider>
            </DirectionProvider>
          </FontProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>
  )
}

// Installable as an app (Add to Home Screen); the worker keeps nothing offline.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js'))
}
