import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import ar from '@/locales/ar.json'
import en from '@/locales/en.json'

// Arabic unless the person picked English (kept in a cookie).
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { ar: { translation: ar }, en: { translation: en } },
    fallbackLng: 'ar',
    supportedLngs: ['ar', 'en'],
    interpolation: { escapeValue: false },
    detection: {
      order: ['cookie'],
      caches: ['cookie'],
      cookieMinutes: 525600,
      lookupCookie: 'lang',
    },
  })

// <html lang dir> follow the language before the first paint, so nothing renders mirrored first.
const applyDirection = (lng: string) => {
  const ar = lng !== 'en'
  document.documentElement.lang = ar ? 'ar' : 'en'
  document.documentElement.dir = ar ? 'rtl' : 'ltr'
}
applyDirection(i18n.language)
i18n.on('languageChanged', applyDirection)

export default i18n
