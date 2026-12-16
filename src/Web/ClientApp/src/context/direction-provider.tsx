import { createContext, useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { DirectionProvider as RdxDirProvider } from '@radix-ui/react-direction'

export type Direction = 'ltr' | 'rtl'

const DirectionContext = createContext<{ dir: Direction }>({ dir: 'rtl' })

/** The page's direction follows its language: Arabic right to left, English left to right. */
export function DirectionProvider({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation()
  const dir: Direction = i18n.language === 'en' ? 'ltr' : 'rtl'
  return (
    <DirectionContext value={{ dir }}>
      <RdxDirProvider dir={dir}>{children}</RdxDirProvider>
    </DirectionContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDirection() {
  return useContext(DirectionContext)
}
