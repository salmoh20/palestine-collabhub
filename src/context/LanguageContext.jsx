import { createContext, useContext, useEffect, useState } from 'react'
import en from '../locales/en.json'
import ar from '../locales/ar.json'

const dictionaries = { en, ar }
const LanguageContext = createContext(undefined)

function getInitialLanguage() {
  const stored = localStorage.getItem('collabhub_lang')
  return stored === 'en' || stored === 'ar' ? stored : 'ar' // Arabic default
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('collabhub_lang', language)
  }, [language])

  function toggleLanguage() {
    setLanguage((prev) => (prev === 'ar' ? 'en' : 'ar'))
  }

  function t(key, vars) {
    let str = dictionaries[language][key] ?? dictionaries.en[key] ?? key
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(`{${k}}`, v)
      }
    }
    return str
  }

  const value = { language, toggleLanguage, t, isRtl: language === 'ar' }

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
