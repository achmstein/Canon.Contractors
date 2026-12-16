import { createContext, useContext } from 'react'
import { useTranslation } from 'react-i18next'

export type Language = 'en' | 'ar'

type LanguageContextType = {
  language: Language
  setLanguage: (lang: Language) => void
}

const LanguageContext = createContext<LanguageContextType | null>(null)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation()
  const language: Language = i18n.language === 'en' ? 'en' : 'ar'
  return (
    <LanguageContext value={{ language, setLanguage: (lang) => i18n.changeLanguage(lang) }}>
      {children}
    </LanguageContext>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider')
  return context
}
